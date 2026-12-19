import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { Server, Socket } from 'socket.io';
import * as cookie from 'cookie';
import { WebsocketGateway } from './websocket.gateway';
import { TokenService } from '../token/token.service';
import { WebsocketService } from './websocket.service';
import { PrismaService } from '@/database/prisma.service';

jest.mock('cookie', () => ({
  parseCookie: jest.fn(() => ({})),
}));

describe('WebsocketGateway', () => {
  let gateway: WebsocketGateway;
  let websocketService: WebsocketService;
  let configGet: jest.Mock;
  let tokenService: { verifyAccessToken: jest.Mock };
  let prisma: {
    user: { findUnique: jest.Mock };
    group: { findFirst: jest.Mock };
  };

  beforeEach(async () => {
    tokenService = { verifyAccessToken: jest.fn() };
    prisma = {
      user: { findUnique: jest.fn() },
      group: { findFirst: jest.fn() },
    };
    configGet = jest.fn((key: string) =>
      key === 'FRONTEND_URL' ? 'http://localhost:3000/app' : undefined,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WebsocketGateway,
        WebsocketService,
        { provide: TokenService, useValue: tokenService },
        { provide: PrismaService, useValue: prisma },
        {
          provide: ConfigService,
          useValue: {
            get: configGet,
          },
        },
      ],
    }).compile();

    gateway = module.get<WebsocketGateway>(WebsocketGateway);
    websocketService = module.get<WebsocketService>(WebsocketService);
  });

  it('registers auth middleware and origin validation in afterInit', async () => {
    let authMiddleware:
      | ((client: Socket, next: (err?: Error) => void) => Promise<void>)
      | undefined;

    const mockServer = {
      engine: {
        use: jest.fn(),
        opts: {},
      },
      use: jest.fn((fn) => {
        authMiddleware = fn;
      }),
    } as unknown as Server;

    gateway.afterInit(mockServer);

    expect(mockServer.engine.use).toHaveBeenCalled();
    expect(authMiddleware).toBeDefined();

    const allowRequest = mockServer.engine.opts.allowRequest!;
    const cbAllowed = jest.fn();
    allowRequest(
      { headers: { origin: 'http://localhost:3000/' } } as never,
      cbAllowed,
    );
    expect(cbAllowed).toHaveBeenCalledWith(null, true);

    const cbBlocked = jest.fn();
    allowRequest(
      { headers: { origin: 'https://evil.example' } } as never,
      cbBlocked,
    );
    expect(cbBlocked).toHaveBeenCalledWith('Origin not allowed', false);

    (cookie.parseCookie as jest.Mock).mockReturnValue({
      access_token: 'valid-token',
    });
    tokenService.verifyAccessToken.mockResolvedValue({
      sub: 'user-1',
      sessionVersion: 2,
    });
    prisma.user.findUnique.mockResolvedValue({ sessionVersion: 2 });

    const mockClient = {
      handshake: { headers: { cookie: 'access_token=valid-token' } },
      data: {},
    } as unknown as Socket;
    const next = jest.fn();

    await authMiddleware!(mockClient, next);

    expect(mockClient.data.user).toBe('user-1');
    expect(next).toHaveBeenCalledWith();
  });

  it('rejects missing Origin headers in production WebSocket handshakes', () => {
    configGet.mockImplementation((key: string) => {
      if (key === 'FRONTEND_URL') return 'https://app.siklo.ph';
      if (key === 'NODE_ENV') return 'production';
      return undefined;
    });

    const mockServer = {
      engine: {
        use: jest.fn(),
        opts: {},
      },
      use: jest.fn(),
    } as unknown as Server;

    gateway.afterInit(mockServer);

    const allowRequest = mockServer.engine.opts.allowRequest!;
    const cbMissing = jest.fn();
    allowRequest({ headers: {} } as never, cbMissing);
    expect(cbMissing).toHaveBeenCalledWith('Origin header is required', false);

    const cbAllowed = jest.fn();
    allowRequest(
      { headers: { origin: 'https://app.siklo.ph/' } } as never,
      cbAllowed,
    );
    expect(cbAllowed).toHaveBeenCalledWith(null, true);
  });

  it('rejects auth middleware when sessionVersion mismatches', async () => {
    let authMiddleware:
      | ((client: Socket, next: (err?: Error) => void) => Promise<void>)
      | undefined;

    const mockServer = {
      use: jest.fn((fn) => {
        authMiddleware = fn;
      }),
    } as unknown as Server;

    gateway.afterInit(mockServer);

    (cookie.parseCookie as jest.Mock).mockReturnValue({
      access_token: 'stale-token',
    });
    tokenService.verifyAccessToken.mockResolvedValue({
      sub: 'user-1',
      sessionVersion: 1,
    });
    prisma.user.findUnique.mockResolvedValue({ sessionVersion: 2 });

    const next = jest.fn();
    await authMiddleware!(
      {
        handshake: { headers: { cookie: 'access_token=stale-token' } },
        data: {},
      } as unknown as Socket,
      next,
    );

    expect(next).toHaveBeenCalledWith(expect.any(Error));
  });

  it('rejects expired JWT exp on handshake/join and clears scheduled disconnect timer on disconnect', async () => {
    let authMiddleware:
      | ((client: Socket, next: (err?: Error) => void) => Promise<void>)
      | undefined;

    const mockServer = {
      use: jest.fn((fn) => {
        authMiddleware = fn;
      }),
    } as unknown as Server;

    gateway.afterInit(mockServer);

    (cookie.parseCookie as jest.Mock).mockReturnValue({
      access_token: 'expired-token',
    });
    tokenService.verifyAccessToken.mockResolvedValue({
      sub: 'user-1',
      sessionVersion: 2,
      exp: Math.floor(Date.now() / 1000) - 60,
    });
    prisma.user.findUnique.mockResolvedValue({ sessionVersion: 2 });

    const expiredHandshakeNext = jest.fn();
    await authMiddleware!(
      {
        handshake: { headers: { cookie: 'access_token=expired-token' } },
        data: {},
      } as unknown as Socket,
      expiredHandshakeNext,
    );
    expect(expiredHandshakeNext).toHaveBeenCalledWith(expect.any(Error));

    const client = {
      id: 'sock-1',
      data: {
        user: 'user-1',
        exp: Math.floor(Date.now() / 1000) + 60,
      },
      join: jest.fn(),
      disconnect: jest.fn(),
    } as unknown as Socket;

    gateway.handleConnection(client);
    expect(client.join).toHaveBeenCalledWith('user_user-1');
    expect(client.data.expiryTimer).toBeDefined();

    gateway.handleDisconnect(client);
    expect(client.data.expiryTimer).toBeUndefined();

    const expiredJoinClient = {
      data: {
        user: 'user-1',
        exp: Math.floor(Date.now() / 1000) - 10,
      },
      join: jest.fn(),
      disconnect: jest.fn(),
    } as unknown as Socket;

    await gateway.handleJoinGroup(
      expiredJoinClient,
      '11111111-1111-4111-8111-111111111111',
    );
    expect(expiredJoinClient.disconnect).toHaveBeenCalledWith(true);
    expect(prisma.group.findFirst).not.toHaveBeenCalled();
  });

  it('validates roomId UUID and authorization on join-group and supports leave-group', async () => {
    const client = {
      data: { user: 'user-1' },
      join: jest.fn(),
      leave: jest.fn(),
      disconnect: jest.fn(),
    } as unknown as Socket;

    await gateway.handleJoinGroup(client, 'not-a-uuid');
    expect(prisma.group.findFirst).not.toHaveBeenCalled();

    const validGroupId = '11111111-1111-4111-8111-111111111111';
    prisma.group.findFirst.mockResolvedValue({ id: validGroupId });

    await gateway.handleJoinGroup(client, validGroupId);
    expect(client.join).toHaveBeenCalledWith(validGroupId);

    await gateway.handleLeaveGroup(client, validGroupId);
    expect(client.leave).toHaveBeenCalledWith(validGroupId);
  });

  it('supports evictUserFromGroup and disconnectUser cleanly even when server is unset', async () => {
    await expect(
      websocketService.evictUserFromGroup('user-1', 'group-1'),
    ).resolves.toBeUndefined();
    await expect(
      websocketService.disconnectUser('user-1'),
    ).resolves.toBeUndefined();

    const socketsLeave = jest.fn();
    const disconnectSockets = jest.fn();
    const inMock = jest.fn(() => ({ socketsLeave, disconnectSockets }));
    websocketService.setServer({ in: inMock } as unknown as Server);

    await websocketService.evictUserFromGroup('user-1', 'group-1');
    expect(inMock).toHaveBeenCalledWith('user_user-1');
    expect(socketsLeave).toHaveBeenCalledWith('group-1');

    await websocketService.disconnectUser('user-1');
    expect(disconnectSockets).toHaveBeenCalledWith(true);
  });
});

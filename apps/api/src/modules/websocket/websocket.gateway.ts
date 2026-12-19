import * as cookie from 'cookie';
import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
  OnGatewayInit,
} from '@nestjs/websockets';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { uuidSchema } from '@siklo/shared-schemas';
import { normalizeOrigin } from '@/commons/utils/normalizeOrigin';
import { WebsocketService } from './websocket.service';
import { TokenService } from '../token/token.service';
import { PrismaService } from '@/database/prisma.service';

@WebSocketGateway()
export class WebsocketGateway
  implements OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(WebsocketGateway.name);

  constructor(
    private readonly tokenService: TokenService,
    private readonly websocketService: WebsocketService,
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  afterInit(server: Server) {
    this.logger.log('WebSocket server initialized');
    this.websocketService.setServer(server);

    const frontendUrl = this.configService.get<string>('FRONTEND_URL');
    const allowedOrigin = normalizeOrigin(frontendUrl);
    const isProduction =
      this.configService.get<string>('NODE_ENV') === 'production';

    if (server.engine) {
      server.engine.use(
        (
          req: { headers: { origin?: string }; method?: string },
          res: {
            setHeader: (name: string, value: string) => void;
            writeHead: (code: number) => void;
            end: () => void;
          },
          next: () => void,
        ) => {
          const origin = normalizeOrigin(req.headers.origin);
          if (allowedOrigin && origin === allowedOrigin) {
            res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
            res.setHeader('Access-Control-Allow-Credentials', 'true');
            res.setHeader('Vary', 'Origin');
          }
          if (req.method === 'OPTIONS') {
            res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
            res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
            res.writeHead(204);
            res.end();
            return;
          }
          next();
        },
      );

      server.engine.opts.allowRequest = (req, callback) => {
        const origin = normalizeOrigin(req.headers.origin);
        if (allowedOrigin) {
          if (isProduction && !origin) {
            callback('Origin header is required', false);
            return;
          }
          if (origin && origin !== allowedOrigin) {
            callback('Origin not allowed', false);
            return;
          }
        }
        callback(null, true);
      };
    }

    server.use(async (client, next) => {
      try {
        const cookies = cookie.parseCookie(
          client.handshake.headers.cookie || '',
        );
        const accessToken = cookies.access_token;

        if (!accessToken) {
          return next(new Error('Unauthorized'));
        }

        const payload = await this.tokenService.verifyAccessToken(accessToken);
        const user = await this.prisma.user.findUnique({
          where: { id: payload.sub },
          select: { sessionVersion: true },
        });

        if (!user || user.sessionVersion !== payload.sessionVersion) {
          return next(new Error('Unauthorized'));
        }

        if (
          typeof payload.exp === 'number' &&
          payload.exp * 1000 <= Date.now()
        ) {
          return next(new Error('Unauthorized'));
        }

        client.data.user = payload.sub;
        client.data.exp = payload.exp;
        return next();
      } catch {
        return next(new Error('Unauthorized'));
      }
    });
  }

  handleConnection(client: Socket) {
    const userId = client.data.user as string | undefined;
    if (!userId) {
      client.disconnect();
      return;
    }

    if (typeof client.data.exp === 'number') {
      const remainingMs = client.data.exp * 1000 - Date.now();
      if (remainingMs <= 0) {
        client.disconnect(true);
        return;
      }

      const timer = setTimeout(
        () => {
          client.disconnect(true);
        },
        Math.min(remainingMs, 2_147_483_647),
      );
      timer.unref?.();
      client.data.expiryTimer = timer;
    }

    client.join(`user_${userId}`);
    this.logger.log(`User ${userId} connected with socket ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    const expiryTimer = client.data.expiryTimer as
      ReturnType<typeof setTimeout> | undefined;
    if (expiryTimer) {
      clearTimeout(expiryTimer);
      client.data.expiryTimer = undefined;
    }
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join-group')
  async handleJoinGroup(
    @ConnectedSocket() client: Socket,
    @MessageBody() roomId: unknown,
  ) {
    const userId = client.data.user as string | undefined;
    if (!userId) {
      client.disconnect();
      return;
    }

    if (
      typeof client.data.exp === 'number' &&
      client.data.exp * 1000 <= Date.now()
    ) {
      client.disconnect(true);
      return;
    }

    const parsedRoomId = uuidSchema.safeParse(roomId);
    if (!parsedRoomId.success) {
      this.logger.warn(`Invalid roomId in join-group attempt by ${userId}`);
      return;
    }
    const validRoomId = parsedRoomId.data;

    const isAuthorized = await this.prisma.group.findFirst({
      where: {
        id: validRoomId,
        OR: [{ organizerId: userId }, { memberships: { some: { userId } } }],
      },
      select: { id: true },
    });

    if (!isAuthorized) {
      this.logger.warn(
        `Unauthorized join-group attempt by ${userId} for room ${validRoomId}`,
      );
      return;
    }

    await client.join(validRoomId);
    this.logger.log(`User ${userId} joined room ${validRoomId}`);
  }

  @SubscribeMessage('leave-group')
  async handleLeaveGroup(
    @ConnectedSocket() client: Socket,
    @MessageBody() roomId: unknown,
  ) {
    const parsedRoomId = uuidSchema.safeParse(roomId);
    if (!parsedRoomId.success) {
      return;
    }
    await client.leave(parsedRoomId.data);
  }
}

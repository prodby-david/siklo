import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import {
  json,
  urlencoded,
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './commons/filters/http-exception.filter';
import {
  buildErrorResponse,
  resolveRequestId,
} from './commons/utils/buildErrorResponse';
import { normalizeOrigin } from './commons/utils/normalizeOrigin';

const LARGE_BODY_ROUTES: Array<{ method: string; pattern: RegExp }> = [
  { method: 'POST', pattern: /^\/payments\/?$/ },
  { method: 'POST', pattern: /^\/payments\/disbursements\/?$/ },
  { method: 'PATCH', pattern: /^\/payments\/[^/]+\/rejection\/?$/ },
  { method: 'PATCH', pattern: /^\/users\/me\/profile\/?$/ },
];

export function configureApp(app: NestExpressApplication): { port: number } {
  const configService = app.get(ConfigService);
  const frontendUrl = configService.getOrThrow<string>('FRONTEND_URL');
  const frontendOrigin = new URL(frontendUrl).origin;
  const isProduction = configService.get<string>('NODE_ENV') === 'production';
  const port = configService.get<number>('PORT') ?? 3001;
  const trustProxy = configService.get<number>('TRUST_PROXY') ?? 0;

  app.set('trust proxy', trustProxy);
  app.disable('x-powered-by');

  app.use((_request: Request, response: Response, next: NextFunction) => {
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('X-Frame-Options', 'DENY');
    response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    response.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=()',
    );
    response.setHeader(
      'Content-Security-Policy',
      "default-src 'none'; frame-ancestors 'none'",
    );

    if (isProduction) {
      response.setHeader(
        'Strict-Transport-Security',
        'max-age=31536000; includeSubDomains',
      );
    }

    next();
  });

  app.enableCors({
    origin: [frontendOrigin],
    credentials: true,
  });

  app.use(cookieParser());

  app.use((request: Request, response: Response, next: NextFunction) => {
    const unsafeMethod = !['GET', 'HEAD', 'OPTIONS'].includes(request.method);
    const accessToken = request.cookies?.access_token as string | undefined;
    const origin = normalizeOrigin(request.headers.origin);
    const hasOriginHeader = origin !== undefined;

    if (
      unsafeMethod &&
      ((hasOriginHeader && origin !== frontendOrigin) ||
        (Boolean(accessToken) && origin !== frontendOrigin))
    ) {
      response.status(403).json(
        buildErrorResponse({
          status: 403,
          message: 'Request origin is not allowed',
          path: request.path,
          requestId: resolveRequestId(request),
        }),
      );
      return;
    }

    next();
  });

  const largeJsonParser = json({ limit: '8mb' });
  const defaultJsonParser = json({ limit: '100kb' });

  app.use((request: Request, response: Response, next: NextFunction) => {
    const isLargeBodyRoute = LARGE_BODY_ROUTES.some(
      (route) =>
        route.method === request.method && route.pattern.test(request.path),
    );

    if (isLargeBodyRoute) {
      largeJsonParser(request, response, next);
      return;
    }

    next();
  });

  app.use(defaultJsonParser);
  app.use(urlencoded({ extended: false, limit: '100kb' }));
  app.useGlobalFilters(new HttpExceptionFilter());

  return { port };
}

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
  });
  const { port } = configureApp(app);
  await app.listen(port);
}

if (require.main === module) {
  void bootstrap();
}

import { CanActivate, ExecutionContext, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import Redis from 'ioredis';

import { IS_PUBLIC_KEY } from '@app/common/decorators/public.decorator';
import { JwtPayload, UserContext } from '@app/common/interfaces/jwt-payload.interface';
import { AUTH_KEYS } from '@app/common/constants/auth.constants';
import { cookieExtractor, REDIS_CLIENT } from '@app/common';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    @Inject(REDIS_CLIENT) private readonly redisClient: Redis,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const token = cookieExtractor(request);

    if (!token) {
      throw new UnauthorizedException('Authentication token missing');
    }

    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: process.env.JWT_ACCESS_SECRET,
      });

      if (payload.jti) {
        const isBlocklisted = await this.redisClient.get(AUTH_KEYS.BLOCKLIST_TOKEN(payload.jti));
        if (isBlocklisted) {
          throw new UnauthorizedException('Token has been revoked');
        }
      }

      const userContext: UserContext = {
        id: payload.sub,
        email: payload.email,
        role: payload.role,
      };

      (request as Request & { user: UserContext }).user = userContext;

      request.headers['x-user-id'] = userContext.id;
      request.headers['x-user-email'] = userContext.email;
      request.headers['x-user-role'] = userContext.role;

      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Invalid or expired authentication token');
    }
  }
}

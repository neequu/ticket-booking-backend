import { CreateUserDto, JwtPayload, REDIS_CLIENT, UserContext, UserResponseDto } from '@app/common';
import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { PrismaService } from './db/prisma.service';
import argon2 from 'argon2';
import { JwtService } from '@nestjs/jwt';
import Redis from 'ioredis';
import { TOKEN_EXPIRATION, AUTH_KEYS } from '@app/common/constants/auth.constants';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class UserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    @Inject(REDIS_CLIENT) private readonly redisClient: Redis,
  ) {}

  async createUser(userData: CreateUserDto): Promise<UserResponseDto> {
    const existingUser = await this.prisma.user.findFirst({
      where: {
        email: userData.email,
      },
      select: { email: true },
    });

    if (existingUser) {
      if (existingUser.email === userData.email) {
        throw new RpcException({
          statusCode: HttpStatus.CONFLICT,
          message: 'User with the same email already exists',
        });
      }
    }

    const hashedPassword = await argon2.hash(userData.password);

    return await this.prisma.user.create({
      data: {
        ...userData,
        password: hashedPassword,
      },
      omit: {
        password: true,
      },
    });
  }

  async login(dto: CreateUserDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new RpcException({
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invalid credentials',
      });
    }

    const isPasswordValid = await argon2.verify(user.password, dto.password);
    if (!isPasswordValid) {
      throw new RpcException({
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invalid credentials',
      });
    }

    const userContext: UserContext = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    return this.generateTokenPair(userContext);
  }

  protected async generateTokenPair(user: UserContext) {
    const sessionId = uuidv4();
    const accessJti = uuidv4();

    const accessPayload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      jti: accessJti,
    };

    const refreshPayload = {
      sub: user.id,
      sessionId,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(accessPayload, {
        secret: process.env.JWT_ACCESS_SECRET,
        expiresIn: TOKEN_EXPIRATION.ACCESS_TOKEN_SEC,
      }),
      this.jwtService.signAsync(refreshPayload, {
        secret: process.env.JWT_REFRESH_SECRET,
        expiresIn: TOKEN_EXPIRATION.REFRESH_TOKEN_SEC,
      }),
    ]);

    const redisKey = AUTH_KEYS.REFRESH_TOKEN(user.id, sessionId);
    await this.redisClient.set(
      redisKey,
      JSON.stringify({ userId: user.id, sessionId }),
      'EX',
      TOKEN_EXPIRATION.REFRESH_TOKEN_SEC,
    );

    return { accessToken, refreshToken };
  }

  async refreshTokens(refreshToken: string) {
    let payload: { sub: string; sessionId: string };

    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET,
      });
    } catch {
      throw new RpcException({
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invalid or expired refresh token',
      });
    }

    const redisKey = AUTH_KEYS.REFRESH_TOKEN(payload.sub, payload.sessionId);
    const session = await this.redisClient.get(redisKey);

    if (!session) {
      throw new RpcException({
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Refresh token session has been revoked or expired',
      });
    }

    await this.redisClient.del(redisKey);

    const dbUser = await this.getUserById(payload.sub);
    const userContext: UserContext = {
      id: dbUser.id,
      email: dbUser.email,
      role: dbUser.role,
    };

    return this.generateTokenPair(userContext);
  }

  async logout(userId: string, accessToken: string, refreshToken?: string) {
    if (!accessToken) {
      throw new RpcException({
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'Access token is required for logout',
      });
    }

    try {
      const decoded = this.jwtService.decode(accessToken) as JwtPayload;
      if (decoded?.jti && decoded?.exp) {
        const remainingTtl = decoded.exp - Math.floor(Date.now() / 1000);
        if (remainingTtl > 0) {
          await this.redisClient.set(AUTH_KEYS.BLOCKLIST_TOKEN(decoded.jti), 'revoked', 'EX', remainingTtl);
        }
      }
    } catch {}

    if (refreshToken) {
      try {
        const decodedRefresh = this.jwtService.decode(refreshToken) as { sessionId: string };
        if (decodedRefresh?.sessionId) {
          await this.redisClient.del(AUTH_KEYS.REFRESH_TOKEN(userId, decodedRefresh.sessionId));
        }
      } catch {}
    }

    return { success: true };
  }

  async getUserById(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id }, omit: { password: true } });

    if (!user) {
      throw new RpcException({
        statusCode: HttpStatus.NOT_FOUND,
        message: `User with ID ${id} not found`,
      });
    }

    return user;
  }
}

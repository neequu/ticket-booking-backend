import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { execSync } from 'child_process';
import { JwtService } from '@nestjs/jwt';
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import { UserService } from './user-service.service';
import { PrismaService } from './db/prisma.service';
import { HttpStatus } from '@nestjs/common';

describe('UserService', () => {
  let container: StartedPostgreSqlContainer;
  let prisma: PrismaService;
  let service: UserService;
  let redis: {
    set: ReturnType<typeof vi.fn>;
    get: ReturnType<typeof vi.fn>;
    del: ReturnType<typeof vi.fn>;
  };

  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:16').start();
    const dbUrl = container.getConnectionUri();

    execSync('npx prisma migrate deploy --schema=apps/user-service/prisma/schema.prisma', {
      env: {
        ...process.env,
        USER_DATABASE_URL: dbUrl,
      },
    });

    prisma = new PrismaService({ datasources: { db: { url: dbUrl } } });
    redis = {
      set: vi.fn().mockResolvedValue('OK'),
      get: vi.fn().mockResolvedValue(null),
      del: vi.fn().mockResolvedValue(1),
    };
    service = new UserService(prisma as any, new JwtService(), redis as any);
  }, 60_000);

  beforeEach(async () => {
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await container.stop();
  });

  describe('user creation', () => {
    it('persists the user with a hashed password and the returned object has no password field', async () => {
      const result = await service.createUser({ email: 'a@b.com', password: 'plaintext123' });

      expect(result).not.toHaveProperty('password');

      const stored = await prisma.user.findUniqueOrThrow({ where: { email: 'a@b.com' } });
      expect(stored.password).not.toBe('plaintext123');
      expect(stored.password.startsWith('$argon2')).toBe(true);
    });

    it('throws CONFLICT when the email unique constraint would be violated', async () => {
      await service.createUser({ email: 'dup@b.com', password: 'pw1' });

      await expect(service.createUser({ email: 'dup@b.com', password: 'pw2' })).rejects.toMatchObject({
        error: { statusCode: HttpStatus.CONFLICT },
      });

      const count = await prisma.user.count({ where: { email: 'dup@b.com' } });
      expect(count).toBe(1);
    });
  });

  describe('login', () => {
    it('throws UNAUTHORIZED if user does not exists', async () => {
      await expect(service.login({ email: 'not.existing@b.com', password: 'plaintext123' })).rejects.toMatchObject({
        error: { statusCode: HttpStatus.UNAUTHORIZED },
      });
    });
    it('throws UNAUTHORIZED if user sends wrong password', async () => {
      await service.createUser({ email: 'a@b.com', password: 'plaintext123' });

      await expect(service.login({ email: 'a@b.com', password: 'plaintext1234' })).rejects.toMatchObject({
        error: { statusCode: HttpStatus.UNAUTHORIZED },
      });
    });

    it('returns access and refresh tokens with valid credentials', async () => {
      await service.createUser({
        email: 'a@b.com',
        password: 'plaintext123',
      });

      const result = await service.login({
        email: 'a@b.com',
        password: 'plaintext123',
      });

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');

      expect(redis.set).toHaveBeenCalled();
    });
  });

  describe('get user by id', () => {
    it('throws NOT FOUND if user id is missing', async () => {
      const mockUUID = '00000000-0000-0000-0000-000000000000';
      await expect(service.getUserById(mockUUID)).rejects.toMatchObject({
        error: { statusCode: HttpStatus.NOT_FOUND },
      });
    });
    it('returns user by ID without a password field', async () => {
      const created = await service.createUser({ email: 'a@b.com', password: 'plaintext123' });
      const user = await service.getUserById(created.id);

      expect(user).not.toHaveProperty('password');
    });
  });
});

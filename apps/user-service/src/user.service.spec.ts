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
    const fakeRedis = { set: vi.fn(), get: vi.fn(), del: vi.fn() };
    service = new UserService(prisma as any, new JwtService(), fakeRedis as any);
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
});

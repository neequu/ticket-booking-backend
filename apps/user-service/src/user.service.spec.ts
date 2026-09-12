// user.service.spec.ts
import { Test } from '@nestjs/testing';
import { vi, describe, it, expect, beforeEach, type Mock } from 'vitest';
import { HttpStatus } from '@nestjs/common';
import * as argon2 from 'argon2';
import { JwtService } from '@nestjs/jwt';
import { UserService } from './user-service.service';
import { REDIS_CLIENT } from '@app/common';
import { PrismaService } from './db/prisma.service';

vi.mock('argon2');

describe('UserService', () => {
  let service: UserService;
  let prisma: { user: Record<string, Mock> };
  let jwtService: { signAsync: Mock; verifyAsync: Mock; decode: Mock };
  let redisClient: { set: Mock; get: Mock; del: Mock };

  beforeEach(async () => {
    // Fresh mocks every test — this is important, more on why below
    prisma = {
      user: {
        findFirst: vi.fn(),
        findUnique: vi.fn(),
        create: vi.fn(),
      },
    };
    jwtService = {
      signAsync: vi.fn(),
      verifyAsync: vi.fn(),
      decode: vi.fn(),
    };
    redisClient = {
      set: vi.fn(),
      get: vi.fn(),
      del: vi.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        UserService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwtService },
        { provide: REDIS_CLIENT, useValue: redisClient },
      ],
    }).compile();

    service = moduleRef.get(UserService);
  });

  describe('createUser', () => {
    const dto = { email: 'test@example.com', password: 'plaintext123' };

    it('hashes the password and creates the user when email is not taken', async () => {
      prisma.user.findFirst.mockResolvedValue(null);
      (argon2.hash as Mock).mockResolvedValue('hashed_password_value');
      prisma.user.create.mockResolvedValue({
        id: 'uuid-1',
        email: dto.email,
        role: 'USER',
      });

      const result = await service.createUser(dto);

      expect(argon2.hash).toHaveBeenCalledWith(dto.password);
      expect(prisma.user.create).toHaveBeenCalledWith({
        data: { ...dto, password: 'hashed_password_value' },
        omit: { password: true },
      });
      expect(result).toEqual({ id: 'uuid-1', email: dto.email, role: 'USER' });
    });

    it('throws CONFLICT and does not create a user when email already exists', async () => {
      prisma.user.findFirst.mockResolvedValue({ email: dto.email });

      await expect(service.createUser(dto)).rejects.toMatchObject({
        error: { statusCode: HttpStatus.CONFLICT },
      });

      expect(argon2.hash).not.toHaveBeenCalled();
      expect(prisma.user.create).not.toHaveBeenCalled();
    });
  });
});

import { CreateUserDto, UserResponseDto } from '@app/common';
import { HttpStatus, Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { PrismaService } from './db/prisma.service';
import { plainToInstance } from 'class-transformer';
import argon2 from 'argon2';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  async createUser(userData: CreateUserDto): Promise<UserResponseDto> {
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: userData.email }, { username: userData.username }],
      },
      select: { email: true, username: true },
    });

    if (existingUser) {
      if (existingUser.email === userData.email) {
        throw new RpcException({
          statusCode: HttpStatus.CONFLICT,
          message: 'User with the same email already exists',
        });
      }
      if (existingUser.username === userData.username) {
        throw new RpcException({
          statusCode: HttpStatus.CONFLICT,
          message: 'User with the same username already exists',
        });
      }
    }

    const hashedPassword = await argon2.hash(userData.password);

    const user = await this.prisma.user.create({
      data: {
        ...userData,
        password: hashedPassword,
      },
      omit: {
        password: true,
      },
    });

    return plainToInstance(UserResponseDto, user);
  }

  async validateCredentials(email: string, pass: string): Promise<UserResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new RpcException({
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invalid email or password',
      });
    }

    const isPasswordValid = await argon2.verify(user.password, pass);
    if (!isPasswordValid) {
      throw new RpcException({
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invalid email or password',
      });
    }

    return plainToInstance(UserResponseDto, user);
  }
}

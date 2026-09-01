import { CreateUserDto, UpdateUserDto, UserResponseDto } from '@app/common';
import { HttpStatus, Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { PrismaService } from './db/prisma.service';
import { plainToInstance } from 'class-transformer';
import { Prisma } from '@prisma/client-user';

@Injectable()
export class UserServiceService {
  constructor(private prisma: PrismaService) {}

  async getUsers(): Promise<UserResponseDto[]> {
    const users = await this.prisma.user.findMany();

    return plainToInstance(UserResponseDto, users);
  }

  async createUser(userData: CreateUserDto): Promise<UserResponseDto> {
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: userData.email }, { username: userData.username }],
      },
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

    if (existingUser) {
      throw new RpcException({
        statusCode: HttpStatus.CONFLICT,
        message: 'User with the same email or username already exists',
      });
    }

    const user = await this.prisma.user.create({
      data: userData,
    });

    return plainToInstance(UserResponseDto, user);
  }

  async getUserById(id: string): Promise<UserResponseDto> {
    const user = await this.prisma.user.findUnique({ where: { id } });

    if (!user) {
      throw new RpcException({
        statusCode: HttpStatus.NOT_FOUND,
        message: `User with ID ${id} not found`,
      });
    }

    return plainToInstance(UserResponseDto, user);
  }

  async updateUser(id: string, userData: UpdateUserDto): Promise<UserResponseDto> {
    try {
      const user = await this.prisma.user.update({
        where: { id },
        data: userData,
        omit: { password: true },
      });
      return plainToInstance(UserResponseDto, user);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new RpcException({
            statusCode: HttpStatus.NOT_FOUND,
            message: `User with ID ${id} not found`,
          });
        }

        if (error.code === 'P2002') {
          throw new RpcException({
            statusCode: HttpStatus.CONFLICT,
            message: 'A user with this username or email already exists.',
          });
        }
      }

      throw new RpcException(error instanceof Error ? error.message : (error as object));
    }
  }

  async deleteUser(id: string): Promise<void> {
    try {
      await this.prisma.user.delete({
        where: { id },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        throw new RpcException({
          statusCode: HttpStatus.NOT_FOUND,
          message: `User with ID ${id} not found`,
        });
      }

      throw new RpcException(error as object);
    }
  }
}

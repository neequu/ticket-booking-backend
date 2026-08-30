import { CreateUserDto, UpdateUserDto, UserDto } from '@app/common';
import { HttpStatus, Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';

@Injectable()
export class UserServiceService {
  private users: { id: number; name: string }[] = [{ id: 1, name: 'tom' }];

  async getUsers(): Promise<UserDto[]> {
    return this.users;
  }

  async getUserById(id: number): Promise<UserDto> {
    const user = this.users.find((u) => u.id === id);

    if (!user) {
      throw new RpcException({
        statusCode: HttpStatus.NOT_FOUND,
        message: `User with ID ${id} not found`,
      });
    }

    return user;
  }

  async createUser(userData: CreateUserDto): Promise<UserDto> {
    const newUser = {
      id: this.users.length + 1,
      name: userData.name,
    };

    this.users.push(newUser);

    return newUser;
  }

  async updateUser(id: number, userData: UpdateUserDto): Promise<UserDto> {
    this.users = this.users.map((user) =>
      user.id === id
        ? {
            ...user,
            ...userData,
          }
        : user,
    );

    return this.users.find((user) => user.id === id)!;
  }

  async deleteUser(id: number) {
    this.users = this.users.filter((u) => u.id !== id);
  }
}

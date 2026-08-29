import { CreateUserDto, UpdateUserDto, UserDto } from '@app/common';
import { Injectable } from '@nestjs/common';

@Injectable()
export class UserServiceService {
  private users = [{ id: 1, name: 'tom' }]

  async getUsers(): Promise<UserDto[]> {

    return this.users
  }

  async createUser(userData: CreateUserDto): Promise<UserDto> {

    const newUser = {
      id: this.users.length + 1,
      name: userData.name
    }

    this.users.push(newUser)

    return newUser
  }

  async updateUser(id: number, userData: UpdateUserDto): Promise<UserDto> {

    this.users = this.users.map(user => user.id === id ? {
      ...user,
      ...userData,
    } : user)

    return this.users.find(user => user.id === id)!
  }
}

import { CreateUserDto, UserDto } from '@app/common';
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
}

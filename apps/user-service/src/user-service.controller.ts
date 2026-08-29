import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { UserServiceService } from './user-service.service';
import { CreateUserDto, UpdateUserDto, UserDto } from '@app/common';

@Controller()
export class UserServiceController {
  constructor(private readonly userService: UserServiceService) {}

  @MessagePattern({ cmd: 'get_users' })
  async getUsers(): Promise<UserDto[]> {
    const data = await this.userService.getUsers();

    return data;
  }

  @MessagePattern({ cmd: 'create_user' })
  async createUser(userData: CreateUserDto): Promise<UserDto> {
    const data = await this.userService.createUser(userData);

    return data;
  }

  @MessagePattern({ cmd: 'update_user' })
  async updateUser({id, userData}: {userData: UpdateUserDto, id: number}): Promise<UserDto> {
    const data = await this.userService.updateUser(id, userData);

    return data;
  }
}

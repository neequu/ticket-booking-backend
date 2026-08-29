import { Controller, ParseIntPipe } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { UserServiceService } from './user-service.service';
import { CreateUserDto, UpdateUserDto, USER_PATTERNS, UserDto } from '@app/common';

@Controller()
export class UserServiceController {
  constructor(private readonly userService: UserServiceService) {}

  @MessagePattern({ cmd: USER_PATTERNS.GET })
  async getUsers(): Promise<UserDto[]> {
    const data = await this.userService.getUsers();

    return data;
  }

  @MessagePattern({ cmd: USER_PATTERNS.CREATE })
  async createUser(@Payload() userData: CreateUserDto): Promise<UserDto> {
    const data = await this.userService.createUser(userData);

    return data;
  }

  @MessagePattern({ cmd: USER_PATTERNS.UPDATE })
  async updateUser(@Payload() {id, userData}: {userData: UpdateUserDto, id: number}): Promise<UserDto> {
    const data = await this.userService.updateUser(id, userData);

    return data;
  }

  @MessagePattern({ cmd: USER_PATTERNS.GET_BY_ID })
  async getUserById(@Payload(ParseIntPipe) id: number): Promise<UserDto> {
    const data = await this.userService.getUserById(id);

    return data;
  }


  @MessagePattern({ cmd: USER_PATTERNS.DELETE })
  async deleteUser(@Payload(ParseIntPipe) id: number) {
    await this.userService.deleteUser(id);
    return null;
  }
}

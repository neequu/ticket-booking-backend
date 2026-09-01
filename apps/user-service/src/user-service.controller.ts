import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { UserServiceService } from './user-service.service';
import { CreateUserDto, GetUserByIdDto, UpdateUserPayloadDto, USER_PATTERNS, UserResponseDto } from '@app/common';

@Controller()
export class UserServiceController {
  constructor(private readonly userService: UserServiceService) {}

  @MessagePattern({ cmd: USER_PATTERNS.GET })
  async getUsers(): Promise<UserResponseDto[]> {
    const users = await this.userService.getUsers();
    return users;
  }

  @MessagePattern({ cmd: USER_PATTERNS.CREATE })
  async createUser(@Payload() userData: CreateUserDto): Promise<UserResponseDto> {
    const newUser = await this.userService.createUser(userData);

    return newUser;
  }

  @MessagePattern({ cmd: USER_PATTERNS.GET_BY_ID })
  async getUserById(@Payload() payload: GetUserByIdDto): Promise<UserResponseDto> {
    const data = await this.userService.getUserById(payload.id);

    return data;
  }

  @MessagePattern({ cmd: USER_PATTERNS.UPDATE })
  async updateUser(@Payload() payload: UpdateUserPayloadDto): Promise<UserResponseDto> {
    const data = await this.userService.updateUser(payload.id, payload.userData);

    return data;
  }

  @MessagePattern({ cmd: USER_PATTERNS.DELETE })
  async deleteUser(@Payload() payload: GetUserByIdDto) {
    await this.userService.deleteUser(payload.id);
    return null;
  }
}

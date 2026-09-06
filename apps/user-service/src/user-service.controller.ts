import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { UserService } from './user-service.service';
import { CreateUserDto, USER_PATTERNS, UserResponseDto } from '@app/common';

@Controller()
export class UserServiceController {
  constructor(private readonly userService: UserService) {}

  @MessagePattern({ cmd: USER_PATTERNS.CREATE })
  async createUser(@Payload() userData: CreateUserDto): Promise<UserResponseDto> {
    const newUser = await this.userService.createUser(userData);

    return newUser;
  }
}

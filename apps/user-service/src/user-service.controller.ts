import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { UserService } from './user-service.service';
import { CreateUserDto, USER_PATTERNS, UserResponseDto } from '@app/common';

@Controller()
export class UserServiceController {
  constructor(private readonly userService: UserService) {}

  @MessagePattern({ cmd: USER_PATTERNS.CREATE })
  async createUser(@Payload() userData: CreateUserDto): Promise<UserResponseDto> {
    return this.userService.createUser(userData);
  }

  @MessagePattern({ cmd: USER_PATTERNS.AUTH_LOGIN })
  async login(@Payload() dto: CreateUserDto) {
    return this.userService.login(dto);
  }

  @MessagePattern({ cmd: USER_PATTERNS.AUTH_REFRESH })
  async refreshTokens(@Payload() payload: { refreshToken: string }) {
    return this.userService.refreshTokens(payload.refreshToken);
  }

  @MessagePattern({ cmd: USER_PATTERNS.AUTH_LOGOUT })
  async logout(@Payload() payload: { userId: string; accessToken: string; refreshToken?: string }) {
    return this.userService.logout(payload.userId, payload.accessToken, payload.refreshToken);
  }
}

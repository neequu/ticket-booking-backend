import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { UserServiceService } from './user-service.service';
import { UserDashboardResponseDto } from '@app/common';

@Controller()
export class UserServiceController {
  constructor(private readonly userService: UserServiceService) {}

  @MessagePattern({ cmd: 'get_users' })
  async getUsers(): Promise<UserDashboardResponseDto[]> {
    const data = await this.userService.getUsers();

    return data;
  }
}

import { UserDashboardResponseDto } from '@app/common';
import { Controller, Get, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { firstValueFrom } from 'rxjs';

@ApiTags('Web BFF: Users')
@Controller('api/v1/web/users')
export class UsersBffController {
  constructor(
    @Inject('USER_SERVICE') private readonly userClient: ClientProxy,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get aggregated user profile with their booked tickets' })
  async getUsers(): Promise<UserDashboardResponseDto[]>  {
    const user$ = this.userClient.send<UserDashboardResponseDto[]>(
      { cmd: 'get_users' }, 
      {}
    );

    const users = await firstValueFrom(user$);

    return users;
  }
}

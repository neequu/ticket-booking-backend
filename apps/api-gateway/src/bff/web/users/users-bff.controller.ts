import { Controller, Get, Param, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { firstValueFrom } from 'rxjs';

@ApiTags('Web BFF: Users')
@Controller('api/v1/web/users')
export class UsersBffController {
  constructor(
    @Inject('USER_SERVICE') private readonly userClient: ClientProxy,
    // @Inject('TICKETS_SERVICE') private readonly ticketsClient: ClientProxy,
  ) {}

  @Get(':id/dashboard')
  @ApiOperation({ summary: 'Get aggregated user profile with their booked tickets' })
  async getUserDashboard(@Param('id') id: string) {
    const user$ = this.userClient.send({ cmd: 'get_user_by_id' }, { id });
    // const tickets$ = this.ticketsClient.send({ cmd: 'get_user_tickets' }, { userId: id });

    const [user] = await Promise.all([
      firstValueFrom(user$),
      // firstValueFrom(tickets$),
    ]);

    return {
      profile: user,
      // bookedTickets: tickets,
    };
  }
}

import { SERVICES, TICKET_PATTERNS } from '@app/common';
import { Controller, Get, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { firstValueFrom } from 'rxjs';

@ApiTags('Web BFF: Tickets')
@Controller('api/v1/web/tickets')
export class TicketsBffController {
  constructor(@Inject(SERVICES.TICKETS_SERVICE) private readonly ticketsClient: ClientProxy) {}

  @Get()
  @ApiOperation({ summary: 'get tickets' })
  async getTickets() {
    const tickets$ = this.ticketsClient.send({ cmd: TICKET_PATTERNS.GET }, {});

    const res = await firstValueFrom(tickets$);
    return res;
  }
}

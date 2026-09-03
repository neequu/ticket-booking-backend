import { CreateShowDto, SERVICES, TICKET_PATTERNS } from '@app/common';
import { Body, Controller, Inject, Post } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { firstValueFrom } from 'rxjs';

@ApiTags('Web BFF: Tickets')
@Controller('api/v1/web/tickets')
export class TicketsBffController {
  constructor(@Inject(SERVICES.TICKETS_SERVICE) private readonly ticketsClient: ClientProxy) {}

  @Post()
  @ApiOperation({ summary: 'create a show' })
  async createShow(@Body() dto: CreateShowDto) {
    const tickets$ = this.ticketsClient.send({ cmd: TICKET_PATTERNS.ADMIN_CREATE }, dto);

    const res = await firstValueFrom(tickets$);
    return res;
  }
}

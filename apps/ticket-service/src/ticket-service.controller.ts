import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { CreateShowDto, TICKET_PATTERNS } from '@app/common';
import { TicketService } from './ticket-service.service';

@Controller()
export class TicketServiceController {
  constructor(private readonly ticketService: TicketService) {}

  @MessagePattern({ cmd: TICKET_PATTERNS.ADMIN_CREATE })
  createTicketsAdmin(dto: CreateShowDto) {
    return this.ticketService.createTicketsAdmin(dto);
  }
}

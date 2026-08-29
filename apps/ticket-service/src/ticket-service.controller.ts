import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { TicketServiceService } from './ticket-service.service';

@Controller()
export class TicketServiceController {
  constructor(private readonly ticketService: TicketServiceService) {}

  @MessagePattern({ cmd: 'get_tickets' })
  getTickets(): string {
    return this.ticketService.getHello();
  }
}

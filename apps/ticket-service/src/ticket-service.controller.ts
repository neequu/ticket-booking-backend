import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { CreateBookingDto, CreateShowDto, TICKET_PATTERNS } from '@app/common';
import { TicketService } from './ticket-service.service';

@Controller()
export class TicketServiceController {
  constructor(private readonly ticketService: TicketService) {}

  @MessagePattern({ cmd: TICKET_PATTERNS.ADMIN_CREATE_TICKETS })
  createTicketsAdmin(dto: CreateShowDto) {
    return this.ticketService.createTicketsAdmin(dto);
  }
  @MessagePattern({ cmd: TICKET_PATTERNS.CREATE_BOOKING })
  createBooking({ userId, dto }: { userId: string; dto: CreateBookingDto }) {
    return this.ticketService.bookTicket(userId, dto);
  }
}

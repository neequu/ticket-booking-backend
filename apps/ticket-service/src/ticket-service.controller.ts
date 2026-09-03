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
  createBooking(dto: CreateBookingDto) {
    return this.ticketService.bookTicket('3451c165-50d1-4d2f-9789-5935d8946bd1', dto);
  }
}

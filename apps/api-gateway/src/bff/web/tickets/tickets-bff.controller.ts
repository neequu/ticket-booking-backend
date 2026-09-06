import {
  BookingResponseDto,
  CreateBookingDto,
  CreateShowDto,
  CurrentUser,
  SERVICES,
  ShowResponseDto,
  TICKET_PATTERNS,
  UserContext,
} from '@app/common';
import { Body, Controller, Inject, Post, SerializeOptions } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { firstValueFrom } from 'rxjs';

@ApiTags('Web BFF: Tickets')
@Controller('api/v1/web/tickets')
export class TicketsBffController {
  constructor(@Inject(SERVICES.TICKETS_SERVICE) private readonly ticketsClient: ClientProxy) {}

  @Post()
  @ApiOperation({ summary: 'Create a new show with ticket inventories' })
  @ApiResponse({ type: ShowResponseDto, description: 'Show created successfully.' })
  @SerializeOptions({ type: ShowResponseDto })
  async createShow(@Body() dto: CreateShowDto): Promise<ShowResponseDto> {
    const tickets$ = this.ticketsClient.send({ cmd: TICKET_PATTERNS.ADMIN_CREATE_TICKETS }, dto);

    return await firstValueFrom(tickets$);
  }

  @Post('book')
  @ApiOperation({ summary: 'Book tickets for a specific inventory tier' })
  @ApiResponse({ type: BookingResponseDto, description: 'Ticket booked successfully.' })
  @SerializeOptions({ type: BookingResponseDto })
  async bookTicket(@CurrentUser() user: UserContext, @Body() dto: CreateBookingDto): Promise<BookingResponseDto> {
    const userId = user.id;

    console.log(user);

    const bookings$ = this.ticketsClient.send<BookingResponseDto, { userId: string; dto: CreateBookingDto }>(
      { cmd: TICKET_PATTERNS.CREATE_BOOKING },
      { userId, dto },
    );

    return await firstValueFrom(bookings$);
  }
}

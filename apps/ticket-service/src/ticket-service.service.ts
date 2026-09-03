import { Injectable } from '@nestjs/common';
// import { Prisma } from '@prisma/client-ticket';
import { PrismaService } from './db/prisma.service';
import { CreateShowDto } from '@app/common';

@Injectable()
export class TicketService {
  constructor(private readonly prisma: PrismaService) {}

  async createTicketsAdmin(data: CreateShowDto) {
    return await this.prisma.show.create({
      data: {
        title: data.title,
        description: data.description,
        startTime: data.startTime,
        tickets: {
          create: data.tickets.map((ticket) => ({
            name: ticket.name,
            price: ticket.price,
            totalQuantity: ticket.quantity,
            availableCount: ticket.quantity,
          })),
        },
      },
      include: {
        tickets: true,
      },
    });
  }
}

import { HttpStatus, Injectable } from '@nestjs/common';
// import { Prisma } from '@prisma/client-ticket';
import { PrismaService } from './db/prisma.service';
import { CreateBookingDto, CreateShowDto } from '@app/common';
import { RpcException } from '@nestjs/microservices';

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

  async bookTicket(userId: string, dto: CreateBookingDto) {
    const { inventoryId, quantity } = dto;

    return await this.prisma.$transaction(async (tx) => {
      const inventory = await tx.ticketInventory.findUnique({
        where: { id: inventoryId },
      });

      if (!inventory) {
        throw new RpcException({
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Ticket category not found.',
        });
      }

      if (inventory.availableCount < quantity) {
        throw new RpcException({
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Not enough tickets available.',
        });
      }

      const updated = await tx.ticketInventory.updateMany({
        where: {
          id: inventoryId,
          availableCount: { gte: quantity },
        },
        data: {
          availableCount: { decrement: quantity },
        },
      });

      if (updated.count === 0) {
        throw new RpcException({
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Tickets were sold out right before your purchase. Please try again.',
        });
      }

      const bookingData = Array.from({ length: quantity }).map(() => ({
        inventoryId,
        userId,
      }));

      await tx.userBooking.createMany({
        data: bookingData,
      });

      const bookings = await tx.userBooking.findMany({
        where: { inventoryId, userId },
        orderBy: { createdAt: 'desc' },
        take: quantity,
        include: {
          inventory: {
            select: {
              name: true,
              price: true,
              show: {
                select: { title: true, startTime: true },
              },
            },
          },
        },
      });

      return {
        message: 'Booking successful',
        quantity,
        bookings,
      };
    });
  }
}

import { Module } from '@nestjs/common';
import { TicketServiceController } from './ticket-service.controller';
import { TicketService } from './ticket-service.service';
import { PrismaModule } from './db/prisma.module';
import { SERVICES } from '@app/common';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
  imports: [
    PrismaModule,
    ClientsModule.register([
      {
        name: SERVICES.NOTIFICATION_SERVICE,
        transport: Transport.RMQ,
        options: {
          urls: [process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672'],
          queue: 'notification_queue',
          queueOptions: {
            durable: true,
          },
        },
      },
    ]),
  ],
  controllers: [TicketServiceController],
  providers: [TicketService],
})
export class TicketServiceModule {}

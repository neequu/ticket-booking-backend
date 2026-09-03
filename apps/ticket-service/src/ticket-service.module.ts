import { Module } from '@nestjs/common';
import { TicketServiceController } from './ticket-service.controller';
import { TicketService } from './ticket-service.service';
import { PrismaModule } from './db/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [TicketServiceController],
  providers: [TicketService],
})
export class TicketServiceModule {}

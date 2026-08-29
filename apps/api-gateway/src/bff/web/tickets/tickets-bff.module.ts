import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TicketsBffController } from './tickets-bff.controller';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'TICKETS_SERVICE',
        transport: Transport.TCP,
        options: { host: '127.0.0.1', port: 3002 },
      },
    ]),
  ],
  controllers: [TicketsBffController],
})
export class TicketsBffModule {}

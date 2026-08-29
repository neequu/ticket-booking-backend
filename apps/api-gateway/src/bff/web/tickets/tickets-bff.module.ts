import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TicketsBffController } from './tickets-bff.controller';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SERVICES } from '@app/common';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),
    ClientsModule.registerAsync([
      {
        name: SERVICES.TICKETS_SERVICE,
        useFactory: (configService: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: configService.get<string>('TICKETS_SERVICE_HOST', '127.0.0.1'),
            port: configService.get<number>('TICKETS_SERVICE_PORT', 3002),
          },
        }),
        inject: [ConfigService],
      },
    ]),
  ],
  controllers: [TicketsBffController],
})
export class TicketsBffModule {}



import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { UsersBffController } from './users-bff.controller';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'USER_SERVICE',
        transport: Transport.TCP,
        options: { host: '127.0.0.1', port: 3001 },
      },
      // {
      //   name: 'TICKETS_SERVICE', // BFF может подключать сразу 2 сервиса для агрегации!
      //   transport: Transport.TCP,
      //   options: { host: '127.0.0.1', port: 3002 },
      // },
    ]),
  ],
  controllers: [UsersBffController],
})
export class UsersBffModule {}

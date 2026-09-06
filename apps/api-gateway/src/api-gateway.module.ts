import { Module } from '@nestjs/common';
import { UsersBffModule } from './bff/web/users/users-bff.module';
import { TicketsBffModule } from './bff/web/tickets/tickets-bff.module';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RedisModule } from '@app/common';

@Module({
  imports: [JwtModule.register({}), RedisModule, TicketsBffModule, UsersBffModule],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class ApiGatewayModule {}

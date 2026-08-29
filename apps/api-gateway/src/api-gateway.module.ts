import { Module } from '@nestjs/common';
import { UsersBffModule } from './bff/web/users/users-bff.module';
import { TicketsBffModule } from './bff/web/tickets/tickets-bff.module';

@Module({
  imports: [UsersBffModule, TicketsBffModule],
})
export class ApiGatewayModule {}

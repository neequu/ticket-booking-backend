import { Module } from '@nestjs/common';
import { UsersBffModule } from './bff/web/users/users-bff.module';

@Module({
  imports: [
    UsersBffModule,
  ],
})
export class ApiGatewayModule {}
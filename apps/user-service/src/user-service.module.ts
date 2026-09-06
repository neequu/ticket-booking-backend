import { Module } from '@nestjs/common';
import { UserServiceController } from './user-service.controller';
import { UserService } from './user-service.service';
import { PrismaModule } from './db/prisma.module';
import { JwtModule } from '@nestjs/jwt';
import { RedisModule } from '@app/common';

@Module({
  imports: [PrismaModule, RedisModule, JwtModule.register({})],
  controllers: [UserServiceController],
  providers: [UserService],
})
export class UserServiceModule {}

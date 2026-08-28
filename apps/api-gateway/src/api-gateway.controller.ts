import { Controller, Get, Inject, Query } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Controller('users')
export class ApiGatewayController {
  constructor(
    @Inject('USER_SERVICE') private readonly userClient: ClientProxy,
  ) {}

  @Get()
  async getUsers(@Query('category') category: string) {
    const result = await firstValueFrom(
      this.userClient.send({ cmd: 'get_users' }, { category: category || 'all' })
    );

    return result;
  }
}
import { Controller, Param } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { UserServiceService } from './user-service.service';

@Controller()
export class UserServiceController {
  constructor(private readonly userService: UserServiceService) {}

  @MessagePattern({ cmd: 'get_users' })
  async getUsers(@Param('id') id: string): Promise<{id: string, name: string, price: number}[]> {
    console.log('Received request from API Gateway with payload:', id);

    const data = await this.userService.getUsers(id)

    return data 
  }
}

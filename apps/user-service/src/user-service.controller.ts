import { Controller, Param } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';

@Controller()
export class UserServiceController {

  @MessagePattern({ cmd: 'get_user_by_id' })
  getTickets(@Param('id') id: string) {
    console.log('Received request from API Gateway with payload:', id);
    
    return [
      { id, name: 'sflkdf',  price: 100 },
    ];
  }
}

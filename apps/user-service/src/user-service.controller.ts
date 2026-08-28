import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

@Controller()
export class UserServiceController {

  @MessagePattern({ cmd: 'get_users' })
  getTickets(@Payload() data: { category: string }) {
    console.log('Received request from API Gateway with payload:', data);
    
    return [
      { id: 1, name: 'VIP Ticket', category: data.category, price: 100 },
      { id: 2, name: 'Standard Ticket', category: data.category, price: 50 },
    ];
  }
}

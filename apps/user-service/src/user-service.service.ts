import { Injectable } from '@nestjs/common';

@Injectable()
export class UserServiceService {
  async getUsers(id: string): Promise<{id: string, name: string, price: number}[]> {
  await new Promise(r => setTimeout(r, 2000))

    return [{ id, name: 'sflkdf', price: 100 }];
  }
}

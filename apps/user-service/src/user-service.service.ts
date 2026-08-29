import { Injectable } from '@nestjs/common';

@Injectable()
export class UserServiceService {
  async getUsers(): Promise<{ id: string; name: string; price: number }[]> {

    return [{ id: 'test', name: 'sflkdf', price: 100 }];
  }
}

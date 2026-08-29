import { CreateUserDto, SERVICES, UpdateUserDto, USER_PATTERNS, UserDto } from '@app/common';
import { Body, Controller, Get, Inject, Param, Patch, Post } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { firstValueFrom } from 'rxjs';

@ApiTags('Web BFF: Users')
@Controller('api/v1/web/users')
export class UsersBffController {
  constructor(
    @Inject(SERVICES.USER_SERVICE) private readonly userClient: ClientProxy,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get Users' })
  async getUsers(): Promise<UserDto[]>  {
    const users$ = this.userClient.send<UserDto[]>(
      { cmd: USER_PATTERNS.GET }, 
      {}
    );

    const users = await firstValueFrom(users$);

    return users;
  }

  @Post()
  @ApiOperation({ summary: 'Create user' })
  async createUser(@Body() userData: CreateUserDto): Promise<UserDto>  {
    const user$ = this.userClient.send<UserDto, CreateUserDto>(
      { cmd: USER_PATTERNS.CREATE }, 
      userData
    );

    const user = await firstValueFrom(user$);

    return user;
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update user' })
  async updateUser(@Param('id') id: number, @Body() userData: UpdateUserDto): Promise<UserDto>  {
    const user$ = this.userClient.send<UserDto, {id: number, userData: UpdateUserDto}>(
      { cmd: USER_PATTERNS.UPDATE }, 
      {id, userData}
    );

    const user = await firstValueFrom(user$);

    return user;
  }
}

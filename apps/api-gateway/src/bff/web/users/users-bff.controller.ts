import { CreateUserDto, SERVICES, UpdateUserDto, UpdateUserPayloadDto, USER_PATTERNS, UserDto } from '@app/common';
import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Inject, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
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

  @Get(':id')
  @ApiOperation({ summary: 'Get User by ID' })
  async getUser(@Param('id', ParseIntPipe) id: number): Promise<UserDto[]>  {
    const users$ = this.userClient.send<UserDto[]>(
      { cmd: USER_PATTERNS.GET_BY_ID }, 
      {id}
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
  async updateUser(@Param('id', ParseIntPipe) id: number, @Body() userData: UpdateUserDto): Promise<UserDto>  {
    const user$ = this.userClient.send<UserDto, UpdateUserPayloadDto>(
      { cmd: USER_PATTERNS.UPDATE }, 
      {id, userData}
    );

    const user = await firstValueFrom(user$);

    return user;
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete user' })
  async deleteUser(@Param('id', ParseIntPipe) id: number): Promise<null> {
    await firstValueFrom(
      this.userClient.send<UserDto>(
        { cmd: USER_PATTERNS.DELETE }, 
        {id}
      )
    );

    return null
  }
}

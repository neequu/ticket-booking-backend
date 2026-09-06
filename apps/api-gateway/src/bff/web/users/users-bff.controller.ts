import { CreateUserDto, SERVICES, USER_PATTERNS, UserResponseDto } from '@app/common';
import { Body, Controller, Inject, Post, SerializeOptions } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { firstValueFrom } from 'rxjs';

@ApiTags('Web BFF: Users')
@Controller('api/v1/web/users')
export class UsersBffController {
  constructor(@Inject(SERVICES.USER_SERVICE) private readonly userClient: ClientProxy) {}

  @Post()
  @ApiOperation({ summary: 'Create user' })
  @SerializeOptions({ type: UserResponseDto })
  async createUser(@Body() userData: CreateUserDto): Promise<UserResponseDto> {
    const user$ = this.userClient.send<UserResponseDto, CreateUserDto>({ cmd: USER_PATTERNS.CREATE }, userData);

    const user = await firstValueFrom(user$);

    return user;
  }
}

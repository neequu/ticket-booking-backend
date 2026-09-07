import {
  clearAuthCookies,
  cookieExtractor,
  CreateUserDto,
  CurrentUser,
  Public,
  SERVICES,
  setAuthCookies,
  USER_PATTERNS,
  UserContext,
  UserResponseDto,
} from '@app/common';
import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Req,
  Res,
  SerializeOptions,
  UnauthorizedException,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { firstValueFrom } from 'rxjs';
import { Response, Request } from 'express';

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

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: CreateUserDto, @Res({ passthrough: true }) res: Response) {
    const tokens = await firstValueFrom(
      this.userClient.send<any, CreateUserDto>({ cmd: USER_PATTERNS.AUTH_LOGIN }, dto),
    );

    setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
    return { message: 'Logged in successfully' };
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const refreshToken = req.cookies['refresh_token'];
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token missing');
    }

    const tokens = await firstValueFrom(this.userClient.send({ cmd: USER_PATTERNS.AUTH_REFRESH }, { refreshToken }));

    setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
    return { message: 'Tokens refreshed successfully' };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@CurrentUser() user: UserContext, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const accessToken = cookieExtractor(req);
    const refreshToken = req.cookies['refresh_token'];

    if (accessToken) {
      await firstValueFrom(
        this.userClient.send({ cmd: USER_PATTERNS.AUTH_LOGOUT }, { userId: user.id, accessToken, refreshToken }),
      );
    }

    clearAuthCookies(res);
    return { message: 'Logged out successfully' };
  }
}

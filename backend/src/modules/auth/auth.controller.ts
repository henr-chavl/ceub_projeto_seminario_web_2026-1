import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiBearerAuth,
  ApiCookieAuth,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CookieOptions, Request, Response } from 'express';
import { AuthenticatedUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@ApiTags('Autenticação JWT')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({ summary: 'Autenticar usuário e emitir cookies HttpOnly com JWT' })
  @ApiOkResponse({ description: 'Login realizado; cookies access_token e refresh_token emitidos.' })
  @ApiUnauthorizedResponse({ description: 'Credenciais inválidas ou conta suspensa.' })
  @ApiTooManyRequestsResponse({ description: 'Limite de tentativas excedido.' })
  async login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.login(
      dto.email,
      dto.password,
      req.ip,
      req.headers['user-agent'],
    );
    this.setAuthCookies(res, result.accessToken, result.refreshToken);
    return { user: result.user };
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @ApiOperation({ summary: 'Rotacionar refresh token e renovar access token' })
  @ApiOkResponse({ description: 'Sessão renovada com sucesso.' })
  @ApiUnauthorizedResponse({ description: 'Refresh token ausente, inválido ou revogado.' })
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const refreshToken = req.cookies?.refresh_token as string | undefined;
    const result = await this.authService.refresh(
      refreshToken,
      req.ip,
      req.headers['user-agent'],
    );
    this.setAuthCookies(res, result.accessToken, result.refreshToken);
    return { user: result.user };
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiCookieAuth('access_token')
  @ApiBearerAuth('bearer-jwt')
  @ApiOperation({ summary: 'Encerrar sessão, revogar refresh token e limpar cookies' })
  @ApiNoContentResponse({ description: 'Sessão encerrada com sucesso.' })
  async logout(
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshToken = req.cookies?.refresh_token as string | undefined;
    await this.authService.logout(refreshToken, user?.sub);
    res.clearCookie('access_token', { path: '/' });
    res.clearCookie('refresh_token', { path: '/api/auth' });
  }

  @Get('me')
  @ApiCookieAuth('access_token')
  @ApiBearerAuth('bearer-jwt')
  @ApiOperation({ summary: 'Obter dados do usuário autenticado via JWT' })
  @ApiOkResponse({ description: 'Dados do usuário autenticado.' })
  @ApiUnauthorizedResponse({ description: 'Sessão ausente ou expirada.' })
  async me(@CurrentUser() user: AuthenticatedUser) {
    return this.authService.getMe(user.sub);
  }

  private setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
    const isProd = this.configService.get<string>('NODE_ENV') === 'production';
    const baseOptions: CookieOptions = {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
    };

    res.cookie('access_token', accessToken, {
      ...baseOptions,
      path: '/',
      maxAge: 15 * 60 * 1000,
    });
    res.cookie('refresh_token', refreshToken, {
      ...baseOptions,
      path: '/api/auth',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.setHeader('Cache-Control', 'no-store');
  }
}

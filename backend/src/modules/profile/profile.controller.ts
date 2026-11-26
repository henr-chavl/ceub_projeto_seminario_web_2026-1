import { Body, Controller, Get, Put } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCookieAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthenticatedUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import { UpdatePreferencesDto } from './dto/update-preferences.dto';
import { ProfileService } from './profile.service';

@ApiTags('Preferências do Perfil')
@ApiCookieAuth('access_token')
@ApiBearerAuth('bearer-jwt')
@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get('preferences')
  @ApiOperation({ summary: 'Obter preferências pessoais de segurança do usuário autenticado' })
  @ApiOkResponse({ description: 'Preferências retornadas.' })
  @ApiUnauthorizedResponse({ description: 'Autenticação necessária.' })
  getPreferences(@CurrentUser() user: AuthenticatedUser) {
    return this.profileService.getPreferences(user.sub);
  }

  @Put('preferences')
  @ApiOperation({ summary: 'Atualizar preferências pessoais e alertas de segurança da conta' })
  @ApiOkResponse({ description: 'Preferências atualizadas com sucesso.' })
  @ApiBadRequestResponse({ description: 'Dados inválidos.' })
  @ApiUnauthorizedResponse({ description: 'Autenticação necessária.' })
  updatePreferences(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdatePreferencesDto,
  ) {
    return this.profileService.upsertPreferences(user.sub, dto);
  }
}

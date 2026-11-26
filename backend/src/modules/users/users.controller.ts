import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CreateUserDto, RegisterUserDto, UpdateUserStatusDto } from './dto/users.dto';
import { UsersService } from './users.service';

@ApiTags('Usuários')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiCookieAuth('access_token')
  @ApiBearerAuth('bearer-jwt')
  @ApiOperation({ summary: 'Listar diretório de usuários cadastrados' })
  @ApiOkResponse({ description: 'Lista de usuários retornada com sucesso.' })
  @ApiUnauthorizedResponse({ description: 'Autenticação necessária.' })
  findAll() {
    return this.usersService.findAll();
  }

  @Public()
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({ summary: 'Cadastrar nova conta de usuário (autoregistro)' })
  @ApiCreatedResponse({ description: 'Usuário cadastrado com hash Argon2id.' })
  @ApiBadRequestResponse({ description: 'Dados de entrada inválidos.' })
  @ApiConflictResponse({ description: 'E-mail já cadastrado.' })
  register(@Body() dto: RegisterUserDto) {
    return this.usersService.register(dto);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles('Administrador Geral', 'Gestor de Acessos')
  @ApiCookieAuth('access_token')
  @ApiBearerAuth('bearer-jwt')
  @ApiOperation({ summary: 'Provisionar usuário pelo painel administrativo' })
  @ApiCreatedResponse({ description: 'Usuário provisionado com sucesso.' })
  @ApiBadRequestResponse({ description: 'Dados inválidos.' })
  @ApiUnauthorizedResponse({ description: 'Autenticação necessária.' })
  @ApiForbiddenResponse({ description: 'Perfil sem permissão para provisionar usuários.' })
  @ApiConflictResponse({ description: 'E-mail já cadastrado.' })
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Patch(':id/status')
  @Roles('Administrador Geral', 'Gestor de Acessos')
  @ApiCookieAuth('access_token')
  @ApiBearerAuth('bearer-jwt')
  @ApiOperation({ summary: 'Atualizar status da conta do usuário (Ativo, Pendente, Suspenso)' })
  @ApiOkResponse({ description: 'Status atualizado com sucesso.' })
  @ApiBadRequestResponse({ description: 'ID ou status inválido.' })
  @ApiUnauthorizedResponse({ description: 'Autenticação necessária.' })
  @ApiForbiddenResponse({ description: 'Perfil sem permissão.' })
  @ApiNotFoundResponse({ description: 'Usuário não encontrado.' })
  updateStatus(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateUserStatusDto,
  ) {
    return this.usersService.updateStatus(id, dto.status);
  }
}

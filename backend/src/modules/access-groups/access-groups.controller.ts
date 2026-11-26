import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Roles } from '../../common/decorators/roles.decorator';
import { AccessGroupsService } from './access-groups.service';
import { CreateAccessGroupDto } from './dto/create-access-group.dto';

@ApiTags('Grupos de Acesso')
@ApiCookieAuth('access_token')
@ApiBearerAuth('bearer-jwt')
@Controller('access-groups')
export class AccessGroupsController {
  constructor(private readonly accessGroupsService: AccessGroupsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar grupos de acesso RBAC cadastrados' })
  @ApiOkResponse({ description: 'Lista de grupos retornada.' })
  @ApiUnauthorizedResponse({ description: 'Autenticação necessária.' })
  findAll() {
    return this.accessGroupsService.findAll();
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles('Administrador Geral', 'Gestor de Acessos')
  @ApiOperation({ summary: 'Cadastrar novo grupo de acesso e vincular usuários' })
  @ApiCreatedResponse({ description: 'Grupo de acesso criado.' })
  @ApiBadRequestResponse({ description: 'Dados inválidos.' })
  @ApiUnauthorizedResponse({ description: 'Autenticação necessária.' })
  @ApiForbiddenResponse({ description: 'Perfil sem permissão.' })
  @ApiConflictResponse({ description: 'Nome de grupo já existente.' })
  create(@Body() dto: CreateAccessGroupDto) {
    return this.accessGroupsService.create(dto);
  }
}

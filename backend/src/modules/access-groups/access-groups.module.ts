import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsuarioEntity } from '../users/entities/usuario.entity';
import { AccessGroupsController } from './access-groups.controller';
import { AccessGroupsService } from './access-groups.service';
import { GrupoAcessoEntity } from './entities/grupo-acesso.entity';
import { GrupoUsuarioEntity } from './entities/grupo-usuario.entity';

@Module({
  imports: [TypeOrmModule.forFeature([GrupoAcessoEntity, GrupoUsuarioEntity, UsuarioEntity])],
  controllers: [AccessGroupsController],
  providers: [AccessGroupsService],
})
export class AccessGroupsModule {}

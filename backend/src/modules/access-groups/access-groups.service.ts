import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsuarioEntity } from '../users/entities/usuario.entity';
import { CreateAccessGroupDto } from './dto/create-access-group.dto';
import { GrupoAcessoEntity } from './entities/grupo-acesso.entity';
import { GrupoUsuarioEntity } from './entities/grupo-usuario.entity';

@Injectable()
export class AccessGroupsService {
  constructor(
    @InjectRepository(GrupoAcessoEntity)
    private readonly groupsRepo: Repository<GrupoAcessoEntity>,
    @InjectRepository(GrupoUsuarioEntity)
    private readonly groupUsersRepo: Repository<GrupoUsuarioEntity>,
    @InjectRepository(UsuarioEntity)
    private readonly usersRepo: Repository<UsuarioEntity>,
  ) {}

  async findAll() {
    const groups = await this.groupsRepo.find({ order: { criadoEm: 'DESC' } });
    const members = await this.groupUsersRepo.find();
    return groups.map((g) => ({
      id: g.id,
      groupName: g.nomeGrupo,
      department: g.departamento,
      description: g.descricao,
      accessLevel: g.nivelAcesso,
      requireMfa: Boolean(g.exigeMfa),
      users: members.filter((m) => m.grupoId === g.id).map((m) => m.usuarioEmail),
    }));
  }

  async create(dto: CreateAccessGroupDto) {
    const groupName = dto.groupName.trim();
    const existing = await this.groupsRepo.findOne({ where: { nomeGrupo: groupName } });
    if (existing) {
      throw new ConflictException('Já existe um grupo de acesso com este nome.');
    }

    const savedGroup = await this.groupsRepo.save(
      this.groupsRepo.create({
        nomeGrupo: groupName,
        departamento: dto.department.trim(),
        descricao: dto.description.trim(),
        nivelAcesso: dto.accessLevel.trim(),
        exigeMfa: dto.requireMfa ?? true,
      }),
    );

    const uniqueEmails = Array.from(
      new Set((dto.users ?? []).map((email) => email.trim().toLowerCase()).filter(Boolean)),
    );

    for (const email of uniqueEmails) {
      const user = await this.usersRepo.findOne({ where: { email } });
      await this.groupUsersRepo.save(
        this.groupUsersRepo.create({
          grupoId: savedGroup.id,
          usuarioId: user?.id ?? null,
          usuarioEmail: email,
        }),
      );
    }

    return {
      id: savedGroup.id,
      groupName: savedGroup.nomeGrupo,
      department: savedGroup.departamento,
      description: savedGroup.descricao,
      accessLevel: savedGroup.nivelAcesso,
      requireMfa: Boolean(savedGroup.exigeMfa),
      users: uniqueEmails,
    };
  }
}

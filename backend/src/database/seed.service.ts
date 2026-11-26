import { randomBytes } from 'node:crypto';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { hashPassword } from '../common/security/password.util';
import { UsuarioEntity } from '../modules/users/entities/usuario.entity';

/**
 * Popula registros iniciais em tbl_001_usuarios de forma idempotente em ambientes não-produtivos.
 */
@Injectable()
export class SeedService implements OnModuleInit {
  constructor(
    @InjectRepository(UsuarioEntity)
    private readonly usersRepo: Repository<UsuarioEntity>,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    const nodeEnv = this.configService.get<string>('NODE_ENV');
    if (nodeEnv === 'production' || nodeEnv === 'test') {
      return;
    }

    const existingCount = await this.usersRepo.count();
    if (existingCount > 0) {
      return;
    }

    const randomPlaceholderHash = await hashPassword(randomBytes(24).toString('hex'));

    const initialUsers: Array<Partial<UsuarioEntity>> = [
      {
        nome: 'Marina Costa',
        email: 'marina.costa@userflow.test',
        departamento: 'Segurança e Plataforma',
        perfil: 'Administrador Geral',
        status: 'Ativo',
        mfaHabilitado: true,
        senhaHash: randomPlaceholderHash,
      },
      {
        nome: 'Rafael Lima',
        email: 'rafael.lima@userflow.test',
        departamento: 'Operações de TI',
        perfil: 'Gestor de Acessos',
        status: 'Ativo',
        mfaHabilitado: true,
        senhaHash: randomPlaceholderHash,
      },
      {
        nome: 'Camila Souza',
        email: 'camila.souza@userflow.test',
        departamento: 'Atendimento e Suporte',
        perfil: 'Usuário Padrão',
        status: 'Pendente',
        mfaHabilitado: false,
        senhaHash: randomPlaceholderHash,
      },
    ];

    const seedAdminEmail = this.configService.get<string>('SEED_ADMIN_EMAIL');
    const seedAdminPassword = this.configService.get<string>('SEED_ADMIN_PASSWORD');
    if (seedAdminEmail && seedAdminPassword) {
      initialUsers.push({
        nome: 'Administrador Inicial',
        email: seedAdminEmail.toLowerCase(),
        departamento: 'Segurança e Plataforma',
        perfil: 'Administrador Geral',
        status: 'Ativo',
        mfaHabilitado: true,
        senhaHash: await hashPassword(seedAdminPassword),
      });
    }

    await this.usersRepo.save(this.usersRepo.create(initialUsers));
  }
}

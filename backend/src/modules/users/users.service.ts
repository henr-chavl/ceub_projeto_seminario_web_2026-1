import { randomBytes } from 'node:crypto';
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { hashPassword } from '../../common/security/password.util';
import { CreateUserDto, RegisterUserDto } from './dto/users.dto';
import { UserStatus, UsuarioEntity } from './entities/usuario.entity';

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  department: string;
  role: string;
  status: UserStatus;
  mfaEnabled: boolean;
  createdAt: string;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UsuarioEntity)
    private readonly usersRepo: Repository<UsuarioEntity>,
  ) {}

  async findAll(): Promise<UserResponse[]> {
    const users = await this.usersRepo.find({
      order: { criadoEm: 'DESC' },
    });
    return users.map((u) => this.toResponse(u));
  }

  async register(dto: RegisterUserDto): Promise<UserResponse> {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const existing = await this.usersRepo.findOne({ where: { email: normalizedEmail } });
    if (existing) {
      throw new ConflictException('Já existe um usuário cadastrado com este e-mail.');
    }

    const senhaHash = await hashPassword(dto.password);
    const entity = this.usersRepo.create({
      nome: dto.name.trim(),
      email: normalizedEmail,
      departamento: dto.department?.trim() || 'Segurança e Plataforma',
      perfil: dto.role || 'Usuário Padrão',
      status: 'Ativo',
      mfaHabilitado: false,
      senhaHash,
    });

    const saved = await this.usersRepo.save(entity);
    return this.toResponse(saved);
  }

  async create(dto: CreateUserDto): Promise<UserResponse> {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const existing = await this.usersRepo.findOne({ where: { email: normalizedEmail } });
    if (existing) {
      throw new ConflictException('Já existe um usuário cadastrado com este e-mail.');
    }

    // Usuário provisionado pelo administrador recebe senha aleatória temporária até redefinição
    const temporaryPassword = randomBytes(24).toString('hex');
    const senhaHash = await hashPassword(temporaryPassword);

    const entity = this.usersRepo.create({
      nome: dto.name.trim(),
      email: normalizedEmail,
      departamento: dto.department?.trim() || 'Segurança e Plataforma',
      perfil: dto.role || 'Usuário Padrão',
      status: dto.status || 'Pendente',
      mfaHabilitado: dto.mfaEnabled ?? true,
      senhaHash,
    });

    const saved = await this.usersRepo.save(entity);
    return this.toResponse(saved);
  }

  async updateStatus(id: string, status: UserStatus): Promise<UserResponse> {
    const user = await this.usersRepo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('Usuário não encontrado.');
    }
    user.status = status;
    const saved = await this.usersRepo.save(user);
    return this.toResponse(saved);
  }

  private toResponse(user: UsuarioEntity): UserResponse {
    return {
      id: user.id,
      name: user.nome,
      email: user.email,
      department: user.departamento,
      role: user.perfil,
      status: user.status,
      mfaEnabled: Boolean(user.mfaHabilitado),
      createdAt: user.criadoEm ? new Date(user.criadoEm).toISOString().slice(0, 10) : '',
    };
  }
}

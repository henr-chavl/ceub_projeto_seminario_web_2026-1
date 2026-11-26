import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export type UserRole =
  | 'Administrador Geral'
  | 'Gestor de Acessos'
  | 'Usuário Padrão'
  | 'Auditor / Somente Leitura';

export type UserStatus = 'Ativo' | 'Pendente' | 'Suspenso';

@Entity({ name: 'tbl_001_usuarios' })
export class UsuarioEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'nome', type: 'varchar', length: 120 })
  nome: string;

  @Index('uq_tbl_001_usuarios_email', { unique: true })
  @Column({ name: 'email', type: 'varchar', length: 160 })
  email: string;

  @Column({ name: 'departamento', type: 'varchar', length: 100, default: 'Segurança e Plataforma' })
  departamento: string;

  @Column({ name: 'perfil', type: 'varchar', length: 60, default: 'Usuário Padrão' })
  perfil: UserRole;

  @Column({ name: 'status', type: 'varchar', length: 20, default: 'Ativo' })
  status: UserStatus;

  @Column({ name: 'mfa_habilitado', type: 'boolean', default: false })
  mfaHabilitado: boolean;

  @Column({ name: 'senha_hash', type: 'text', select: false })
  senhaHash: string;

  @Column({ name: 'documento_protegido', type: 'text', nullable: true, select: false })
  documentoProtegido?: string | null;

  @CreateDateColumn({ name: 'criado_em' })
  criadoEm: Date;

  @UpdateDateColumn({ name: 'atualizado_em' })
  atualizadoEm: Date;

  @DeleteDateColumn({ name: 'excluido_em', nullable: true })
  excluidoEm?: Date | null;
}

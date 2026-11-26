import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { UsuarioEntity } from '../../users/entities/usuario.entity';

@Entity({ name: 'tbl_005_sessoes_refresh' })
export class SessaoRefreshEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index('idx_tbl_005_sessoes_refresh_usuario_id')
  @Column({ name: 'usuario_id', type: 'uuid' })
  usuarioId: string;

  @ManyToOne(() => UsuarioEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'usuario_id', foreignKeyConstraintName: 'fk_tbl_005_sessoes_refresh_usuario_id' })
  usuario: UsuarioEntity;

  @Index('uq_tbl_005_sessoes_refresh_jti', { unique: true })
  @Column({ name: 'jti', type: 'varchar', length: 64 })
  jti: string;

  @Column({ name: 'token_hash', type: 'varchar', length: 128 })
  tokenHash: string;

  @Column({ name: 'ip_origem', type: 'varchar', length: 64, nullable: true })
  ipOrigem?: string | null;

  @Column({ name: 'user_agent', type: 'varchar', length: 255, nullable: true })
  userAgent?: string | null;

  @Column({ name: 'expira_em', type: Date })
  expiraEm: Date;

  @Column({ name: 'revogado_em', type: Date, nullable: true })
  revogadoEm?: Date | null;

  @CreateDateColumn({ name: 'criado_em' })
  criadoEm: Date;
}

import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UsuarioEntity } from '../../users/entities/usuario.entity';

@Entity({ name: 'tbl_004_preferencias_perfil' })
export class PreferenciaPerfilEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index('uq_tbl_004_preferencias_perfil_usuario_id', { unique: true })
  @Column({ name: 'usuario_id', type: 'uuid' })
  usuarioId: string;

  @ManyToOne(() => UsuarioEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'usuario_id', foreignKeyConstraintName: 'fk_tbl_004_preferencias_perfil_usuario_id' })
  usuario: UsuarioEntity;

  @Column({ name: 'nome_exibicao', type: 'varchar', length: 120 })
  nomeExibicao: string;

  @Column({ name: 'fuso_horario', type: 'varchar', length: 64, default: 'America/Sao_Paulo' })
  fusoHorario: string;

  @Column({ name: 'notificar_login', type: 'boolean', default: true })
  notificarLogin: boolean;

  @Column({ name: 'notificar_alteracao_perfil', type: 'boolean', default: true })
  notificarAlteracaoPerfil: boolean;

  @Column({ name: 'notificar_pendentes', type: 'boolean', default: true })
  notificarPendentes: boolean;

  @Column({ name: 'resumo_auditoria_semanal', type: 'boolean', default: false })
  resumoAuditoriaSemanal: boolean;

  @Column({ name: 'mfa_exigido', type: 'boolean', default: true })
  mfaExigido: boolean;

  @Column({ name: 'perfil_visualizado', type: 'varchar', length: 40, default: 'admin' })
  perfilVisualizado: string;

  @CreateDateColumn({ name: 'criado_em' })
  criadoEm: Date;

  @UpdateDateColumn({ name: 'atualizado_em' })
  atualizadoEm: Date;
}

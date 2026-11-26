import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { GrupoAcessoEntity } from './grupo-acesso.entity';
import { UsuarioEntity } from '../../users/entities/usuario.entity';

@Entity({ name: 'tbl_003_grupos_usuarios' })
@Index('uq_tbl_003_grupos_usuarios_par', ['grupoId', 'usuarioEmail'], { unique: true })
export class GrupoUsuarioEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'grupo_id', type: 'uuid' })
  grupoId: string;

  @Column({ name: 'usuario_id', type: 'uuid', nullable: true })
  usuarioId?: string | null;

  @Column({ name: 'usuario_email', type: 'varchar', length: 160 })
  usuarioEmail: string;

  @ManyToOne(() => GrupoAcessoEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'grupo_id', foreignKeyConstraintName: 'fk_tbl_003_grupos_usuarios_grupo_id' })
  grupo: GrupoAcessoEntity;

  @ManyToOne(() => UsuarioEntity, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'usuario_id', foreignKeyConstraintName: 'fk_tbl_003_grupos_usuarios_usuario_id' })
  usuario?: UsuarioEntity | null;

  @CreateDateColumn({ name: 'criado_em' })
  criadoEm: Date;
}

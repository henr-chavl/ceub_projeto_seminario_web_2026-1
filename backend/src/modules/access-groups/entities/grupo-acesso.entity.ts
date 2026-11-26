import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'tbl_002_grupos_acesso' })
export class GrupoAcessoEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index('uq_tbl_002_grupos_acesso_nome', { unique: true })
  @Column({ name: 'nome_grupo', type: 'varchar', length: 120 })
  nomeGrupo: string;

  @Column({ name: 'departamento', type: 'varchar', length: 100 })
  departamento: string;

  @Column({ name: 'descricao', type: 'text' })
  descricao: string;

  @Column({ name: 'nivel_acesso', type: 'varchar', length: 100 })
  nivelAcesso: string;

  @Column({ name: 'exige_mfa', type: 'boolean', default: true })
  exigeMfa: boolean;

  @CreateDateColumn({ name: 'criado_em' })
  criadoEm: Date;

  @UpdateDateColumn({ name: 'atualizado_em' })
  atualizadoEm: Date;
}

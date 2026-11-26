import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'tbl_006_auditoria_eventos' })
export class AuditoriaEventoEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index('idx_tbl_006_auditoria_eventos_usuario_id')
  @Column({ name: 'usuario_id', type: 'uuid', nullable: true })
  usuarioId?: string | null;

  @Column({ name: 'acao', type: 'varchar', length: 80 })
  acao: string;

  @Column({ name: 'recurso', type: 'varchar', length: 80 })
  recurso: string;

  @Column({ name: 'resultado', type: 'varchar', length: 20 })
  resultado: 'sucesso' | 'falha' | 'negado';

  @Column({ name: 'detalhes', type: 'text', nullable: true })
  detalhes?: string | null;

  @CreateDateColumn({ name: 'criado_em' })
  criadoEm: Date;
}

import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from 'typeorm';

export class InitialUserManagementSchema1764190000000 implements MigrationInterface {
  name = 'InitialUserManagementSchema1764190000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const isPostgres = queryRunner.connection.options.type === 'postgres';
    const uuidType = isPostgres ? 'uuid' : 'varchar';
    const dateType = isPostgres ? 'timestamptz' : 'datetime';

    await queryRunner.createTable(
      new Table({
        name: 'tbl_001_usuarios',
        columns: [
          { name: 'id', type: uuidType, isPrimary: true },
          { name: 'nome', type: 'varchar', length: '120', isNullable: false },
          { name: 'email', type: 'varchar', length: '160', isNullable: false },
          { name: 'departamento', type: 'varchar', length: '100', default: "'Segurança e Plataforma'" },
          { name: 'perfil', type: 'varchar', length: '60', default: "'Usuário Padrão'" },
          { name: 'status', type: 'varchar', length: '20', default: "'Ativo'" },
          { name: 'mfa_habilitado', type: 'boolean', default: false },
          { name: 'senha_hash', type: 'text', isNullable: false },
          { name: 'documento_protegido', type: 'text', isNullable: true },
          { name: 'criado_em', type: dateType, default: 'CURRENT_TIMESTAMP' },
          { name: 'atualizado_em', type: dateType, default: 'CURRENT_TIMESTAMP' },
          { name: 'excluido_em', type: dateType, isNullable: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex(
      'tbl_001_usuarios',
      new TableIndex({
        name: 'uq_tbl_001_usuarios_email',
        columnNames: ['email'],
        isUnique: true,
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'tbl_002_grupos_acesso',
        columns: [
          { name: 'id', type: uuidType, isPrimary: true },
          { name: 'nome_grupo', type: 'varchar', length: '120', isNullable: false },
          { name: 'departamento', type: 'varchar', length: '100', isNullable: false },
          { name: 'descricao', type: 'text', isNullable: false },
          { name: 'nivel_acesso', type: 'varchar', length: '100', isNullable: false },
          { name: 'exige_mfa', type: 'boolean', default: true },
          { name: 'criado_em', type: dateType, default: 'CURRENT_TIMESTAMP' },
          { name: 'atualizado_em', type: dateType, default: 'CURRENT_TIMESTAMP' },
        ],
      }),
      true,
    );
    await queryRunner.createIndex(
      'tbl_002_grupos_acesso',
      new TableIndex({
        name: 'uq_tbl_002_grupos_acesso_nome',
        columnNames: ['nome_grupo'],
        isUnique: true,
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'tbl_003_grupos_usuarios',
        columns: [
          { name: 'id', type: uuidType, isPrimary: true },
          { name: 'grupo_id', type: uuidType, isNullable: false },
          { name: 'usuario_id', type: uuidType, isNullable: true },
          { name: 'usuario_email', type: 'varchar', length: '160', isNullable: false },
          { name: 'criado_em', type: dateType, default: 'CURRENT_TIMESTAMP' },
        ],
      }),
      true,
    );
    await queryRunner.createIndex(
      'tbl_003_grupos_usuarios',
      new TableIndex({
        name: 'uq_tbl_003_grupos_usuarios_par',
        columnNames: ['grupo_id', 'usuario_email'],
        isUnique: true,
      }),
    );
    await queryRunner.createForeignKeys('tbl_003_grupos_usuarios', [
      new TableForeignKey({
        name: 'fk_tbl_003_grupos_usuarios_grupo_id',
        columnNames: ['grupo_id'],
        referencedTableName: 'tbl_002_grupos_acesso',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
      new TableForeignKey({
        name: 'fk_tbl_003_grupos_usuarios_usuario_id',
        columnNames: ['usuario_id'],
        referencedTableName: 'tbl_001_usuarios',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
      }),
    ]);

    await queryRunner.createTable(
      new Table({
        name: 'tbl_004_preferencias_perfil',
        columns: [
          { name: 'id', type: uuidType, isPrimary: true },
          { name: 'usuario_id', type: uuidType, isNullable: false },
          { name: 'nome_exibicao', type: 'varchar', length: '120', isNullable: false },
          { name: 'fuso_horario', type: 'varchar', length: '64', default: "'America/Sao_Paulo'" },
          { name: 'notificar_login', type: 'boolean', default: true },
          { name: 'notificar_alteracao_perfil', type: 'boolean', default: true },
          { name: 'notificar_pendentes', type: 'boolean', default: true },
          { name: 'resumo_auditoria_semanal', type: 'boolean', default: false },
          { name: 'mfa_exigido', type: 'boolean', default: true },
          { name: 'perfil_visualizado', type: 'varchar', length: '40', default: "'admin'" },
          { name: 'criado_em', type: dateType, default: 'CURRENT_TIMESTAMP' },
          { name: 'atualizado_em', type: dateType, default: 'CURRENT_TIMESTAMP' },
        ],
      }),
      true,
    );
    await queryRunner.createIndex(
      'tbl_004_preferencias_perfil',
      new TableIndex({
        name: 'uq_tbl_004_preferencias_perfil_usuario_id',
        columnNames: ['usuario_id'],
        isUnique: true,
      }),
    );
    await queryRunner.createForeignKey(
      'tbl_004_preferencias_perfil',
      new TableForeignKey({
        name: 'fk_tbl_004_preferencias_perfil_usuario_id',
        columnNames: ['usuario_id'],
        referencedTableName: 'tbl_001_usuarios',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'tbl_005_sessoes_refresh',
        columns: [
          { name: 'id', type: uuidType, isPrimary: true },
          { name: 'usuario_id', type: uuidType, isNullable: false },
          { name: 'jti', type: 'varchar', length: '64', isNullable: false },
          { name: 'token_hash', type: 'varchar', length: '128', isNullable: false },
          { name: 'ip_origem', type: 'varchar', length: '64', isNullable: true },
          { name: 'user_agent', type: 'varchar', length: '255', isNullable: true },
          { name: 'expira_em', type: dateType, isNullable: false },
          { name: 'revogado_em', type: dateType, isNullable: true },
          { name: 'criado_em', type: dateType, default: 'CURRENT_TIMESTAMP' },
        ],
      }),
      true,
    );
    await queryRunner.createIndex(
      'tbl_005_sessoes_refresh',
      new TableIndex({
        name: 'uq_tbl_005_sessoes_refresh_jti',
        columnNames: ['jti'],
        isUnique: true,
      }),
    );
    await queryRunner.createIndex(
      'tbl_005_sessoes_refresh',
      new TableIndex({
        name: 'idx_tbl_005_sessoes_refresh_usuario_id',
        columnNames: ['usuario_id'],
      }),
    );
    await queryRunner.createForeignKey(
      'tbl_005_sessoes_refresh',
      new TableForeignKey({
        name: 'fk_tbl_005_sessoes_refresh_usuario_id',
        columnNames: ['usuario_id'],
        referencedTableName: 'tbl_001_usuarios',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'tbl_006_auditoria_eventos',
        columns: [
          { name: 'id', type: uuidType, isPrimary: true },
          { name: 'usuario_id', type: uuidType, isNullable: true },
          { name: 'acao', type: 'varchar', length: '80', isNullable: false },
          { name: 'recurso', type: 'varchar', length: '80', isNullable: false },
          { name: 'resultado', type: 'varchar', length: '20', isNullable: false },
          { name: 'detalhes', type: 'text', isNullable: true },
          { name: 'criado_em', type: dateType, default: 'CURRENT_TIMESTAMP' },
        ],
      }),
      true,
    );
    await queryRunner.createIndex(
      'tbl_006_auditoria_eventos',
      new TableIndex({
        name: 'idx_tbl_006_auditoria_eventos_usuario_id',
        columnNames: ['usuario_id'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('tbl_006_auditoria_eventos', true);
    await queryRunner.dropTable('tbl_005_sessoes_refresh', true);
    await queryRunner.dropTable('tbl_004_preferencias_perfil', true);
    await queryRunner.dropTable('tbl_003_grupos_usuarios', true);
    await queryRunner.dropTable('tbl_002_grupos_acesso', true);
    await queryRunner.dropTable('tbl_001_usuarios', true);
  }
}

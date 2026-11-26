---
name: backend-database-naming
description: >-
  Padronização obrigatória de tabelas, colunas, índices, constraints e
  migrations de banco de dados no formato tbl_<num>_<nome> (ex.: tbl_001_usuarios).
  Use esta skill ao modelar entidades, criar schemas SQL/Prisma/TypeORM, escrever
  migrations ou revisar consultas ao banco de dados em backend/.
---

# Padronização de Banco de Dados (`tbl_<num>_<nome>`)

Toda tabela persistida no banco de dados do projeto deve seguir rigorosamente a
convenção nominal **`tbl_<num>_<nome>`** e boas práticas de integridade e
segurança relacional.

## Regras Obrigatórias

1. **Nomenclatura Estrita de Tabelas (`tbl_<num>_<nome>`)**:
   - Formato obrigatório: `tbl_` + número sequencial com 3 dígitos (`001`, `002`, `003`...) + `_` + nome descritivo em `snake_case`, minúsculas, plural e sem acentos/cedilha.
   - Exemplos válidos:
     - `tbl_001_usuarios`
     - `tbl_002_equipes`
     - `tbl_003_equipes_membros`
     - `tbl_004_tarefas`
     - `tbl_005_sessoes_refresh`
     - `tbl_006_auditoria_eventos`
   - Proibido usar PascalCase, camelCase ou prefixos diferentes (ex.: `Users`, `usuario`, `tb_users`, `tbl1usuarios`).
   - Sempre mapeie explicitamente o nome da tabela no ORM:
     - **TypeORM**: `@Entity({ name: 'tbl_001_usuarios' })`
     - **Prisma**: `@@map("tbl_001_usuarios")`
2. **Nomenclatura de Colunas, Chaves e Constraints**:
   - **Colunas**: `snake_case`, minúsculas, sem acentos (ex.: `nome_completo`, `email`, `senha_hash`, `ativo`).
   - **Chave Primária**: `id` (preferencialmente `UUID` v4/v7 ou `BIGINT` gerado pelo banco).
   - **Chaves Estrangeiras**: `<entidade_singular>_id` (ex.: `usuario_id`, `equipe_id`), com constraint nomeada como `fk_<tabela_origem>_<coluna>` (ex.: `fk_tbl_004_tarefas_usuario_id`).
   - **Índices e Unicidade**:
     - Índice comum: `idx_<tabela>_<colunas>` (ex.: `idx_tbl_004_tarefas_status`).
     - Chave única: `uq_<tabela>_<colunas>` (ex.: `uq_tbl_001_usuarios_email`).
     - Check constraint: `chk_<tabela>_<regra>` (ex.: `chk_tbl_004_tarefas_prioridade`).
   - **Auditoria padrão**: inclua `criado_em`, `atualizado_em` e, quando houver exclusão lógica, `excluido_em` (`TIMESTAMP WITH TIME ZONE`).
3. **Migrations e Numeração Sequencial**:
   - Toda alteração estrutural deve ser feita via **migration versionada** (nunca `synchronize: true` em produção).
   - Mantenha um catálogo central da numeração das tabelas (ex.: `backend/src/database/table-registry.md` ou comentário na pasta de migrations) para evitar colisão de números `tbl_NNN_*` entre módulos.
4. **Segurança e Proteção de Dados no Banco**:
   - Use **sempre queries parametrizadas** ou Query Builder/ORM tipado (nunca concatene strings em SQL).
   - Armazene apenas `senha_hash` (Argon2id/bcrypt) e tokens de refresh em formato hash (`token_hash`) — **nunca** senhas ou tokens em texto puro.
   - Campos sensíveis em repouso (ex.: documentos, segredos de integração) devem ser armazenados criptografados conforme `backend-security-owasp-data`.

Consulte [convenções detalhadas de banco e ORM](./references/database-conventions.md)
para exemplos completos em SQL, TypeORM e Prisma.

## Checklist de Validação

- [ ] Todas as tabelas seguem o padrão `tbl_<3 dígitos>_<nome_snake_case>` (ex.: `tbl_001_usuarios`).
- [ ] Nenhuma entidade ORM omite `@Entity({ name: 'tbl_NNN_...' })` ou `@@map("tbl_NNN_...")`.
- [ ] Índices, FKs e constraints usam prefixos `idx_`, `fk_`, `uq_`, `chk_`.
- [ ] Alterações versionadas por migrations, com `synchronize: false` em produção e queries 100% parametrizadas.

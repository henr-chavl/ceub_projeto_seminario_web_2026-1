# Convenções de Banco de Dados (`tbl_<num>_<nome>`)

## 1. Catálogo de Exemplo

| Número | Tabela | Finalidade |
| :--- | :--- | :--- |
| `001` | `tbl_001_usuarios` | Cadastro de usuários e credenciais (`senha_hash`) |
| `002` | `tbl_002_equipes` | Cadastro de equipes |
| `003` | `tbl_003_equipes_membros` | Relacionamento N:N entre usuários e equipes |
| `004` | `tbl_004_tarefas` | Tarefas vinculadas a usuários/equipes |
| `005` | `tbl_005_sessoes_refresh` | Refresh tokens rotativos (armazenados via hash) |
| `006` | `tbl_006_auditoria_eventos` | Trilha de auditoria de ações críticas |

## 2. Exemplo DDL SQL (PostgreSQL)

```sql
CREATE TABLE tbl_001_usuarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  senha_hash TEXT NOT NULL,
  perfil VARCHAR(30) NOT NULL DEFAULT 'membro',
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  excluido_em TIMESTAMPTZ NULL,
  CONSTRAINT uq_tbl_001_usuarios_email UNIQUE (email)
);

CREATE TABLE tbl_004_tarefas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL,
  titulo VARCHAR(140) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pendente',
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT fk_tbl_004_tarefas_usuario_id
    FOREIGN KEY (usuario_id) REFERENCES tbl_001_usuarios (id) ON DELETE RESTRICT,
  CONSTRAINT chk_tbl_004_tarefas_status
    CHECK (status IN ('pendente', 'em_andamento', 'concluida'))
);

CREATE INDEX idx_tbl_004_tarefas_usuario_id ON tbl_004_tarefas (usuario_id);
```

## 3. Exemplo TypeORM (NestJS)

```typescript
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'tbl_001_usuarios' })
export class UsuarioEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'nome', type: 'varchar', length: 120 })
  nome: string;

  @Index('uq_tbl_001_usuarios_email', { unique: true })
  @Column({ name: 'email', type: 'varchar', length: 160 })
  email: string;

  @Column({ name: 'senha_hash', type: 'text', select: false })
  senhaHash: string;

  @Column({ name: 'perfil', type: 'varchar', length: 30, default: 'membro' })
  perfil: string;

  @CreateDateColumn({ name: 'criado_em', type: 'timestamptz' })
  criadoEm: Date;

  @UpdateDateColumn({ name: 'atualizado_em', type: 'timestamptz' })
  atualizadoEm: Date;

  @DeleteDateColumn({ name: 'excluido_em', type: 'timestamptz', nullable: true })
  excluidoEm?: Date | null;
}
```

## 4. Exemplo Prisma (Alternativo)

```prisma
model Usuario {
  id           String    @id @default(uuid())
  nome         String    @db.VarChar(120)
  email        String    @unique(map: "uq_tbl_001_usuarios_email") @db.VarChar(160)
  senhaHash    String    @map("senha_hash")
  perfil       String    @default("membro") @db.VarChar(30)
  criadoEm     DateTime  @default(now()) @map("criado_em") @db.Timestamptz
  atualizadoEm DateTime  @updatedAt @map("atualizado_em") @db.Timestamptz
  excluidoEm   DateTime? @map("excluido_em") @db.Timestamptz

  @@map("tbl_001_usuarios")
}
```

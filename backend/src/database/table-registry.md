# Catálogo de Tabelas (`tbl_<num>_<nome>`)

| Número | Nome da Tabela | Entidade NestJS | Finalidade |
| :--- | :--- | :--- | :--- |
| `001` | `tbl_001_usuarios` | `UsuarioEntity` | Cadastro de usuários, perfis, status e `senha_hash` (Argon2id) |
| `002` | `tbl_002_grupos_acesso` | `GrupoAcessoEntity` | Grupos de acesso RBAC, departamento e política de MFA |
| `003` | `tbl_003_grupos_usuarios` | `GrupoUsuarioEntity` | Associação N:N entre grupos de acesso e usuários |
| `004` | `tbl_004_preferencias_perfil` | `PreferenciaPerfilEntity` | Preferências de alertas e segurança da conta do usuário |
| `005` | `tbl_005_sessoes_refresh` | `SessaoRefreshEntity` | Refresh tokens rotativos armazenados como hash SHA-256 |
| `006` | `tbl_006_auditoria_eventos` | `AuditoriaEventoEntity` | Trilha de auditoria de login, alterações de status e segurança |

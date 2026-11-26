---
name: backend-jwt-auth
description: >-
  Padrões obrigatórios de autenticação e autorização com JWT (Access Token +
  Refresh Token rotativo) no NestJS para comunicação segura com o frontend
  React. Use esta skill ao implementar login, registro, refresh, logout,
  JwtStrategy, JwtAuthGuard, RolesGuard ou cookies de sessão em backend/.
---

# Autenticação JWT no NestJS para Comunicação com o Frontend

Esta skill define a arquitetura obrigatória de **JWT (JSON Web Token)** no
`backend/` em **NestJS** para comunicação segura com o `frontend/` React
(alinhada a `frontend/src/services/api.js` com `credentials: 'include'` e à
skill `frontend-security-no-secrets`).

## Regras Obrigatórias

1. **Modelo Access Token + Refresh Token Rotativo**:
   - **Access Token**: vida curta (`15m`), assinado com `JWT_ACCESS_SECRET`
     (mínimo 256 bits) ou par de chaves assimétricas (`RS256` / `EdDSA`),
     algoritmo explícito (rejeitando `alg: none`).
   - **Refresh Token**: vida controlada (ex.: `7d`), assinado com segredo
     distinto (`JWT_REFRESH_SECRET`), com rotação a cada uso (`POST /api/auth/refresh`)
     e hash armazenado em tabela padronizada (`tbl_005_sessoes_refresh`) para
     permitir revogação no logout e detecção de reuso.
2. **Transporte Seguro com o Frontend (Cookies `HttpOnly` + Suporte Bearer)**:
   - **Padrão principal (Navegador / React)**: envie `access_token` e
     `refresh_token` via cookies **`HttpOnly`**, **`Secure`** (em produção/HTTPS),
     **`SameSite=Lax`** (ou `Strict`), evitando exposição de tokens no
     `localStorage`/`sessionStorage` contra XSS.
   - Restrinja o cookie de `refresh_token` ao path `/api/auth` para reduzir
     superfície de envio.
   - **Suporte complementar (`Authorization: Bearer`)**: para testes no Swagger
     ou clientes não-browser, o extrator da `JwtStrategy` pode aceitar cookie
     `access_token` **ou** header `Authorization: Bearer <token>`, mantendo o
     mesmo fluxo de validação rigorosa.
   - **Proteção CSRF**: ao usar cookies em requisições mutáveis (`POST`, `PUT`,
     `PATCH`, `DELETE`), garanta `SameSite=Lax|Strict`, CORS restrito
     (`CORS_ORIGINS` + `credentials: true`) e validação de `Origin`/`X-CSRF-Token`
     quando necessário.
3. **Payload Mínimo e Sem Dados Sensíveis**:
   - Inclua apenas claims essenciais: `sub` (ID do usuário), `role` (perfil),
     `jti` (identificador único do token), `iat` e `exp`.
   - **Nunca** coloque senhas, hashes, CPF, segredos ou objetos extensos no
     payload JWT.
4. **Proteção de Rotas e Rate Limiting**:
   - Registre `JwtAuthGuard` e `RolesGuard` globalmente via `APP_GUARD`,
     liberando rotas públicas explicitamente com decorator `@Public()` (ex.:
     `/api/auth/login`, `/api/users/register`, `/api/health`).
   - Aplique `@Throttle()` (`@nestjs/throttler`) rigoroso em `/api/auth/login`,
     `/api/auth/register` e `/api/auth/refresh`.
   - Documente todas as rotas protegidas no Swagger com `@ApiCookieAuth('access_token')`
     e/ou `@ApiBearerAuth('bearer-jwt')`.

Consulte [integração JWT entre NestJS e React](./references/jwt-frontend-integration.md)
para exemplos completos de `JwtStrategy`, emissão de cookies, rotação de refresh
token e fluxo no frontend.

## Checklist de Validação

- [ ] `access_token` com expiração curta (`15m`) e `refresh_token` com rotação e revogação persistida em `tbl_NNN_*`.
- [ ] Cookies emitidos com `httpOnly: true`, `secure: true` (em produção), `sameSite: 'lax'` (ou `'strict'`) e `path` adequado.
- [ ] `JwtAuthGuard` ativo por padrão; apenas rotas intencionalmente públicas marcadas com `@Public()`.
- [ ] Payload JWT contém apenas `sub`, `role`, `jti`, `iat`, `exp` (zero dados sensíveis).
- [ ] Rate limiting ativo nos endpoints de autenticação e documentação Swagger atualizada.

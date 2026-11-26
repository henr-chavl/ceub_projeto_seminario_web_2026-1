---
name: backend-nestjs-swagger-http
description: >-
  Padrões obrigatórios de arquitetura backend em NestJS, documentação OpenAPI
  com Swagger e semântica HTTP (métodos, status codes, headers, cookies e CORS)
  para Web e APIs REST. Use esta skill ao criar, configurar ou alterar módulos,
  controllers, DTOs, endpoints REST, documentação Swagger ou políticas HTTP/CORS
  em backend/.
---

# Backend NestJS, Swagger e Padrões HTTP

Esta skill define os padrões obrigatórios para APIs REST e serviços Web no
diretório `backend/` utilizando o framework **NestJS**, documentação **Swagger
(OpenAPI)** e conformidade estrita ao protocolo **HTTP**.

## Regras Obrigatórias

1. **Framework NestJS e Arquitetura Modular**:
   - Todo o código da API deve ser estruturado em **NestJS** (`backend/src/`)
     seguindo separação por módulos de domínio (`modules/<dominio>/`),
     com `*.module.ts`, `*.controller.ts`, `*.service.ts`, `dto/` e `entities/`.
   - Controllers devem apenas lidar com HTTP (rotas, extração/validação de
     entrada via DTOs e retorno de status codes); regras de negócio pertencem
     aos Services.
   - Configure `ValidationPipe` global, `ExceptionFilter` padronizado (sem
     vazar stack traces em produção) e versionamento/prefixo `/api` compatível
     com `frontend/src/services/api.js`.
2. **Documentação Swagger Obrigatória (`@nestjs/swagger`)**:
   - Todas as rotas REST devem ser documentadas com OpenAPI via `@nestjs/swagger`
     disponível em `/api/docs` (desabilitar ou proteger Swagger em produção
     quando exigido pela política do ambiente).
   - Use `@ApiTags()`, `@ApiOperation()`, `@ApiResponse()` (incluindo erros
     `400`, `401`, `403`, `404`, `409`, `500`), `@ApiProperty()` /
     `@ApiPropertyOptional()` nos DTOs e `@ApiBearerAuth()` / `@ApiCookieAuth()`
     em rotas protegidas.
   - Nunca inclua segredos reais, tokens ou senhas reais nos exemplos do Swagger.
3. **Semântica HTTP (Métodos e Status Codes)**:
   - **Métodos**:
     - `GET`: leitura segura e idempotente (nunca altera estado no servidor).
     - `POST`: criação de recursos ou ações não idempotentes.
     - `PUT`: substituição completa e idempotente de recurso.
     - `PATCH`: atualização parcial de recurso.
     - `DELETE`: remoção idempotente de recurso.
     - `OPTIONS`: preflight CORS.
   - **Status Codes**:
     - `200 OK`: leitura, atualização ou ação síncrona bem-sucedida com corpo.
     - `201 Created`: recurso criado (`POST`), preferencialmente com header `Location`.
     - `204 No Content`: sucesso sem corpo (ex.: `DELETE`, logout).
     - `400 Bad Request`: sintaxe/validação de entrada inválida.
     - `401 Unauthorized`: ausência ou falha de autenticação.
     - `403 Forbidden`: autenticado, mas sem permissão para o recurso.
     - `404 Not Found`: recurso inexistente.
     - `409 Conflict`: conflito de unicidade ou estado (ex.: e-mail já cadastrado).
     - `422 Unprocessable Entity`: regra de negócio/semântica inválida.
     - `429 Too Many Requests`: limite de taxa (rate limit) excedido.
     - `500 Internal Server Error`: falha inesperada (resposta genérica ao cliente).
4. **Headers, Cookies e CORS**:
   - **Headers**: aplique `helmet` globalmente para headers de segurança
     (`X-Content-Type-Options: nosniff`, `X-Frame-Options`, `Strict-Transport-Security`,
     `Content-Security-Policy` quando aplicável), `Content-Type: application/json`
     para APIs REST e `Cache-Control: no-store` em respostas sensíveis/autenticação.
   - **Cookies**: configure `cookie-parser` e emita cookies de sessão/auth com
     `httpOnly: true`, `secure: true` (em HTTPS/produção), `sameSite: 'lax'`
     (ou `'strict'`), `path: '/'` e `maxAge` explícito.
   - **CORS**: configure `app.enableCors(...)` com **allowlist explícita** via
     variável de ambiente (`CORS_ORIGINS`), `credentials: true` (necessário para
     `credentials: 'include'` no frontend), métodos permitidos explícitos e
     `allowedHeaders` definidos. **Proibido** usar `origin: '*'` junto com
     `credentials: true`.

Consulte [padrões Swagger e HTTP no NestJS](./references/swagger-http-patterns.md)
para exemplos completos de `main.ts`, controllers, DTOs e configuração CORS/cookies.

## Cooperação com Outras Skills de Backend

- Todo endpoint e DTO deve seguir `backend-security-owasp-data` (OWASP Top 10,
  validação rigorosa, criptografia e gestão de segredos).
- Toda autenticação/autorização de rotas deve seguir `backend-jwt-auth`.
- Toda tabela/entidade persistida deve seguir `backend-database-naming` (`tbl_NNN_nome`).

## Checklist de Validação

- [ ] API estruturada em módulos NestJS com `ValidationPipe` global ativo.
- [ ] Swagger configurado em `/api/docs` com `@ApiTags`, `@ApiOperation`, `@ApiResponse` e `@ApiProperty` em todos os endpoints e DTOs.
- [ ] Métodos HTTP e status codes aderentes à semântica REST (`200`, `201`, `204`, `400`, `401`, `403`, `404`, `409`, `429`).
- [ ] `helmet` ativo, cookies com `HttpOnly`/`Secure`/`SameSite` e CORS restrito a `CORS_ORIGINS` com `credentials: true`.
- [ ] Build (`npm run build`) e testes automatizados (`npm test` / `npm run test:e2e`) aprovados em `backend/`.

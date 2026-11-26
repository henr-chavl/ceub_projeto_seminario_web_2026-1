---
name: backend-security-owasp-data
description: >-
  Regras obrigatórias de segurança para NestJS cobrindo OWASP Top 10, proteção
  de dados (hash de senhas com Argon2id/bcrypt, criptografia AES-256-GCM, HTTPS/TLS)
  e segurança de aplicação (validação rigorosa de entrada e gestão de segredos).
  Use esta skill ao implementar autenticação, criptografia, DTOs, configuração
  de ambiente, acesso a dados, integrações HTTP ou revisar segurança em backend/.
---

# Segurança Backend: OWASP Top 10, Proteção de Dados e Aplicação

Esta skill estabelece os controles obrigatórios de segurança no `backend/`
em **NestJS**, cobrindo integralmente a **OWASP Top 10**, **proteção de dados**
e **segurança de aplicação**.

## 1. Cobertura Obrigatória da OWASP Top 10

Todo módulo NestJS deve implementar defesas verificáveis contra os 10 riscos:

1. **A01 – Broken Access Control**:
   - Negue acesso por padrão com `JwtAuthGuard` global e libere explicitamente apenas rotas `@Public()`.
   - Valide autorização baseada em papéis (`RolesGuard`) **e posse do recurso** (IDOR/BOLA: `recurso.usuarioId === user.sub`).
2. **A02 – Cryptographic Failures**:
   - Aplique hash forte de senhas, criptografia simétrica autenticada em repouso e HTTPS/TLS obrigatório (detalhes na seção 2).
3. **A03 – Injection**:
   - Use apenas queries parametrizadas (TypeORM/Prisma) e `ValidationPipe` estrito; nunca interpole entrada do usuário em SQL, comandos de shell (`exec`) ou regex dinâmicas inseguras.
4. **A04 – Insecure Design**:
   - Aplique rate limiting (`@nestjs/throttler`) em login, cadastro e recuperação de senha; use limites de paginação e tamanho de payload (`100kb`–`1mb`).
5. **A05 – Security Misconfiguration**:
   - Use `helmet`, CORS restrito por allowlist, `synchronize: false` no ORM, remova `X-Powered-By` e nunca retorne stack traces em respostas HTTP de erro.
6. **A06 – Vulnerable and Outdated Components**:
   - Execute `npm audit --omit=dev` regularmente e mantenha dependências críticas atualizadas com `package-lock.json` versionado.
7. **A07 – Identification and Authentication Failures**:
   - Proteja credenciais, aplique rotação de refresh tokens, bloqueio/throttling contra força bruta e políticas mínimas de senha (`>= 10` caracteres).
8. **A08 – Software and Data Integrity Failures**:
   - Valide assinaturas JWT com algoritmo explícito, valide assinaturas de webhooks via HMAC com `crypto.timingSafeEqual` e evite desserialização insegura.
9. **A09 – Security Logging and Monitoring Failures**:
   - Registre eventos de autenticação, falhas `401`/`403` e ações administrativas com `correlationId`, **mascarando** sempre senhas, tokens, cookies e cabeçalhos `Authorization`.
10. **A10 – Server-Side Request Forgery (SSRF)**:
    - Ao realizar chamadas HTTP externas no servidor, valide URLs contra allowlist de domínios/protocolo `https:` e bloqueie IPs privados/loopback/metadata (`127.0.0.1`, `169.254.169.254`, `10.0.0.0/8`).

Consulte o [guia OWASP Top 10 e implementações NestJS](./references/owasp-top10-nestjs.md)
para exemplos de código prontos.

## 2. Proteção de Dados (Hash, Criptografia e HTTPS)

- **Hash de Senhas**:
  - Use **Argon2id** (`argon2`, recomendado: `memoryCost >= 65536`, `timeCost >= 3`, `parallelism: 1`) ou **bcrypt** (`cost >= 12`).
  - **Proibido** usar MD5, SHA-1, SHA-256 simples ou texto puro para senhas.
  - Sempre exclua `senha_hash` das queries padrão (`select: false` / DTO de resposta com `@Exclude()` + `ClassSerializerInterceptor`).
- **Criptografia de Dados Sensíveis em Repouso**:
  - Dados confidenciais que precisam ser recuperados (ex.: tokens de terceiros, chaves, documentos sensíveis) devem usar **AES-256-GCM** (`node:crypto`) com IV aleatório de 12 bytes por registro e autenticação por `authTag`.
  - A chave mestra (`DATA_ENCRYPTION_KEY`, 32 bytes em hex/base64) deve vir exclusivamente de variável de ambiente/KMS.
- **HTTPS / Transporte Seguro**:
  - Em produção/homologação, todo tráfego deve ocorrer exclusivamente via **HTTPS (TLS 1.2/1.3)**.
  - Habilite `HSTS` via `helmet` (`strictTransportSecurity`) e redirecione HTTP para HTTPS no proxy reverso/ingress (`x-forwarded-proto`).
  - Cookies de autenticação devem exigir `secure: true` quando fora de ambiente local HTTP.

## 3. Segurança de Aplicação (Validação de Entrada e Gestão de Segredos)

- **Validação de Entrada**:
  - Ative `ValidationPipe` global com `whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`.
  - Valide parâmetros de rota (`ParseUUIDPipe`, `ParseIntPipe`) e todos os campos de DTO com `class-validator` (`@IsString`, `@IsEmail`, `@MaxLength`, `@IsEnum`, `@Matches`).
  - Normalize e limite strings/arrays para evitar DoS por payloads gigantes.
- **Gestão de Segredos**:
  - **Proibido** commitar `.env`, `.env.local`, chaves privadas (`.pem`, `.key`), segredos JWT, senhas de banco ou API keys no repositório Git.
  - Versione apenas `backend/.env.example` com placeholders vazios ou claramente fictícios.
  - Valide todas as variáveis obrigatórias na inicialização via `ConfigModule.forRoot({ validate })` (ex.: `Zod` ou `Joi`) falhando imediatamente (*fail-fast*) se um segredo faltar ou for fraco em produção.

## Verificação Obrigatória Antes de Finalizar

Execute a auditoria de segredos e dependências em `backend/`:

```bash
node .agents/skills/backend-security-owasp-data/scripts/check-backend-secrets.mjs backend
```

Confirme também:
- [ ] `ValidationPipe` global configurado com `whitelist: true` e `forbidNonWhitelisted: true`.
- [ ] Senhas persistidas com Argon2id ou bcrypt (`>= 12`) e nunca retornadas nas respostas da API.
- [ ] Segredos lidos via `ConfigService` com schema de validação no startup e ausentes no Git.
- [ ] Logs sem exposição de `password`, `authorization`, `cookie` ou `refreshToken`.

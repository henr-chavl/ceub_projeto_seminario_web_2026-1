# Guia OWASP Top 10 e Proteção de Dados no NestJS

## 1. Matriz OWASP Top 10 -> Controle NestJS

| Risco OWASP | Controle Obrigatório no `backend/` |
| :--- | :--- |
| **A01 Broken Access Control** | `JwtAuthGuard` global + `@Public()`, `RolesGuard`, checagem de ownership (`entity.usuarioId === req.user.sub`) |
| **A02 Cryptographic Failures** | `argon2id` / `bcrypt(>=12)` para senhas; `aes-256-gcm` em repouso; HTTPS + HSTS + cookies `Secure` |
| **A03 Injection** | TypeORM/Prisma parametrizado; `ValidationPipe` estrito; proibido SQL concatenado ou `eval` |
| **A04 Insecure Design** | `@nestjs/throttler` (`ThrottlerGuard`); limites de corpo JSON (`express.json({ limit: '100kb' })`) |
| **A05 Security Misconfiguration** | `helmet()`, CORS allowlist (`CORS_ORIGINS`), `synchronize: false`, `ExceptionFilter` sem stack trace |
| **A06 Vulnerable Components** | `npm audit --omit=dev` no CI; lockfile atualizado |
| **A07 Auth Failures** | Access Token curto (`15m`), Refresh Token rotativo com hash no banco, rate limit no `/auth/login` |
| **A08 Data Integrity Failures** | Algoritmo JWT explícito (`HS256`/`RS256`), HMAC com `crypto.timingSafeEqual` em webhooks |
| **A09 Logging & Monitoring** | Logger estruturado redigindo `password`, `token`, `cookie`, `authorization` |
| **A10 SSRF** | Validador de URL externa bloqueando `http:` (em prod), localhost e faixas privadas RFC1918/link-local |

## 2. Hash de Senhas com Argon2id

```typescript
import * as argon2 from 'argon2';

export async function hashPassword(plainPassword: string): Promise<string> {
  return argon2.hash(plainPassword, {
    type: argon2.argon2id,
    memoryCost: 65536, // 64 MiB
    timeCost: 3,
    parallelism: 1,
  });
}

export async function verifyPassword(hash: string, plainPassword: string): Promise<boolean> {
  return argon2.verify(hash, plainPassword);
}
```

## 3. Criptografia Simétrica Autenticada (`AES-256-GCM`)

```typescript
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

export function encryptSensitiveValue(plaintext: string, keyHex: string): string {
  const key = Buffer.from(keyHex, 'hex'); // 32 bytes = 64 chars hex
  if (key.length !== 32) {
    throw new Error('DATA_ENCRYPTION_KEY deve possuir exatamente 32 bytes em hexadecimal.');
  }
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString('base64')}.${authTag.toString('base64')}.${encrypted.toString('base64')}`;
}

export function decryptSensitiveValue(payload: string, keyHex: string): string {
  const key = Buffer.from(keyHex, 'hex');
  const [ivB64, tagB64, dataB64] = payload.split('.');
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(ivB64, 'base64'));
  decipher.setAuthTag(Buffer.from(tagB64, 'base64'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataB64, 'base64')),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
}
```

## 4. Validação de Variáveis de Ambiente no Startup (Gestão de Segredos)

```typescript
// backend/src/config/env.validation.ts
import { z } from 'zod';

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1),
  CORS_ORIGINS: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  DATA_ENCRYPTION_KEY: z.string().regex(/^[0-9a-fA-F]{64}$/),
});

export function validateEnv(config: Record<string, unknown>) {
  const parsed = envSchema.safeParse(config);
  if (!parsed.success) {
    throw new Error(`Variáveis de ambiente inválidas: ${parsed.error.message}`);
  }
  return parsed.data;
}
```

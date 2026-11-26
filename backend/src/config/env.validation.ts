import { randomBytes } from 'node:crypto';
import { z } from 'zod';

const ephemeralDevSecrets = {
  accessSecret: randomBytes(32).toString('hex'),
  refreshSecret: randomBytes(32).toString('hex'),
  encryptionKey: randomBytes(32).toString('hex'),
};

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  CORS_ORIGINS: z.string().default('http://localhost:5173'),
  DB_TYPE: z.enum(['sqljs', 'postgres']).default('sqljs'),
  SQLJS_PATH: z.string().default('data/userflow.sqlite'),
  DATABASE_URL: z.string().optional(),
  JWT_ACCESS_SECRET: z.string().optional(),
  JWT_REFRESH_SECRET: z.string().optional(),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  DATA_ENCRYPTION_KEY: z.string().optional(),
  SWAGGER_ENABLED: z.string().optional(),
  SEED_ADMIN_EMAIL: z.string().email().optional(),
  SEED_ADMIN_PASSWORD: z.string().min(10).optional(),
});

export type EnvConfig = {
  NODE_ENV: 'development' | 'test' | 'production';
  PORT: number;
  CORS_ORIGINS: string;
  DB_TYPE: 'sqljs' | 'postgres';
  SQLJS_PATH: string;
  DATABASE_URL?: string;
  JWT_ACCESS_SECRET: string;
  JWT_REFRESH_SECRET: string;
  JWT_ACCESS_EXPIRES_IN: string;
  JWT_REFRESH_EXPIRES_IN: string;
  DATA_ENCRYPTION_KEY: string;
  SWAGGER_ENABLED: boolean;
  SEED_ADMIN_EMAIL?: string;
  SEED_ADMIN_PASSWORD?: string;
};

/**
 * Valida variáveis de ambiente no startup (fail-fast).
 * Em produção exige segredos explícitos e fortes; em dev/test gera segredos efêmeros em memória se omitidos.
 */
export function validateEnv(rawConfig: Record<string, unknown>): EnvConfig {
  const parsed = envSchema.safeParse(rawConfig);
  if (!parsed.success) {
    throw new Error(`Variáveis de ambiente inválidas: ${parsed.error.message}`);
  }

  const data = parsed.data;
  const isProd = data.NODE_ENV === 'production';

  const jwtAccessSecret = data.JWT_ACCESS_SECRET?.trim() || (isProd ? '' : ephemeralDevSecrets.accessSecret);
  const jwtRefreshSecret = data.JWT_REFRESH_SECRET?.trim() || (isProd ? '' : ephemeralDevSecrets.refreshSecret);
  const dataEncryptionKey = data.DATA_ENCRYPTION_KEY?.trim() || (isProd ? '' : ephemeralDevSecrets.encryptionKey);

  if (jwtAccessSecret.length < 32) {
    throw new Error('JWT_ACCESS_SECRET deve possuir ao menos 32 caracteres.');
  }
  if (jwtRefreshSecret.length < 32) {
    throw new Error('JWT_REFRESH_SECRET deve possuir ao menos 32 caracteres.');
  }
  if (!/^[0-9a-fA-F]{64}$/.test(dataEncryptionKey)) {
    throw new Error('DATA_ENCRYPTION_KEY deve possuir exatamente 64 caracteres hexadecimais (32 bytes).');
  }
  if (data.DB_TYPE === 'postgres' && !data.DATABASE_URL?.trim()) {
    throw new Error('DATABASE_URL é obrigatória quando DB_TYPE=postgres.');
  }

  return {
    ...data,
    JWT_ACCESS_SECRET: jwtAccessSecret,
    JWT_REFRESH_SECRET: jwtRefreshSecret,
    DATA_ENCRYPTION_KEY: dataEncryptionKey,
    SWAGGER_ENABLED: data.SWAGGER_ENABLED === 'true' || !isProd,
  };
}

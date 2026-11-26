import * as argon2 from 'argon2';

/**
 * Gera hash Argon2id seguro para senhas de usuários.
 */
export async function hashPassword(plainPassword: string): Promise<string> {
  return argon2.hash(plainPassword, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 1,
  });
}

/**
 * Verifica uma senha em texto plano contra um hash Argon2id armazenado.
 */
export async function verifyPassword(hash: string, plainPassword: string): Promise<boolean> {
  if (!hash || !plainPassword) {
    return false;
  }
  return argon2.verify(hash, plainPassword);
}

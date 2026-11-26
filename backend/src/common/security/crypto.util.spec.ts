import { randomBytes } from 'node:crypto';
import { decryptSensitiveValue, encryptSensitiveValue, sha256Hex } from './crypto.util';
import { hashPassword, verifyPassword } from './password.util';

describe('Utilitários de Segurança e Criptografia', () => {
  it('gera e verifica hash de senha com Argon2id', async () => {
    const samplePass = 'SenhaTesteSegura!2026';
    const hash = await hashPassword(samplePass);

    expect(hash).toMatch(/^\$argon2id\$/);
    await expect(verifyPassword(hash, samplePass)).resolves.toBe(true);
    await expect(verifyPassword(hash, 'SenhaIncorreta!2026')).resolves.toBe(false);
  });

  it('criptografa e descriptografa dados sensíveis com AES-256-GCM', () => {
    const keyHex = randomBytes(32).toString('hex');
    const sensitive = '123.456.789-00';
    const encrypted = encryptSensitiveValue(sensitive, keyHex);

    expect(encrypted).not.toContain(sensitive);
    expect(decryptSensitiveValue(encrypted, keyHex)).toBe(sensitive);
  });

  it('gera hash SHA-256 determinístico para refresh tokens', () => {
    const digest = sha256Hex('token-sintetico-teste');
    expect(digest).toHaveLength(64);
  });
});

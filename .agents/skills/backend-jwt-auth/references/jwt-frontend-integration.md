# Integração JWT (NestJS <-> Frontend React)

## 1. Extração Combinada (Cookie `HttpOnly` + Bearer) na `JwtStrategy`

```typescript
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';

export interface JwtAccessPayload {
  sub: string;
  role: string;
  jti: string;
  iat?: number;
  exp?: number;
}

function extractJwtFromCookieOrHeader(req: Request): string | null {
  if (req?.cookies?.access_token) {
    return req.cookies.access_token;
  }
  return ExtractJwt.fromAuthHeaderAsBearerToken()(req);
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: extractJwtFromCookieOrHeader,
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
      algorithms: ['HS256'],
    });
  }

  async validate(payload: JwtAccessPayload): Promise<JwtAccessPayload> {
    if (!payload?.sub || !payload?.jti) {
      throw new UnauthorizedException('Token inválido.');
    }
    return payload;
  }
}
```

## 2. Emissão Segura de Cookies no `AuthController`

```typescript
import { CookieOptions, Response } from 'express';

function buildCookieOptions(isProd: boolean, maxAgeMs: number, path = '/'): CookieOptions {
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path,
    maxAge: maxAgeMs,
  };
}

// No login e no refresh:
const isProd = process.env.NODE_ENV === 'production';
res.cookie('access_token', accessToken, buildCookieOptions(isProd, 15 * 60 * 1000, '/'));
res.cookie('refresh_token', refreshToken, buildCookieOptions(isProd, 7 * 24 * 60 * 60 * 1000, '/api/auth'));
res.setHeader('Cache-Control', 'no-store');

// No logout (revogando refresh_token em tbl_005_sessoes_refresh):
res.clearCookie('access_token', { path: '/' });
res.clearCookie('refresh_token', { path: '/api/auth' });
```

## 3. Fluxo de Rotação de Refresh Token (`tbl_005_sessoes_refresh`)

1. No `POST /api/auth/login`, gere `accessToken` (`15m`) + `refreshToken` (`7d`) com `jti` único (`randomUUID()`).
2. Calcule `SHA-256` (ou Argon2) do `refreshToken` e salve em `tbl_005_sessoes_refresh` com `usuario_id`, `jti`, `expira_em` e `revogado_em = NULL`.
3. No `POST /api/auth/refresh`:
   - Verifique assinatura e expiração com `JWT_REFRESH_SECRET`.
   - Consulte a sessão na `tbl_005_sessoes_refresh` pelo `jti`.
   - Se a sessão estiver revogada (possível roubo/reuso), revogue **todas** as sessões do usuário e retorne `401 Unauthorized`.
   - Caso válida, marque a sessão atual como revogada (`revogado_em = NOW()`) e emita novo par `access_token` + `refresh_token`.

## 4. Contrato com o Frontend (`frontend/src/services/api.js`)

O frontend já envia `credentials: 'include'` nas requisições `fetch`. Portanto:
- Não retorne o `refresh_token` no corpo JSON para ser salvo em `localStorage`.
- Retorne no corpo apenas dados públicos seguros do usuário (`id`, `nome`, `email`, `perfil`).
- Quando receber `401 Unauthorized` em rotas protegidas, o frontend pode acionar `POST /api/auth/refresh` (com `credentials: 'include'`) antes de redirecionar para login.

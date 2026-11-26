import { randomUUID } from 'node:crypto';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { safeEqualHex, sha256Hex } from '../../common/security/crypto.util';
import { verifyPassword } from '../../common/security/password.util';
import { UsuarioEntity } from '../users/entities/usuario.entity';
import { AuditoriaEventoEntity } from './entities/auditoria-evento.entity';
import { SessaoRefreshEntity } from './entities/sessao-refresh.entity';

export interface AuthTokenPair {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    name: string;
    email: string;
    department: string;
    role: string;
    status: string;
    mfaEnabled: boolean;
  };
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UsuarioEntity)
    private readonly usersRepo: Repository<UsuarioEntity>,
    @InjectRepository(SessaoRefreshEntity)
    private readonly sessionsRepo: Repository<SessaoRefreshEntity>,
    @InjectRepository(AuditoriaEventoEntity)
    private readonly auditRepo: Repository<AuditoriaEventoEntity>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async login(
    email: string,
    password: string,
    ipOrigem?: string,
    userAgent?: string,
  ): Promise<AuthTokenPair> {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.usersRepo
      .createQueryBuilder('u')
      .addSelect('u.senhaHash')
      .where('u.email = :email', { email: normalizedEmail })
      .getOne();

    if (!user || !(await verifyPassword(user.senhaHash, password))) {
      await this.recordAudit(user?.id ?? null, 'AUTH_LOGIN', 'auth', 'falha', 'Credenciais inválidas');
      throw new UnauthorizedException('Credenciais inválidas.');
    }

    if (user.status === 'Suspenso') {
      await this.recordAudit(user.id, 'AUTH_LOGIN', 'auth', 'negado', 'Conta suspensa');
      throw new UnauthorizedException('Conta suspensa. Procure um administrador.');
    }

    const tokens = await this.issueSessionTokens(user, ipOrigem, userAgent);
    await this.recordAudit(user.id, 'AUTH_LOGIN', 'auth', 'sucesso', 'Sessão JWT iniciada');
    return tokens;
  }

  async refresh(
    refreshToken: string | undefined,
    ipOrigem?: string,
    userAgent?: string,
  ): Promise<AuthTokenPair> {
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token ausente.');
    }

    let decoded: { sub: string; jti: string; role: string };
    try {
      decoded = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
        algorithms: ['HS256'],
      });
    } catch {
      throw new UnauthorizedException('Refresh token inválido ou expirado.');
    }

    const session = await this.sessionsRepo.findOne({ where: { jti: decoded.jti } });
    if (!session) {
      throw new UnauthorizedException('Sessão de refresh não encontrada.');
    }

    if (session.revogadoEm) {
      // Detecção de reuso: revoga todas as sessões ativas do usuário
      await this.sessionsRepo.update(
        { usuarioId: session.usuarioId, revogadoEm: IsNull() },
        { revogadoEm: new Date() },
      );
      await this.recordAudit(
        session.usuarioId,
        'AUTH_REFRESH_REUSE',
        'auth',
        'negado',
        'Possível reutilização de refresh token detectada',
      );
      throw new UnauthorizedException('Sessão revogada por segurança. Faça login novamente.');
    }

    if (session.expiraEm.getTime() < Date.now() || !safeEqualHex(session.tokenHash, sha256Hex(refreshToken))) {
      throw new UnauthorizedException('Refresh token expirado ou adulterado.');
    }

    const user = await this.usersRepo.findOne({ where: { id: session.usuarioId } });
    if (!user || user.status === 'Suspenso') {
      throw new UnauthorizedException('Usuário inativo ou suspenso.');
    }

    session.revogadoEm = new Date();
    await this.sessionsRepo.save(session);

    const nextTokens = await this.issueSessionTokens(user, ipOrigem, userAgent);
    await this.recordAudit(user.id, 'AUTH_REFRESH', 'auth', 'sucesso', 'Refresh token rotacionado');
    return nextTokens;
  }

  async logout(refreshToken: string | undefined, userId?: string): Promise<void> {
    if (refreshToken) {
      const tokenHash = sha256Hex(refreshToken);
      await this.sessionsRepo.update({ tokenHash, revogadoEm: IsNull() }, { revogadoEm: new Date() });
    }
    if (userId) {
      await this.recordAudit(userId, 'AUTH_LOGOUT', 'auth', 'sucesso', 'Sessão encerrada');
    }
  }

  async getMe(userId: string) {
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('Usuário autenticado não encontrado.');
    }
    return {
      id: user.id,
      name: user.nome,
      email: user.email,
      department: user.departamento,
      role: user.perfil,
      status: user.status,
      mfaEnabled: user.mfaHabilitado,
    };
  }

  async recordAudit(
    usuarioId: string | null,
    acao: string,
    recurso: string,
    resultado: 'sucesso' | 'falha' | 'negado',
    detalhes?: string,
  ): Promise<void> {
    const entry = this.auditRepo.create({ usuarioId, acao, recurso, resultado, detalhes });
    await this.auditRepo.save(entry);
  }

  private async issueSessionTokens(
    user: UsuarioEntity,
    ipOrigem?: string,
    userAgent?: string,
  ): Promise<AuthTokenPair> {
    const accessJti = randomUUID();
    const refreshJti = randomUUID();

    const accessToken = await this.jwtService.signAsync(
      { sub: user.id, role: user.perfil, jti: accessJti, email: user.email },
      {
        secret: this.configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
        expiresIn: this.configService.get<string>('JWT_ACCESS_EXPIRES_IN') ?? '15m',
        algorithm: 'HS256',
      },
    );

    const refreshToken = await this.jwtService.signAsync(
      { sub: user.id, role: user.perfil, jti: refreshJti },
      {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') ?? '7d',
        algorithm: 'HS256',
      },
    );

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const session = this.sessionsRepo.create({
      usuarioId: user.id,
      jti: refreshJti,
      tokenHash: sha256Hex(refreshToken),
      ipOrigem: ipOrigem?.slice(0, 64) ?? null,
      userAgent: userAgent?.slice(0, 255) ?? null,
      expiraEm: expiresAt,
    });
    await this.sessionsRepo.save(session);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.nome,
        email: user.email,
        department: user.departamento,
        role: user.perfil,
        status: user.status,
        mfaEnabled: user.mfaHabilitado,
      },
    };
  }
}

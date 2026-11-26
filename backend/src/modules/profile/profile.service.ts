import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UpdatePreferencesDto } from './dto/update-preferences.dto';
import { PreferenciaPerfilEntity } from './entities/preferencia-perfil.entity';

@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(PreferenciaPerfilEntity)
    private readonly prefsRepo: Repository<PreferenciaPerfilEntity>,
  ) {}

  async getPreferences(userId: string) {
    const existing = await this.prefsRepo.findOne({ where: { usuarioId: userId } });
    if (!existing) {
      return {
        displayName: '',
        timezone: 'America/Sao_Paulo',
        notifyLoginAlerts: true,
        notifyRoleChanges: true,
        notifyPendingUsers: true,
        weeklyAuditDigest: false,
        twoFactorEnabled: true,
        activeRolePreview: 'admin',
      };
    }
    return this.toResponse(existing);
  }

  async upsertPreferences(userId: string, dto: UpdatePreferencesDto) {
    let pref = await this.prefsRepo.findOne({ where: { usuarioId: userId } });
    if (!pref) {
      pref = this.prefsRepo.create({
        usuarioId: userId,
        nomeExibicao: dto.displayName.trim(),
        fusoHorario: dto.timezone,
        notificarLogin: dto.notifyLoginAlerts ?? true,
        notificarAlteracaoPerfil: dto.notifyRoleChanges ?? true,
        notificarPendentes: dto.notifyPendingUsers ?? true,
        resumoAuditoriaSemanal: dto.weeklyAuditDigest ?? false,
        mfaExigido: dto.twoFactorEnabled ?? true,
        perfilVisualizado: dto.activeRolePreview ?? 'admin',
      });
    } else {
      pref.nomeExibicao = dto.displayName.trim();
      pref.fusoHorario = dto.timezone;
      pref.notificarLogin = dto.notifyLoginAlerts ?? pref.notificarLogin;
      pref.notificarAlteracaoPerfil = dto.notifyRoleChanges ?? pref.notificarAlteracaoPerfil;
      pref.notificarPendentes = dto.notifyPendingUsers ?? pref.notificarPendentes;
      pref.resumoAuditoriaSemanal = dto.weeklyAuditDigest ?? pref.resumoAuditoriaSemanal;
      pref.mfaExigido = dto.twoFactorEnabled ?? pref.mfaExigido;
      pref.perfilVisualizado = dto.activeRolePreview ?? pref.perfilVisualizado;
    }

    const saved = await this.prefsRepo.save(pref);
    return this.toResponse(saved);
  }

  private toResponse(pref: PreferenciaPerfilEntity) {
    return {
      displayName: pref.nomeExibicao,
      timezone: pref.fusoHorario,
      notifyLoginAlerts: Boolean(pref.notificarLogin),
      notifyRoleChanges: Boolean(pref.notificarAlteracaoPerfil),
      notifyPendingUsers: Boolean(pref.notificarPendentes),
      weeklyAuditDigest: Boolean(pref.resumoAuditoriaSemanal),
      twoFactorEnabled: Boolean(pref.mfaExigido),
      activeRolePreview: pref.perfilVisualizado,
      savedAt: pref.atualizadoEm ? new Date(pref.atualizadoEm).toISOString() : new Date().toISOString(),
    };
  }
}

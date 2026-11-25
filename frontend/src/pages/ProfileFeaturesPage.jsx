import { useState } from 'react';
import M from 'materialize-css';
import { ROLE_PROFILES } from '../data/mockData';
import { MaterializeCollapsible } from '../components/materialize/MaterializeCollapsible';
import { AccessibleField } from '../components/AccessibleField';
import { updateProfilePreferences } from '../services/api';

export function ProfileFeaturesPage({ onAnnounce }) {
  const [selectedRoleId, setSelectedRoleId] = useState(ROLE_PROFILES[0].id);
  const [preferences, setPreferences] = useState({
    displayName: 'Marina Costa',
    timezone: 'America/Sao_Paulo',
    notifyAssigned: true,
    notifyMentions: true,
    notifyDeadlines: true,
    dailyDigest: false,
    twoFactorEnabled: true,
  });
  const [savedFeedback, setSavedFeedback] = useState('');

  const selectedRole =
    ROLE_PROFILES.find((role) => role.id === selectedRoleId) || ROLE_PROFILES[0];

  const handleSavePreferences = async (event) => {
    event.preventDefault();
    await updateProfilePreferences({
      ...preferences,
      activeRolePreview: selectedRole.id,
    });
    const message = 'Preferências do perfil atualizadas com sucesso.';
    setSavedFeedback(message);
    onAnnounce?.(message);
    M.toast({ html: message, classes: 'bg-[#43054E] text-white' });
  };

  return (
    <div className="space-y-8">
      <section className="border-b border-[#E5DCE8] pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#43054E] m-0">
          Funcionalidades do Perfil no Gerenciador de Tarefas
        </h1>
        <p className="mt-1.5 mb-0 text-sm sm:text-base text-[#1F1624]">
          Explore as permissões, recursos de colaboração, notificações e controles de segurança disponíveis para cada perfil da equipe.
        </p>
      </section>

      <section aria-labelledby="role-selector-heading" className="space-y-4">
        <h2 id="role-selector-heading" className="text-xl font-bold text-[#43054E] m-0">
          1. Selecione um Perfil para Inspecionar Recursos
        </h2>

        <div
          role="tablist"
          aria-label="Perfis de usuário na equipe"
          className="flex flex-wrap gap-2"
        >
          {ROLE_PROFILES.map((role) => {
            const isSelected = role.id === selectedRole.id;
            return (
              <button
                key={role.id}
                type="button"
                role="tab"
                id={`tab-${role.id}`}
                aria-selected={isSelected}
                aria-controls={`panel-${role.id}`}
                data-cy={`role-tab-${role.id}`}
                onClick={() => setSelectedRoleId(role.id)}
                className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold border cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-[#43054E] text-white border-[#43054E]'
                    : 'bg-white text-[#43054E] border-[#E5DCE8] hover:bg-[#F8F5F9]'
                }`}
              >
                {role.name}
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id={`panel-${selectedRole.id}`}
          aria-labelledby={`tab-${selectedRole.id}`}
          data-cy="role-details-panel"
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          <article className="card p-5 sm:p-6 m-0 bg-white space-y-4">
            <div>
              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-[#43054E] text-white">
                Perfil selecionado
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-[#43054E] mt-2 mb-1">
                {selectedRole.name}
              </h3>
              <p className="text-sm sm:text-base text-[#1F1624] m-0">
                {selectedRole.summary}
              </p>
            </div>

            <div>
              <h4 className="text-base font-bold text-[#43054E] mb-3">
                Matriz de Permissões e Ações
              </h4>
              <ul className="space-y-2.5 m-0 p-0 list-none">
                {selectedRole.capabilities.map((cap) => (
                  <li
                    key={cap.label}
                    className="flex items-start justify-between gap-3 p-3 rounded-lg border border-[#E5DCE8] bg-white text-sm"
                  >
                    <span className="text-[#1F1624] font-medium">{cap.label}</span>
                    <span
                      className={`shrink-0 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        cap.allowed
                          ? 'bg-[#43054E] text-white'
                          : 'bg-[#F8F5F9] text-[#43054E] border border-[#E5DCE8]'
                      }`}
                    >
                      {cap.allowed ? 'Permitido' : 'Restrito'}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </article>

          <article className="card p-5 sm:p-6 m-0 bg-white space-y-4">
            <h3 className="text-lg sm:text-xl font-bold text-[#43054E] m-0">
              2. Módulos e Recursos do Perfil
            </h3>
            <p className="text-sm text-[#1F1624] m-0">
              Expanda cada categoria para ver como este perfil interage no gerenciador de tarefas:
            </p>
            <MaterializeCollapsible
              idPrefix={`role-${selectedRole.id}`}
              items={selectedRole.featureCategories}
            />
          </article>
        </div>
      </section>

      <section aria-labelledby="preferences-heading" className="card p-5 sm:p-6 bg-white">
        <h2 id="preferences-heading" className="text-xl font-bold text-[#43054E] mt-0 mb-1">
          3. Preferências Pessoais, Notificações e Segurança da Conta
        </h2>
        <p className="text-sm text-[#1F1624] mb-5">
          Ajuste como você recebe alertas da equipe e mantenha a proteção da sua sessão no servidor (sem armazenamento de tokens no navegador).
        </p>

        {savedFeedback ? (
          <div
            role="status"
            data-cy="profile-preferences-saved"
            className="mb-5 p-3 rounded-lg bg-[#F8F5F9] border border-[#43054E] text-sm font-semibold text-[#43054E]"
          >
            {savedFeedback}
          </div>
        ) : null}

        <form onSubmit={handleSavePreferences} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AccessibleField
              id="profile-display-name"
              label="Nome de exibição na equipe"
              required
              value={preferences.displayName}
              onChange={(e) =>
                setPreferences((prev) => ({ ...prev, displayName: e.target.value }))
              }
            />

            <AccessibleField
              id="profile-timezone"
              as="select"
              label="Fuso horário para prazos"
              value={preferences.timezone}
              onChange={(e) =>
                setPreferences((prev) => ({ ...prev, timezone: e.target.value }))
              }
            >
              <option value="America/Sao_Paulo">Brasília (UTC-03:00)</option>
              <option value="America/Manaus">Manaus (UTC-04:00)</option>
              <option value="UTC">UTC</option>
            </AccessibleField>
          </div>

          <fieldset className="border border-[#E5DCE8] rounded-lg p-4 space-y-2">
            <legend className="px-2 text-sm font-bold text-[#43054E]">
              Alertas e Segurança da Sessão
            </legend>

            {[
              {
                key: 'notifyAssigned',
                label: 'Notificar quando uma nova tarefa for atribuída a mim',
              },
              {
                key: 'notifyMentions',
                label: 'Notificar quando eu for mencionado em comentários (@membro)',
              },
              {
                key: 'notifyDeadlines',
                label: 'Enviar lembrete 24h antes do prazo de entrega',
              },
              {
                key: 'dailyDigest',
                label: 'Receber resumo diário das entregas da equipe',
              },
              {
                key: 'twoFactorEnabled',
                label: 'Exigir verificação em duas etapas gerenciada pelo backend',
              },
            ].map((item) => (
              <label
                key={item.key}
                htmlFor={`pref-${item.key}`}
                className="flex items-center gap-3 min-h-[44px] cursor-pointer text-sm text-[#1F1624]"
              >
                <input
                  id={`pref-${item.key}`}
                  type="checkbox"
                  checked={preferences[item.key]}
                  onChange={(e) =>
                    setPreferences((prev) => ({
                      ...prev,
                      [item.key]: e.target.checked,
                    }))
                  }
                  className="h-5 w-5 accent-[#43054E]"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </fieldset>

          <div className="flex justify-end">
            <button
              type="submit"
              data-cy="save-profile-preferences"
              className="btn min-h-[44px] px-6 bg-[#43054E] text-white font-semibold rounded-lg cursor-pointer"
            >
              Salvar Preferências do Perfil
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

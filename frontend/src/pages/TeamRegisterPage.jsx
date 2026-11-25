import { useState } from 'react';
import { Link } from 'react-router-dom';
import M from 'materialize-css';
import { AccessibleField } from '../components/AccessibleField';
import { createTeam } from '../services/api';

export function TeamRegisterPage({ onAnnounce }) {
  const [form, setForm] = useState({
    teamName: '',
    department: 'Tecnologia e Produto',
    objective: '',
    visibility: 'Privada (somente membros convidados)',
    memberEmails: '',
  });
  const [errors, setErrors] = useState({});
  const [createdTeam, setCreatedTeam] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.teamName.trim()) {
      nextErrors.teamName = 'Informe o nome da equipe.';
    }
    if (!form.objective.trim()) {
      nextErrors.objective = 'Descreva o objetivo principal da equipe.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      onAnnounce?.('Corrija os campos obrigatórios do cadastro de equipe.');
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    const members = form.memberEmails
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const result = await createTeam({
      teamName: form.teamName.trim(),
      department: form.department,
      objective: form.objective.trim(),
      visibility: form.visibility,
      members,
    });

    setIsSubmitting(false);
    setCreatedTeam(result);
    setForm({
      teamName: '',
      department: 'Tecnologia e Produto',
      objective: '',
      visibility: 'Privada (somente membros convidados)',
      memberEmails: '',
    });

    const msg = `Equipe "${result.teamName}" cadastrada com sucesso.`;
    onAnnounce?.(msg);
    M.toast({ html: msg, classes: 'bg-[#43054E] text-white' });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5DCE8] pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#43054E] m-0">
            Cadastro de Equipe
          </h1>
          <p className="mt-1 mb-0 text-sm sm:text-base text-[#1F1624]">
            Configure um novo espaço de trabalho para organizar tarefas e membros.
          </p>
        </div>
        <Link
          to="/cadastro"
          className="min-h-[44px] px-4 inline-flex items-center justify-center rounded-lg border border-[#43054E] text-[#43054E] bg-white hover:bg-[#F8F5F9] text-sm font-semibold"
        >
          Ir para Cadastro de Usuário
        </Link>
      </section>

      {createdTeam ? (
        <div
          role="status"
          data-cy="team-register-success"
          className="card p-4 bg-[#F8F5F9] border-[#43054E] text-[#1F1624]"
        >
          <p className="font-bold text-[#43054E] m-0">
            Equipe "{createdTeam.teamName}" criada!
          </p>
          <p className="text-sm mt-1 mb-0">
            Área: {createdTeam.department} • Visibilidade: {createdTeam.visibility}
          </p>
        </div>
      ) : null}

      <section className="card p-5 sm:p-6 bg-white">
        <form onSubmit={handleSubmit} noValidate data-cy="team-register-form">
          <AccessibleField
            id="team-name"
            label="Nome da equipe"
            required
            value={form.teamName}
            onChange={(e) => setForm((prev) => ({ ...prev, teamName: e.target.value }))}
            error={errors.teamName}
            placeholder="Ex.: Squad Experiência Mobile"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AccessibleField
              id="team-department"
              as="select"
              label="Área / Departamento"
              value={form.department}
              onChange={(e) => setForm((prev) => ({ ...prev, department: e.target.value }))}
            >
              <option value="Tecnologia e Produto">Tecnologia e Produto</option>
              <option value="Design e Experiência">Design e Experiência</option>
              <option value="Operações e Suporte">Operações e Suporte</option>
              <option value="Marketing e Conteúdo">Marketing e Conteúdo</option>
            </AccessibleField>

            <AccessibleField
              id="team-visibility"
              as="select"
              label="Visibilidade do quadro"
              value={form.visibility}
              onChange={(e) => setForm((prev) => ({ ...prev, visibility: e.target.value }))}
            >
              <option value="Privada (somente membros convidados)">
                Privada (somente membros convidados)
              </option>
              <option value="Organização (visível para toda a empresa)">
                Organização (visível para toda a empresa)
              </option>
            </AccessibleField>
          </div>

          <AccessibleField
            id="team-objective"
            as="textarea"
            label="Objetivo da equipe"
            required
            value={form.objective}
            onChange={(e) => setForm((prev) => ({ ...prev, objective: e.target.value }))}
            error={errors.objective}
            placeholder="Descreva as metas e entregas principais do time"
          />

          <AccessibleField
            id="team-members"
            label="Convidar membros por e-mail (separados por vírgula)"
            value={form.memberEmails}
            onChange={(e) => setForm((prev) => ({ ...prev, memberEmails: e.target.value }))}
            placeholder="maria@empresa.com, joao@empresa.com"
          />

          <div className="flex flex-col sm:flex-row gap-3 justify-end">
            <Link
              to="/"
              className="btn-flat min-h-[44px] px-5 inline-flex items-center justify-center rounded-lg border border-[#E5DCE8] text-[#43054E]"
            >
              Voltar ao Quadro
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              data-cy="team-register-submit"
              className="btn min-h-[44px] px-6 bg-[#43054E] text-white font-semibold rounded-lg cursor-pointer"
            >
              {isSubmitting ? 'Salvando equipe...' : 'Cadastrar Equipe'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

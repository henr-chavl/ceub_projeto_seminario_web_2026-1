import { useState } from 'react';
import { Link } from 'react-router-dom';
import M from 'materialize-css';
import { AccessibleField } from '../components/AccessibleField';
import { createAccessGroup } from '../services/api';

export function AccessGroupsPage({ onAnnounce }) {
  const [form, setForm] = useState({
    groupName: '',
    department: 'Segurança e Plataforma',
    description: '',
    accessLevel: 'Padrão (leitura e edição própria)',
    requireMfa: true,
    userEmails: '',
  });
  const [errors, setErrors] = useState({});
  const [createdGroup, setCreatedGroup] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.groupName.trim()) {
      nextErrors.groupName = 'Informe o nome do grupo de acesso.';
    }
    if (!form.description.trim()) {
      nextErrors.description = 'Descreva a finalidade e o escopo de permissões do grupo.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      onAnnounce?.('Corrija os campos obrigatórios do cadastro de grupo de acesso.');
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    const users = form.userEmails
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const result = await createAccessGroup({
      groupName: form.groupName.trim(),
      department: form.department,
      description: form.description.trim(),
      accessLevel: form.accessLevel,
      requireMfa: form.requireMfa,
      users,
    });

    setIsSubmitting(false);
    setCreatedGroup(result);
    setForm({
      groupName: '',
      department: 'Segurança e Plataforma',
      description: '',
      accessLevel: 'Padrão (leitura e edição própria)',
      requireMfa: true,
      userEmails: '',
    });

    const msg = `Grupo de acesso "${result.groupName}" cadastrado com sucesso.`;
    onAnnounce?.(msg);
    M.toast({ html: msg, classes: 'bg-[#43054E] text-white' });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5DCE8] pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#43054E] m-0">
            Cadastro de Grupo de Acesso
          </h1>
          <p className="mt-1 mb-0 text-sm sm:text-base text-[#1F1624]">
            Organize usuários em grupos RBAC, defina políticas de MFA e vincule permissões por departamento.
          </p>
        </div>
        <Link
          to="/cadastro"
          className="min-h-[44px] px-4 inline-flex items-center justify-center rounded-lg border border-[#43054E] text-[#43054E] bg-white hover:bg-[#F8F5F9] text-sm font-semibold"
        >
          Ir para Cadastro de Usuário
        </Link>
      </section>

      {createdGroup ? (
        <div
          role="status"
          data-cy="group-register-success"
          className="card p-4 bg-[#F8F5F9] border-[#43054E] text-[#1F1624]"
        >
          <p className="font-bold text-[#43054E] m-0">
            Grupo "{createdGroup.groupName}" criado!
          </p>
          <p className="text-sm mt-1 mb-0">
            Departamento: {createdGroup.department} • Nível: {createdGroup.accessLevel}
          </p>
        </div>
      ) : null}

      <section className="card p-5 sm:p-6 bg-white">
        <form onSubmit={handleSubmit} noValidate data-cy="group-register-form">
          <AccessibleField
            id="group-name"
            label="Nome do grupo de acesso"
            required
            value={form.groupName}
            onChange={(e) => setForm((prev) => ({ ...prev, groupName: e.target.value }))}
            error={errors.groupName}
            placeholder="Ex.: Auditores de Conformidade"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AccessibleField
              id="group-department"
              as="select"
              label="Departamento"
              value={form.department}
              onChange={(e) => setForm((prev) => ({ ...prev, department: e.target.value }))}
            >
              <option value="Segurança e Plataforma">Segurança e Plataforma</option>
              <option value="Operações de TI">Operações de TI</option>
              <option value="Atendimento e Suporte">Atendimento e Suporte</option>
              <option value="Recursos Humanos">Recursos Humanos</option>
            </AccessibleField>

            <AccessibleField
              id="group-access-level"
              as="select"
              label="Nível de permissão"
              value={form.accessLevel}
              onChange={(e) => setForm((prev) => ({ ...prev, accessLevel: e.target.value }))}
            >
              <option value="Padrão (leitura e edição própria)">
                Padrão (leitura e edição própria)
              </option>
              <option value="Gestão (aprovação de usuários)">
                Gestão (aprovação de usuários)
              </option>
              <option value="Administrativo (controle total RBAC)">
                Administrativo (controle total RBAC)
              </option>
              <option value="Auditoria (somente leitura)">
                Auditoria (somente leitura)
              </option>
            </AccessibleField>
          </div>

          <AccessibleField
            id="group-description"
            as="textarea"
            label="Descrição e escopo de permissões"
            required
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            error={errors.description}
            placeholder="Descreva quais módulos e ações este grupo pode acessar"
          />

          <AccessibleField
            id="group-users"
            label="Vincular usuários por e-mail (separados por vírgula)"
            value={form.userEmails}
            onChange={(e) => setForm((prev) => ({ ...prev, userEmails: e.target.value }))}
            placeholder="maria@userflow.test, joao@userflow.test"
          />

          <div className="mb-6">
            <label
              htmlFor="group-require-mfa"
              className="flex items-center gap-3 min-h-[44px] cursor-pointer text-sm text-[#1F1624]"
            >
              <input
                id="group-require-mfa"
                type="checkbox"
                checked={form.requireMfa}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, requireMfa: e.target.checked }))
                }
                className="h-5 w-5 accent-[#43054E]"
              />
              <span>Exigir verificação em duas etapas (MFA) para todos os integrantes</span>
            </label>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-end">
            <Link
              to="/"
              className="btn-flat min-h-[44px] px-5 inline-flex items-center justify-center rounded-lg border border-[#E5DCE8] text-[#43054E]"
            >
              Voltar ao Diretório
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              data-cy="group-register-submit"
              className="btn min-h-[44px] px-6 bg-[#43054E] text-white font-semibold rounded-lg cursor-pointer"
            >
              {isSubmitting ? 'Salvando grupo...' : 'Cadastrar Grupo'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

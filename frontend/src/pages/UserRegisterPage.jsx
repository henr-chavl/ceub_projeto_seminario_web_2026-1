import { useState } from 'react';
import { Link } from 'react-router-dom';
import M from 'materialize-css';
import { AccessibleField } from '../components/AccessibleField';
import { registerUser } from '../services/api';

export function UserRegisterPage({ onAnnounce }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'Membro Colaborador',
    password: '',
    confirmPassword: '',
    acceptedTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [submittedUser, setSubmittedUser] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Informe seu nome completo.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Informe um e-mail válido.';
    }
    if (form.password.length < 8) {
      nextErrors.password = 'A senha deve conter pelo menos 8 caracteres.';
    }
    if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'A confirmação de senha não confere.';
    }
    if (!form.acceptedTerms) {
      nextErrors.acceptedTerms = 'É necessário aceitar os termos de uso da equipe.';
    }
    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      onAnnounce?.('Foram encontrados erros no formulário de cadastro de usuário.');
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    const result = await registerUser({
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role,
      password: form.password,
    });

    setIsSubmitting(false);
    setSubmittedUser(result);
    setForm({
      name: '',
      email: '',
      role: 'Membro Colaborador',
      password: '',
      confirmPassword: '',
      acceptedTerms: false,
    });

    const msg = `Cadastro de ${result.name} realizado com sucesso.`;
    onAnnounce?.(msg);
    M.toast({ html: msg, classes: 'bg-[#43054E] text-white' });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5DCE8] pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#43054E] m-0">
            Cadastro de Usuário
          </h1>
          <p className="mt-1 mb-0 text-sm sm:text-base text-[#1F1624]">
            Crie sua conta para colaborar em tarefas, prazos e projetos da sua equipe.
          </p>
        </div>
        <Link
          to="/cadastro-equipe"
          className="min-h-[44px] px-4 inline-flex items-center justify-center rounded-lg border border-[#43054E] text-[#43054E] bg-white hover:bg-[#F8F5F9] text-sm font-semibold"
        >
          Ir para Cadastro de Equipe
        </Link>
      </section>

      {submittedUser ? (
        <div
          role="status"
          data-cy="user-register-success"
          className="card p-4 bg-[#F8F5F9] border-[#43054E] text-[#1F1624]"
        >
          <p className="font-bold text-[#43054E] m-0">
            Conta criada para {submittedUser.name}
          </p>
          <p className="text-sm mt-1 mb-0">
            Perfil inicial: {submittedUser.role}. Agora você já pode criar ou ingressar em uma equipe.
          </p>
        </div>
      ) : null}

      <section className="card p-5 sm:p-6 bg-white">
        <form onSubmit={handleSubmit} noValidate data-cy="user-register-form">
          <AccessibleField
            id="user-name"
            label="Nome completo"
            required
            autoComplete="name"
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            error={errors.name}
            placeholder="Ex.: Ana Beatriz Oliveira"
          />

          <AccessibleField
            id="user-email"
            type="email"
            label="E-mail corporativo"
            required
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
            error={errors.email}
            placeholder="nome@empresa.com"
          />

          <AccessibleField
            id="user-role"
            as="select"
            label="Perfil desejado na equipe"
            value={form.role}
            onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}
          >
            <option value="Líder / Administrador de Equipe">Líder / Administrador de Equipe</option>
            <option value="Gerente de Projeto">Gerente de Projeto</option>
            <option value="Membro Colaborador">Membro Colaborador</option>
            <option value="Observador / Convidado">Observador / Convidado</option>
          </AccessibleField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AccessibleField
              id="user-password"
              type="password"
              label="Senha (mínimo 8 caracteres)"
              required
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
              error={errors.password}
            />

            <AccessibleField
              id="user-confirm-password"
              type="password"
              label="Confirmar senha"
              required
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={(e) => setForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
              error={errors.confirmPassword}
            />
          </div>

          <div className="mb-6">
            <label
              htmlFor="user-terms"
              className="flex items-start gap-3 min-h-[44px] py-2 cursor-pointer text-sm text-[#1F1624]"
            >
              <input
                id="user-terms"
                type="checkbox"
                checked={form.acceptedTerms}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, acceptedTerms: e.target.checked }))
                }
                aria-invalid={errors.acceptedTerms ? 'true' : 'false'}
                aria-describedby={errors.acceptedTerms ? 'user-terms-error' : undefined}
                className="mt-1 h-5 w-5 accent-[#43054E]"
              />
              <span>
                Concordo com as políticas de uso e privacidade do EquipeFlow (autenticação protegida por sessão no servidor).
              </span>
            </label>
            {errors.acceptedTerms ? (
              <p id="user-terms-error" role="alert" className="mt-1 text-sm font-medium text-[#9B1C1C]">
                {errors.acceptedTerms}
              </p>
            ) : null}
          </div>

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
              data-cy="user-register-submit"
              className="btn min-h-[44px] px-6 bg-[#43054E] text-white font-semibold rounded-lg cursor-pointer"
            >
              {isSubmitting ? 'Cadastrando...' : 'Criar Conta'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

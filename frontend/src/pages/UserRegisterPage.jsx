import { useState } from 'react';
import { Link } from 'react-router-dom';
import M from 'materialize-css';
import { AccessibleField } from '../components/AccessibleField';
import { registerUser } from '../services/api';

export function UserRegisterPage({ onAnnounce }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    department: 'Segurança e Plataforma',
    role: 'Usuário Padrão',
    password: '',
    confirmPassword: '',
    acceptedTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [submittedUser, setSubmittedUser] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Informe o nome completo do usuário.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Informe um e-mail válido.';
    }
    if (form.password.length < 10) {
      nextErrors.password = 'A senha deve conter pelo menos 10 caracteres.';
    }
    if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'A confirmação de senha não confere.';
    }
    if (!form.acceptedTerms) {
      nextErrors.acceptedTerms = 'É necessário aceitar a política de privacidade e acesso.';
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
      department: form.department,
      role: form.role,
      password: form.password,
    });

    setIsSubmitting(false);
    setSubmittedUser(result);
    setForm({
      name: '',
      email: '',
      department: 'Segurança e Plataforma',
      role: 'Usuário Padrão',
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
            Provisione uma nova conta com perfil de acesso, departamento e política segura de senha.
          </p>
        </div>
        <Link
          to="/grupos-acesso"
          className="min-h-[44px] px-4 inline-flex items-center justify-center rounded-lg border border-[#43054E] text-[#43054E] bg-white hover:bg-[#F8F5F9] text-sm font-semibold"
        >
          Ir para Grupos de Acesso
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
            Perfil atribuído: {submittedUser.role} • Departamento: {submittedUser.department}.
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AccessibleField
              id="user-department"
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
              id="user-role"
              as="select"
              label="Perfil de acesso"
              value={form.role}
              onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}
            >
              <option value="Administrador Geral">Administrador Geral</option>
              <option value="Gestor de Acessos">Gestor de Acessos</option>
              <option value="Usuário Padrão">Usuário Padrão</option>
              <option value="Auditor / Somente Leitura">Auditor / Somente Leitura</option>
            </AccessibleField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AccessibleField
              id="user-password"
              type="password"
              label="Senha (mínimo 10 caracteres)"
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
                Concordo com as políticas de uso, privacidade (LGPD) e autenticação por cookie HttpOnly gerenciada pelo backend.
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
              Voltar ao Diretório
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              data-cy="user-register-submit"
              className="btn min-h-[44px] px-6 bg-[#43054E] text-white font-semibold rounded-lg cursor-pointer"
            >
              {isSubmitting ? 'Cadastrando...' : 'Criar Usuário'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

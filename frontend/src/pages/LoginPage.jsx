import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import M from 'materialize-css';
import { AccessibleField } from '../components/AccessibleField';
import { loginUser } from '../services/api';

export function LoginPage({ onAnnounce, onAuthenticated }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Informe um e-mail válido.';
    }
    if (form.password.length < 10) {
      nextErrors.password = 'Informe a senha (mínimo 10 caracteres).';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      onAnnounce?.('Corrija os campos obrigatórios antes de entrar.');
      return;
    }

    setIsSubmitting(true);
    setErrors({});
    setSubmitError('');

    try {
      const response = await loginUser({
        email: form.email.trim(),
        password: form.password,
      });
      onAuthenticated?.(response.user);
      const msg = `Sessão iniciada para ${response.user.name}.`;
      onAnnounce?.(msg);
      M.toast({ html: msg, classes: 'bg-[#43054E] text-white' });
      navigate('/');
    } catch (err) {
      const errorMessage = err?.message || 'Não foi possível autenticar no servidor.';
      setSubmitError(errorMessage);
      onAnnounce?.(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-6">
      <section className="border-b border-[#E5DCE8] pb-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#43054E] m-0">
          Entrar na Conta
        </h1>
        <p className="mt-1 mb-0 text-sm sm:text-base text-[#1F1624]">
          Autenticação segura por JWT em cookie HttpOnly gerenciada pelo backend NestJS.
        </p>
      </section>

      {submitError ? (
        <div
          role="alert"
          data-cy="login-error-alert"
          className="card p-4 bg-[#F8F5F9] border-[#9B1C1C] text-[#9B1C1C] text-sm font-semibold"
        >
          {submitError}
        </div>
      ) : null}

      <section className="card p-5 sm:p-6 bg-white">
        <form onSubmit={handleSubmit} noValidate data-cy="login-form">
          <AccessibleField
            id="login-email"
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
            id="login-password"
            type="password"
            label="Senha"
            required
            autoComplete="current-password"
            value={form.password}
            onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
            error={errors.password}
          />

          <div className="flex flex-col sm:flex-row gap-3 justify-between items-center pt-2">
            <Link
              to="/cadastro"
              className="text-sm font-semibold text-[#43054E] underline min-h-[44px] inline-flex items-center"
            >
              Ainda não tem conta? Cadastre-se
            </Link>

            <button
              type="submit"
              disabled={isSubmitting}
              data-cy="login-submit"
              className="btn w-full sm:w-auto min-h-[44px] px-6 bg-[#43054E] text-white font-semibold rounded-lg cursor-pointer"
            >
              {isSubmitting ? 'Entrando...' : 'Entrar'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

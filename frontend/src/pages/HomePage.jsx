import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import M from 'materialize-css';
import { INITIAL_USERS } from '../data/mockData';
import { createUser, fetchUsers, updateUserStatus } from '../services/api';
import { MaterializeModal } from '../components/materialize/MaterializeModal';
import { AccessibleField } from '../components/AccessibleField';

const STATUS_OPTIONS = ['Todos', 'Ativo', 'Pendente', 'Suspenso'];

export function HomePage({ onAnnounce }) {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    department: 'Segurança e Plataforma',
    role: 'Usuário Padrão',
    status: 'Ativo',
    mfaEnabled: true,
  });
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    let active = true;
    fetchUsers(INITIAL_USERS).then((loaded) => {
      if (active) setUsers(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  const filteredUsers = users.filter((user) => {
    const matchesStatus = statusFilter === 'Todos' || user.status === statusFilter;
    const query = searchTerm.trim().toLowerCase();
    const matchesQuery =
      !query ||
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query) ||
      user.department.toLowerCase().includes(query) ||
      user.role.toLowerCase().includes(query);
    return matchesStatus && matchesQuery;
  });

  const totalCount = users.length;
  const activeCount = users.filter((u) => u.status === 'Ativo').length;
  const pendingCount = users.filter((u) => u.status === 'Pendente').length;

  const notify = (message) => {
    onAnnounce?.(message);
    M.toast({ html: message, classes: 'bg-[#43054E] text-white' });
  };

  const handleStatusChange = async (userId, nextStatus) => {
    setUsers((prev) =>
      prev.map((user) => (user.id === userId ? { ...user, status: nextStatus } : user))
    );
    await updateUserStatus(userId, nextStatus);
    notify(`Status da conta atualizado para "${nextStatus}".`);
  };

  const handleCreateUser = async (event) => {
    event.preventDefault();
    const errors = {};
    if (!newUser.name.trim()) errors.name = 'Informe o nome completo do usuário.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newUser.email.trim())) {
      errors.email = 'Informe um e-mail corporativo válido.';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      onAnnounce?.('Corrija os campos obrigatórios antes de salvar o usuário.');
      return;
    }

    const created = await createUser({
      ...newUser,
      name: newUser.name.trim(),
      email: newUser.email.trim(),
    });

    setUsers((prev) => [created, ...prev]);
    setNewUser({
      name: '',
      email: '',
      department: 'Segurança e Plataforma',
      role: 'Usuário Padrão',
      status: 'Ativo',
      mfaEnabled: true,
    });
    setFormErrors({});
    setIsModalOpen(false);
    notify(`Usuário "${created.name}" adicionado ao diretório.`);
  };

  return (
    <div className="space-y-6">
      <section
        aria-labelledby="home-heading"
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-[#E5DCE8] pb-5"
      >
        <div>
          <h1 id="home-heading" className="text-2xl sm:text-3xl font-bold text-[#43054E] m-0">
            Diretório e Gestão de Usuários
          </h1>
          <p className="mt-1.5 mb-0 text-sm sm:text-base text-[#1F1624]">
            Administre contas, perfis de acesso, status de ativação e segurança dos usuários.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            data-cy="open-new-user-modal"
            onClick={() => setIsModalOpen(true)}
            className="btn min-h-[44px] px-5 inline-flex items-center justify-center bg-[#43054E] text-white font-semibold rounded-lg cursor-pointer"
          >
            + Novo Usuário
          </button>
          <Link
            to="/grupos-acesso"
            className="min-h-[44px] px-4 inline-flex items-center justify-center rounded-lg border border-[#43054E] text-[#43054E] bg-white hover:bg-[#F8F5F9] font-semibold text-sm"
          >
            Grupos de Acesso
          </Link>
        </div>
      </section>

      <section aria-label="Resumo de contas cadastradas" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <article className="card p-4 m-0 bg-white">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#43054E] m-0">
            Total de Usuários
          </p>
          <p className="text-3xl font-bold text-[#1F1624] mt-1 mb-0" data-cy="metric-total">
            {totalCount}
          </p>
        </article>
        <article className="card p-4 m-0 bg-white">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#43054E] m-0">
            Contas Ativas
          </p>
          <p className="text-3xl font-bold text-[#1F1624] mt-1 mb-0" data-cy="metric-active">
            {activeCount}
          </p>
        </article>
        <article className="card p-4 m-0 bg-white">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#43054E] m-0">
            Pendentes de Aprovação
          </p>
          <p className="text-3xl font-bold text-[#1F1624] mt-1 mb-0" data-cy="metric-pending">
            {pendingCount}
          </p>
        </article>
      </section>

      <section
        aria-label="Filtros e busca de usuários"
        className="card p-4 sm:p-5 m-0 bg-white space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar usuários por status">
            {STATUS_OPTIONS.map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatusFilter(status)}
                  data-cy={`filter-${status}`}
                  className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#43054E] text-white border-[#43054E]'
                      : 'bg-white text-[#43054E] border-[#E5DCE8] hover:bg-[#F8F5F9]'
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>

          <div className="w-full md:w-72">
            <label htmlFor="user-search" className="block text-sm font-semibold text-[#43054E] mb-1">
              Buscar por nome, e-mail ou perfil
            </label>
            <input
              id="user-search"
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Ex.: Marina, Gestor, TI..."
              data-cy="user-search-input"
              className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#E5DCE8] bg-white text-[#1F1624]"
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="user-list-heading">
        <h2 id="user-list-heading" className="text-xl font-bold text-[#43054E] mb-4">
          Usuários ({filteredUsers.length})
        </h2>

        {filteredUsers.length === 0 ? (
          <div className="card p-6 text-center bg-white">
            <p className="m-0 text-base text-[#1F1624]">
              Nenhum usuário encontrado para os filtros selecionados.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredUsers.map((user) => (
              <article
                key={user.id}
                data-cy="user-card"
                className="card p-5 m-0 flex flex-col justify-between gap-4 bg-white"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="inline-block px-2.5 py-1 rounded-full text-xs font-bold bg-[#43054E] text-white">
                      {user.status}
                    </span>
                    <span className="text-xs font-semibold text-[#43054E]">
                      {user.mfaEnabled ? 'MFA Ativo' : 'MFA Pendente'}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-[#1F1624] mt-1 mb-1">
                    {user.name}
                  </h3>
                  <p className="text-sm text-[#1F1624] mb-3 break-all">
                    {user.email}
                  </p>
                </div>

                <div className="border-t border-[#E5DCE8] pt-3 space-y-3 text-sm">
                  <div className="flex flex-wrap justify-between gap-2">
                    <span>
                      <strong>Perfil:</strong> {user.role}
                    </span>
                    <span>
                      <strong>Cadastro:</strong> {user.createdAt}
                    </span>
                  </div>
                  <p className="m-0">
                    <strong>Departamento:</strong> {user.department}
                  </p>

                  <div>
                    <label
                      htmlFor={`status-${user.id}`}
                      className="block text-xs font-semibold text-[#43054E] mb-1"
                    >
                      Alterar status da conta
                    </label>
                    <select
                      id={`status-${user.id}`}
                      value={user.status}
                      onChange={(e) => handleStatusChange(user.id, e.target.value)}
                      data-cy={`status-select-${user.id}`}
                      className="browser-default w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#E5DCE8] bg-white text-[#1F1624]"
                    >
                      <option value="Ativo">Ativo</option>
                      <option value="Pendente">Pendente</option>
                      <option value="Suspenso">Suspenso</option>
                    </select>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <MaterializeModal
        id="new-user-modal"
        title="Adicionar Novo Usuário"
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="btn-flat min-h-[44px] px-4 rounded-lg border border-[#E5DCE8] text-[#43054E] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="new-user-form"
              data-cy="submit-new-user"
              className="btn min-h-[44px] px-5 bg-[#43054E] text-white rounded-lg cursor-pointer"
            >
              Salvar Usuário
            </button>
          </>
        }
      >
        <form id="new-user-form" onSubmit={handleCreateUser} noValidate>
          <AccessibleField
            id="modal-user-name"
            label="Nome completo"
            required
            value={newUser.name}
            onChange={(e) => setNewUser((prev) => ({ ...prev, name: e.target.value }))}
            error={formErrors.name}
            placeholder="Ex.: Lucas Ferreira"
          />

          <AccessibleField
            id="modal-user-email"
            type="email"
            label="E-mail corporativo"
            required
            value={newUser.email}
            onChange={(e) => setNewUser((prev) => ({ ...prev, email: e.target.value }))}
            error={formErrors.email}
            placeholder="lucas.ferreira@empresa.com"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AccessibleField
              id="modal-user-department"
              as="select"
              label="Departamento"
              value={newUser.department}
              onChange={(e) => setNewUser((prev) => ({ ...prev, department: e.target.value }))}
            >
              <option value="Segurança e Plataforma">Segurança e Plataforma</option>
              <option value="Operações de TI">Operações de TI</option>
              <option value="Atendimento e Suporte">Atendimento e Suporte</option>
              <option value="Recursos Humanos">Recursos Humanos</option>
            </AccessibleField>

            <AccessibleField
              id="modal-user-role"
              as="select"
              label="Perfil de acesso"
              value={newUser.role}
              onChange={(e) => setNewUser((prev) => ({ ...prev, role: e.target.value }))}
            >
              <option value="Administrador Geral">Administrador Geral</option>
              <option value="Gestor de Acessos">Gestor de Acessos</option>
              <option value="Usuário Padrão">Usuário Padrão</option>
              <option value="Auditor / Somente Leitura">Auditor / Somente Leitura</option>
            </AccessibleField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <AccessibleField
              id="modal-user-status"
              as="select"
              label="Status inicial"
              value={newUser.status}
              onChange={(e) => setNewUser((prev) => ({ ...prev, status: e.target.value }))}
            >
              <option value="Ativo">Ativo</option>
              <option value="Pendente">Pendente</option>
              <option value="Suspenso">Suspenso</option>
            </AccessibleField>

            <label
              htmlFor="modal-user-mfa"
              className="flex items-center gap-3 min-h-[44px] cursor-pointer text-sm text-[#1F1624]"
            >
              <input
                id="modal-user-mfa"
                type="checkbox"
                checked={newUser.mfaEnabled}
                onChange={(e) =>
                  setNewUser((prev) => ({ ...prev, mfaEnabled: e.target.checked }))
                }
                className="h-5 w-5 accent-[#43054E]"
              />
              <span>Exigir MFA no primeiro acesso</span>
            </label>
          </div>
        </form>
      </MaterializeModal>
    </div>
  );
}

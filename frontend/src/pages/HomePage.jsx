import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import M from 'materialize-css';
import { INITIAL_TASKS } from '../data/mockData';
import { createTask, fetchTasks } from '../services/api';
import { MaterializeModal } from '../components/materialize/MaterializeModal';
import { AccessibleField } from '../components/AccessibleField';

const STATUS_OPTIONS = ['Todas', 'A Fazer', 'Em Progresso', 'Concluída'];

export function HomePage({ onAnnounce }) {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [statusFilter, setStatusFilter] = useState('Todas');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    assignee: '',
    team: 'Plataforma Web',
    priority: 'Média',
    dueDate: '',
  });
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    let active = true;
    fetchTasks(INITIAL_TASKS).then((loaded) => {
      if (active) setTasks(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  const filteredTasks = tasks.filter((task) => {
    const matchesStatus = statusFilter === 'Todas' || task.status === statusFilter;
    const query = searchTerm.trim().toLowerCase();
    const matchesQuery =
      !query ||
      task.title.toLowerCase().includes(query) ||
      task.assignee.toLowerCase().includes(query) ||
      task.team.toLowerCase().includes(query);
    return matchesStatus && matchesQuery;
  });

  const totalCount = tasks.length;
  const inProgressCount = tasks.filter((t) => t.status === 'Em Progresso').length;
  const doneCount = tasks.filter((t) => t.status === 'Concluída').length;

  const notify = (message) => {
    onAnnounce?.(message);
    M.toast({ html: message, classes: 'bg-[#43054E] text-white' });
  };

  const handleStatusChange = (taskId, nextStatus) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, status: nextStatus } : task))
    );
    notify(`Status atualizado para "${nextStatus}".`);
  };

  const handleCreateTask = async (event) => {
    event.preventDefault();
    const errors = {};
    if (!newTask.title.trim()) errors.title = 'Informe o título da tarefa.';
    if (!newTask.assignee.trim()) errors.assignee = 'Informe o responsável.';
    if (!newTask.dueDate) errors.dueDate = 'Selecione o prazo de entrega.';

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      onAnnounce?.('Corrija os campos obrigatórios antes de salvar a tarefa.');
      return;
    }

    const created = await createTask({
      ...newTask,
      status: 'A Fazer',
    });

    setTasks((prev) => [created, ...prev]);
    setNewTask({
      title: '',
      description: '',
      assignee: '',
      team: 'Plataforma Web',
      priority: 'Média',
      dueDate: '',
    });
    setFormErrors({});
    setIsModalOpen(false);
    notify(`Tarefa "${created.title}" adicionada à equipe.`);
  };

  return (
    <div className="space-y-6">
      <section
        aria-labelledby="home-heading"
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-[#E5DCE8] pb-5"
      >
        <div>
          <h1 id="home-heading" className="text-2xl sm:text-3xl font-bold text-[#43054E] m-0">
            Quadro de Tarefas da Equipe
          </h1>
          <p className="mt-1.5 mb-0 text-sm sm:text-base text-[#1F1624]">
            Acompanhe entregas, distribua responsabilidades e mantenha prazos sob controle.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            data-cy="open-new-task-modal"
            onClick={() => setIsModalOpen(true)}
            className="btn min-h-[44px] px-5 inline-flex items-center justify-center bg-[#43054E] text-white font-semibold rounded-lg cursor-pointer"
          >
            + Nova Tarefa
          </button>
          <Link
            to="/cadastro-equipe"
            className="min-h-[44px] px-4 inline-flex items-center justify-center rounded-lg border border-[#43054E] text-[#43054E] bg-white hover:bg-[#F8F5F9] font-semibold text-sm"
          >
            Criar Equipe
          </Link>
        </div>
      </section>

      <section aria-label="Resumo de indicadores da equipe" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <article className="card p-4 m-0 bg-white">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#43054E] m-0">
            Total de Tarefas
          </p>
          <p className="text-3xl font-bold text-[#1F1624] mt-1 mb-0" data-cy="metric-total">
            {totalCount}
          </p>
        </article>
        <article className="card p-4 m-0 bg-white">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#43054E] m-0">
            Em Progresso
          </p>
          <p className="text-3xl font-bold text-[#1F1624] mt-1 mb-0" data-cy="metric-progress">
            {inProgressCount}
          </p>
        </article>
        <article className="card p-4 m-0 bg-white">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#43054E] m-0">
            Concluídas
          </p>
          <p className="text-3xl font-bold text-[#1F1624] mt-1 mb-0" data-cy="metric-done">
            {doneCount}
          </p>
        </article>
      </section>

      <section
        aria-label="Filtros e busca de tarefas"
        className="card p-4 sm:p-5 m-0 bg-white space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar tarefas por status">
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
            <label htmlFor="task-search" className="block text-sm font-semibold text-[#43054E] mb-1">
              Buscar tarefa ou responsável
            </label>
            <input
              id="task-search"
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Ex.: API, Marina, Design..."
              data-cy="task-search-input"
              className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#E5DCE8] bg-white text-[#1F1624]"
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="task-list-heading">
        <h2 id="task-list-heading" className="text-xl font-bold text-[#43054E] mb-4">
          Tarefas ({filteredTasks.length})
        </h2>

        {filteredTasks.length === 0 ? (
          <div className="card p-6 text-center bg-white">
            <p className="m-0 text-base text-[#1F1624]">
              Nenhuma tarefa encontrada para os filtros selecionados.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTasks.map((task) => (
              <article
                key={task.id}
                data-cy="task-card"
                className="card p-5 m-0 flex flex-col justify-between gap-4 bg-white"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="inline-block px-2.5 py-1 rounded-full text-xs font-bold bg-[#43054E] text-white">
                      {task.status}
                    </span>
                    <span className="text-xs font-semibold text-[#43054E]">
                      Prioridade: {task.priority}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-[#1F1624] mt-1 mb-2">
                    {task.title}
                  </h3>
                  <p className="text-sm text-[#1F1624] mb-3 leading-relaxed">
                    {task.description || 'Sem descrição adicional.'}
                  </p>
                </div>

                <div className="border-t border-[#E5DCE8] pt-3 space-y-3 text-sm">
                  <div className="flex flex-wrap justify-between gap-2">
                    <span>
                      <strong>Equipe:</strong> {task.team}
                    </span>
                    <span>
                      <strong>Prazo:</strong> {task.dueDate}
                    </span>
                  </div>
                  <p className="m-0">
                    <strong>Responsável:</strong> {task.assignee}
                  </p>

                  <div>
                    <label
                      htmlFor={`status-${task.id}`}
                      className="block text-xs font-semibold text-[#43054E] mb-1"
                    >
                      Alterar status
                    </label>
                    <select
                      id={`status-${task.id}`}
                      value={task.status}
                      onChange={(e) => handleStatusChange(task.id, e.target.value)}
                      data-cy={`status-select-${task.id}`}
                      className="browser-default w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#E5DCE8] bg-white text-[#1F1624]"
                    >
                      <option value="A Fazer">A Fazer</option>
                      <option value="Em Progresso">Em Progresso</option>
                      <option value="Concluída">Concluída</option>
                    </select>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <MaterializeModal
        id="new-task-modal"
        title="Cadastrar Nova Tarefa"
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
              form="new-task-form"
              data-cy="submit-new-task"
              className="btn min-h-[44px] px-5 bg-[#43054E] text-white rounded-lg cursor-pointer"
            >
              Salvar Tarefa
            </button>
          </>
        }
      >
        <form id="new-task-form" onSubmit={handleCreateTask} noValidate>
          <AccessibleField
            id="task-title"
            label="Título da tarefa"
            required
            value={newTask.title}
            onChange={(e) => setNewTask((prev) => ({ ...prev, title: e.target.value }))}
            error={formErrors.title}
            placeholder="Ex.: Configurar pipeline de testes"
          />

          <AccessibleField
            id="task-description"
            as="textarea"
            label="Descrição"
            value={newTask.description}
            onChange={(e) => setNewTask((prev) => ({ ...prev, description: e.target.value }))}
            placeholder="Descreva o critério de conclusão"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AccessibleField
              id="task-assignee"
              label="Responsável"
              required
              value={newTask.assignee}
              onChange={(e) => setNewTask((prev) => ({ ...prev, assignee: e.target.value }))}
              error={formErrors.assignee}
              placeholder="Nome do membro"
            />

            <AccessibleField
              id="task-team"
              as="select"
              label="Equipe"
              value={newTask.team}
              onChange={(e) => setNewTask((prev) => ({ ...prev, team: e.target.value }))}
            >
              <option value="Plataforma Web">Plataforma Web</option>
              <option value="Design & Produto">Design & Produto</option>
              <option value="Qualidade">Qualidade</option>
            </AccessibleField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AccessibleField
              id="task-priority"
              as="select"
              label="Prioridade"
              value={newTask.priority}
              onChange={(e) => setNewTask((prev) => ({ ...prev, priority: e.target.value }))}
            >
              <option value="Alta">Alta</option>
              <option value="Média">Média</option>
              <option value="Baixa">Baixa</option>
            </AccessibleField>

            <AccessibleField
              id="task-due-date"
              type="date"
              label="Prazo"
              required
              value={newTask.dueDate}
              onChange={(e) => setNewTask((prev) => ({ ...prev, dueDate: e.target.value }))}
              error={formErrors.dueDate}
            />
          </div>
        </form>
      </MaterializeModal>
    </div>
  );
}

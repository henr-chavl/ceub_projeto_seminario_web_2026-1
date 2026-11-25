export const INITIAL_TASKS = [
  {
    id: 'task-1',
    title: 'Definir arquitetura da API de autenticação por sessão',
    description: 'Configurar cookies HttpOnly e validação de sessão sem expor tokens no navegador.',
    assignee: 'Marina Costa',
    team: 'Plataforma Web',
    priority: 'Alta',
    status: 'Em Progresso',
    dueDate: '2026-11-28',
  },
  {
    id: 'task-2',
    title: 'Revisar contraste WCAG AA nos cards de sprint',
    description: 'Validar combinação #FFFFFF e #43054E em telas móveis de 375px.',
    assignee: 'Rafael Lima',
    team: 'Design & Produto',
    priority: 'Média',
    status: 'A Fazer',
    dueDate: '2026-11-30',
  },
  {
    id: 'task-3',
    title: 'Automatizar suíte Cypress de cadastro de equipes',
    description: 'Cobrir fluxos mobile-first e desktop com cypress-axe ativo.',
    assignee: 'Camila Souza',
    team: 'Qualidade',
    priority: 'Alta',
    status: 'Concluída',
    dueDate: '2026-11-24',
  },
];

export const ROLE_PROFILES = [
  {
    id: 'admin',
    name: 'Líder / Administrador de Equipe',
    summary:
      'Perfil com controle completo sobre workspaces, membros, permissões, prazos e governança do time.',
    capabilities: [
      { label: 'Criar, editar e arquivar equipes e projetos', allowed: true },
      { label: 'Convidar, promover ou remover membros da equipe', allowed: true },
      { label: 'Criar, priorizar e reatribuir qualquer tarefa', allowed: true },
      { label: 'Aprovar entregas e encerrar sprints', allowed: true },
      { label: 'Exportar relatórios de produtividade e SLA', allowed: true },
      { label: 'Configurar regras de segurança e sessão da equipe', allowed: true },
    ],
    featureCategories: [
      {
        title: 'Gestão de Tarefas e Fluxo de Trabalho',
        description:
          'Criação de tarefas com prioridade, prazo, checklists, dependências, movimentação de status e visão geral de gargalos da equipe.',
      },
      {
        title: 'Administração de Equipe e Permissões',
        description:
          'Definição de papéis (Líder, Gerente, Membro, Observador), aprovação de novos cadastros e controle granular de acesso por projeto.',
      },
      {
        title: 'Comunicação, Menções e Prazos',
        description:
          'Alertas de tarefas atrasadas, menções diretas (@membro), comentários em cards e resumo diário configurável por canal.',
      },
      {
        title: 'Segurança e Auditoria de Conta',
        description:
          'Autenticação via cookie HttpOnly no servidor, revisão de sessões ativas, verificação em duas etapas e histórico de alterações.',
      },
    ],
  },
  {
    id: 'manager',
    name: 'Gerente de Projeto',
    summary:
      'Coordena entregas, organiza backlog, distribui responsabilidades e acompanha indicadores do time.',
    capabilities: [
      { label: 'Criar, editar e arquivar equipes e projetos', allowed: false },
      { label: 'Convidar, promover ou remover membros da equipe', allowed: true },
      { label: 'Criar, priorizar e reatribuir qualquer tarefa', allowed: true },
      { label: 'Aprovar entregas e encerrar sprints', allowed: true },
      { label: 'Exportar relatórios de produtividade e SLA', allowed: true },
      { label: 'Configurar regras de segurança e sessão da equipe', allowed: false },
    ],
    featureCategories: [
      {
        title: 'Planejamento de Sprints e Entregas',
        description:
          'Organiza metas semanais, equilibra carga de trabalho entre membros e acompanha tarefas críticas.',
      },
      {
        title: 'Acompanhamento de Prazos e Bloqueios',
        description:
          'Recebe alertas antecipados de vencimento e registra impedimentos diretamente nos cards da equipe.',
      },
    ],
  },
  {
    id: 'member',
    name: 'Membro Colaborador',
    summary:
      'Executa tarefas atribuídas, atualiza status em tempo real, colabora em comentários e registra progresso.',
    capabilities: [
      { label: 'Criar, editar e arquivar equipes e projetos', allowed: false },
      { label: 'Convidar, promover ou remover membros da equipe', allowed: false },
      { label: 'Criar e atualizar tarefas do seu projeto', allowed: true },
      { label: 'Aprovar entregas e encerrar sprints', allowed: false },
      { label: 'Exportar relatórios de produtividade e SLA', allowed: false },
      { label: 'Gerenciar preferências pessoais e notificações', allowed: true },
    ],
    featureCategories: [
      {
        title: 'Painel Pessoal de Tarefas',
        description:
          'Visualiza prioridades do dia, filtra pendências atribuídas ao próprio usuário e atualiza progresso com um toque.',
      },
      {
        title: 'Colaboração em Equipe',
        description:
          'Comenta em tarefas, menciona colegas, anexa links de entrega e recebe notificações de novas atribuições.',
      },
    ],
  },
  {
    id: 'observer',
    name: 'Observador / Convidado',
    summary:
      'Acesso somente leitura para acompanhar o andamento de projetos, prazos e status sem alterar tarefas.',
    capabilities: [
      { label: 'Visualizar quadro de tarefas e progresso da equipe', allowed: true },
      { label: 'Acompanhar prazos e status de entregas', allowed: true },
      { label: 'Criar, editar ou excluir tarefas', allowed: false },
      { label: 'Alterar membros ou configurações da equipe', allowed: false },
      { label: 'Comentar com menções quando autorizado', allowed: true },
      { label: 'Gerenciar preferências pessoais de notificação', allowed: true },
    ],
    featureCategories: [
      {
        title: 'Transparência de Progresso',
        description:
          'Permite que stakeholders acompanhem métricas, marcos concluídos e prazos sem risco de alterações acidentais.',
      },
    ],
  },
];

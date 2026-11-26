export const INITIAL_USERS = [
  {
    id: 'user-1',
    name: 'Marina Costa',
    email: 'marina.costa@userflow.test',
    department: 'Segurança e Plataforma',
    role: 'Administrador Geral',
    status: 'Ativo',
    mfaEnabled: true,
    createdAt: '2026-10-12',
  },
  {
    id: 'user-2',
    name: 'Rafael Lima',
    email: 'rafael.lima@userflow.test',
    department: 'Operações de TI',
    role: 'Gestor de Acessos',
    status: 'Ativo',
    mfaEnabled: true,
    createdAt: '2026-11-04',
  },
  {
    id: 'user-3',
    name: 'Camila Souza',
    email: 'camila.souza@userflow.test',
    department: 'Atendimento e Suporte',
    role: 'Usuário Padrão',
    status: 'Pendente',
    mfaEnabled: false,
    createdAt: '2026-11-22',
  },
];

export const ROLE_PROFILES = [
  {
    id: 'admin',
    name: 'Administrador Geral',
    summary:
      'Perfil com controle integral sobre contas de usuários, grupos de acesso, políticas de senha, revogação de sessões e trilha de auditoria.',
    capabilities: [
      { label: 'Criar, editar, ativar e suspender contas de usuários', allowed: true },
      { label: 'Definir papéis RBAC e grupos de acesso corporativos', allowed: true },
      { label: 'Revogar sessões JWT e forçar redefinição de senha', allowed: true },
      { label: 'Configurar exigência de MFA e política de expiração', allowed: true },
      { label: 'Consultar logs de auditoria e eventos de autenticação', allowed: true },
      { label: 'Exportar inventário de acessos para conformidade LGPD', allowed: true },
    ],
    featureCategories: [
      {
        title: 'Ciclo de Vida de Contas (Provisionamento)',
        description:
          'Cadastro completo, ativação de contas pendentes, suspensão preventiva, bloqueio administrativo e atualização de dados cadastrais.',
      },
      {
        title: 'Controle de Acesso Baseado em Papéis (RBAC)',
        description:
          'Atribuição granular de perfis, criação de grupos por departamento e aplicação do princípio do menor privilégio.',
      },
      {
        title: 'Segurança de Sessão e Credenciais',
        description:
          'Autenticação via cookies HttpOnly gerenciados no backend NestJS, rotação de refresh tokens e monitoramento de sessões ativas.',
      },
      {
        title: 'Auditoria e Conformidade (LGPD)',
        description:
          'Registro de alterações em contas, histórico de mudanças de perfil e controle de consentimento e privacidade dos usuários.',
      },
    ],
  },
  {
    id: 'manager',
    name: 'Gestor de Acessos',
    summary:
      'Administra usuários do seu escopo, aprova cadastros pendentes, vincula grupos e acompanha adesão à autenticação em duas etapas.',
    capabilities: [
      { label: 'Criar, editar e ativar usuários do departamento', allowed: true },
      { label: 'Definir papéis RBAC globais e administradores', allowed: false },
      { label: 'Vincular usuários a grupos de acesso existentes', allowed: true },
      { label: 'Configurar política global de senhas e chaves', allowed: false },
      { label: 'Consultar histórico de acessos do departamento', allowed: true },
      { label: 'Gerenciar preferências pessoais de segurança', allowed: true },
    ],
    featureCategories: [
      {
        title: 'Aprovação de Novos Cadastros',
        description:
          'Analisa solicitações com status Pendente, valida departamento e libera o acesso inicial do colaborador.',
      },
      {
        title: 'Gestão de Grupos Departamentais',
        description:
          'Inclui ou remove usuários em grupos de permissão e revisa periodicamente contas inativas.',
      },
    ],
  },
  {
    id: 'standard',
    name: 'Usuário Padrão',
    summary:
      'Mantém os próprios dados cadastrais atualizados, gerencia preferências de privacidade, notificações de login e proteção de conta.',
    capabilities: [
      { label: 'Consultar diretório básico de contatos autorizados', allowed: true },
      { label: 'Editar dados pessoais e preferências da própria conta', allowed: true },
      { label: 'Criar, suspender ou excluir outros usuários', allowed: false },
      { label: 'Alterar grupos de acesso ou permissões RBAC', allowed: false },
      { label: 'Visualizar sessões ativas e alertas de segurança próprios', allowed: true },
      { label: 'Habilitar verificação em duas etapas (MFA)', allowed: true },
    ],
    featureCategories: [
      {
        title: 'Autoatendimento de Conta',
        description:
          'Atualização de nome de exibição, fuso horário e preferências de alertas de segurança sem depender de chamados.',
      },
      {
        title: 'Proteção Pessoal de Acesso',
        description:
          'Configuração de MFA e acompanhamento de novos logins com cookies HttpOnly protegidos no servidor.',
      },
    ],
  },
  {
    id: 'auditor',
    name: 'Auditor / Somente Leitura',
    summary:
      'Acesso de leitura para inspeção de contas, status de conformidade, perfis atribuídos e relatórios de segurança sem modificar registros.',
    capabilities: [
      { label: 'Visualizar diretório completo de usuários e status', allowed: true },
      { label: 'Inspecionar matriz de permissões e grupos de acesso', allowed: true },
      { label: 'Criar, editar, ativar ou suspender usuários', allowed: false },
      { label: 'Alterar políticas de segurança ou grupos', allowed: false },
      { label: 'Consultar indicadores de adesão ao MFA', allowed: true },
      { label: 'Gerenciar preferências pessoais de notificação', allowed: true },
    ],
    featureCategories: [
      {
        title: 'Auditoria e Governança de Identidades',
        description:
          'Permite verificar contas pendentes, usuários sem MFA e distribuição de perfis administrativos com risco zero de alteração.',
      },
    ],
  },
];

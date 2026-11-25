describe('Tela Principal - Gerenciador de Tarefas para Equipes', () => {
  beforeEach(() => {
    cy.intercept('GET', '**/api/tasks', { fixture: 'tasks.json' }).as('getTasks');
    cy.intercept('POST', '**/api/tasks', (req) => {
      req.reply({
        statusCode: 201,
        body: {
          ...req.body,
          id: 'task-999',
        },
      });
    }).as('createTask');
  });

  it('renderiza no mobile (375x667) com identidade visual, Sidenav Materialize e acessibilidade WCAG AA', () => {
    cy.viewport(375, 667);
    cy.visit('/');
    cy.wait('@getTasks');
    cy.injectAxe();

    cy.checkVisualIdentity();
    cy.checkNoHorizontalOverflow();

    cy.contains('h1', 'Quadro de Tarefas da Equipe').should('be.visible');
    cy.get('[data-cy="task-card"]').should('have.length', 2);

    // Sidenav mobile do Materialize
    cy.get('[data-cy="mobile-menu-trigger"]').should('be.visible').click();
    cy.get('#mobile-sidenav').should('be.visible');
    cy.get('#mobile-sidenav').contains('Perfil e Funcionalidades').should('be.visible');

    // Fecha sidenav clicando no link da tela atual
    cy.get('#mobile-sidenav').contains('Tela Principal').click();

    cy.checkWcagAA();
  });

  it('permite filtrar tarefas, criar nova tarefa via Modal Materialize e atualizar status no desktop (1280x720)', () => {
    cy.viewport(1280, 720);
    cy.visit('/');
    cy.wait('@getTasks');
    cy.injectAxe();

    cy.checkVisualIdentity();

    // Filtro por status
    cy.get('[data-cy="filter-A Fazer"]').click();
    cy.get('[data-cy="task-card"]').should('have.length', 1);
    cy.get('[data-cy="filter-Todas"]').click();
    cy.get('[data-cy="task-card"]').should('have.length', 2);

    // Abre modal Materialize de nova tarefa e valida erros acessíveis
    cy.get('[data-cy="open-new-task-modal"]').click();
    cy.get('[role="dialog"]').should('be.visible');
    cy.get('[data-cy="submit-new-task"]').click();
    cy.get('#task-title-error').should('be.visible');

    // Preenche e cria tarefa
    cy.get('#task-title').type('Configurar revisão semanal da sprint');
    cy.get('#task-description').type('Alinhar pendências entre design e backend.');
    cy.get('#task-assignee').type('Lucas Ferreira');
    cy.get('#task-due-date').type('2026-12-10');
    cy.get('[data-cy="submit-new-task"]').click();

    cy.wait('@createTask');
    cy.get('[data-cy="task-card"]').should('have.length', 3);
    cy.contains('Configurar revisão semanal da sprint').should('be.visible');

    // Atualiza status da primeira tarefa
    cy.get('[data-cy="status-select-task-999"]').select('Em Progresso');
    cy.get('[data-cy="metric-progress"]').should('contain', '2');

    cy.checkWcagAA();
  });
});

describe('Tela Principal - Sistema de Gestão de Usuários', () => {
  beforeEach(() => {
    cy.intercept('GET', '**/api/users', { fixture: 'users.json' }).as('getUsers');
    cy.intercept('POST', '**/api/users', (req) => {
      req.reply({
        statusCode: 201,
        body: {
          ...req.body,
          id: 'user-999',
          createdAt: '2026-11-26',
        },
      });
    }).as('createUser');
    cy.intercept('PATCH', '**/api/users/*/status', (req) => {
      req.reply({
        statusCode: 200,
        body: {
          id: 'user-999',
          status: req.body.status,
        },
      });
    }).as('updateUserStatus');
  });

  it('renderiza no mobile (375x667) com identidade visual, Sidenav Materialize e acessibilidade WCAG AA', () => {
    cy.viewport(375, 667);
    cy.visit('/');
    cy.wait('@getUsers');
    cy.injectAxe();

    cy.checkVisualIdentity();
    cy.checkNoHorizontalOverflow();

    cy.contains('h1', 'Diretório e Gestão de Usuários').should('be.visible');
    cy.get('[data-cy="user-card"]').should('have.length', 2);

    // Sidenav mobile do Materialize
    cy.get('[data-cy="mobile-menu-trigger"]').should('be.visible').click();
    cy.get('#mobile-sidenav').should('be.visible');
    cy.get('#mobile-sidenav').contains('Perfis e Permissões').should('be.visible');

    // Fecha sidenav clicando no link da tela atual
    cy.get('#mobile-sidenav').contains('Diretório de Usuários').click();

    cy.checkWcagAA();
  });

  it('permite filtrar usuários, cadastrar novo usuário via Modal Materialize e atualizar status no desktop (1280x720)', () => {
    cy.viewport(1280, 720);
    cy.visit('/');
    cy.wait('@getUsers');
    cy.injectAxe();

    cy.checkVisualIdentity();

    // Filtro por status
    cy.get('[data-cy="filter-Pendente"]').click();
    cy.get('[data-cy="user-card"]').should('have.length', 1);
    cy.get('[data-cy="filter-Todos"]').click();
    cy.get('[data-cy="user-card"]').should('have.length', 2);

    // Abre modal Materialize de novo usuário e valida erros acessíveis
    cy.get('[data-cy="open-new-user-modal"]').click();
    cy.get('[role="dialog"]').should('be.visible');
    cy.get('[data-cy="submit-new-user"]').click();
    cy.get('#modal-user-name-error').should('be.visible');

    // Preenche e cria usuário
    cy.get('#modal-user-name').type('Lucas Ferreira');
    cy.get('#modal-user-email').type('lucas.ferreira@userflow.test');
    cy.get('#modal-user-department').select('Operações de TI');
    cy.get('#modal-user-role').select('Gestor de Acessos');
    cy.get('#modal-user-status').select('Pendente');
    cy.get('[data-cy="submit-new-user"]').click();

    cy.wait('@createUser');
    cy.get('[data-cy="user-card"]').should('have.length', 3);
    cy.contains('Lucas Ferreira').should('be.visible');

    // Atualiza status da conta criada
    cy.get('[data-cy="status-select-user-999"]').select('Ativo');
    cy.wait('@updateUserStatus');
    cy.get('[data-cy="metric-active"]').should('contain', '2');

    cy.checkWcagAA();
  });
});

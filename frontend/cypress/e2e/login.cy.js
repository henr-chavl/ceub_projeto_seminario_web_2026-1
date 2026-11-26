describe('Tela de Login - Autenticação JWT HttpOnly', () => {
  beforeEach(() => {
    cy.intercept('GET', '**/api/auth/me', { statusCode: 401, body: { message: 'Unauthorized' } }).as('getMe');
    cy.intercept('POST', '**/api/auth/refresh', { statusCode: 401, body: { message: 'Unauthorized' } }).as('refresh');
    cy.intercept('POST', '**/api/auth/login', (req) => {
      req.reply({
        statusCode: 200,
        body: {
          user: {
            id: 'user-1',
            name: 'Marina Costa',
            email: req.body.email,
            department: 'Segurança e Plataforma',
            role: 'Administrador Geral',
            status: 'Ativo',
            mfaEnabled: true,
          },
        },
      });
    }).as('loginUser');
    cy.intercept('GET', '**/api/users', { fixture: 'users.json' }).as('getUsers');
  });

  it('valida campos e autentica no mobile (375x667) com acessibilidade WCAG AA', () => {
    cy.viewport(375, 667);
    cy.visit('/login');
    cy.injectAxe();

    cy.checkVisualIdentity();
    cy.checkNoHorizontalOverflow();

    cy.get('[data-cy="login-submit"]').click();
    cy.get('#login-email-error').should('be.visible');
    cy.get('#login-password-error').should('be.visible');

    cy.get('#login-email').type('marina.costa@userflow.test');
    cy.get('#login-password').type('SenhaTesteSintetica!2026');
    cy.get('[data-cy="login-submit"]').click();

    cy.wait('@loginUser');
    cy.url().should('eq', `${Cypress.config('baseUrl')}/`);
    cy.checkWcagAA();
  });
});

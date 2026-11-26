describe('Telas de Cadastro - Usuário e Grupos de Acesso', () => {
  beforeEach(() => {
    cy.intercept('POST', '**/api/users/register', (req) => {
      req.reply({
        statusCode: 201,
        body: {
          id: 'user-10',
          name: req.body.name,
          email: req.body.email,
          department: req.body.department,
          role: req.body.role,
          status: 'Ativo',
        },
      });
    }).as('registerUser');

    cy.intercept('POST', '**/api/access-groups', (req) => {
      req.reply({
        statusCode: 201,
        body: {
          id: 'group-10',
          ...req.body,
        },
      });
    }).as('createAccessGroup');
  });

  it('valida e envia cadastro de usuário no mobile (375x667) mantendo acessibilidade WCAG AA', () => {
    cy.viewport(375, 667);
    cy.visit('/cadastro');
    cy.injectAxe();

    cy.checkVisualIdentity();
    cy.checkNoHorizontalOverflow();

    // Dispara validação acessível
    cy.get('[data-cy="user-register-submit"]').click();
    cy.get('#user-name').should('have.attr', 'aria-invalid', 'true');
    cy.get('#user-name-error').should('be.visible');
    cy.get('#user-terms-error').should('be.visible');

    // Preenche corretamente e envia
    cy.get('#user-name').type('Ana Beatriz Oliveira');
    cy.get('#user-email').type('ana.oliveira@userflow.test');
    cy.get('#user-department').select('Operações de TI');
    cy.get('#user-role').select('Gestor de Acessos');
    cy.get('#user-password').type('SenhaForte1234');
    cy.get('#user-confirm-password').type('SenhaForte1234');
    cy.get('#user-terms').check();
    cy.get('[data-cy="user-register-submit"]').click();

    cy.wait('@registerUser');
    cy.get('[data-cy="user-register-success"]').should('contain', 'Ana Beatriz Oliveira');
    cy.checkWcagAA();
  });

  it('valida e envia cadastro de grupo de acesso no desktop (1280x720) mantendo identidade visual e WCAG AA', () => {
    cy.viewport(1280, 720);
    cy.visit('/grupos-acesso');
    cy.injectAxe();

    cy.checkVisualIdentity();

    cy.get('[data-cy="group-register-submit"]').click();
    cy.get('#group-name').should('have.attr', 'aria-invalid', 'true');
    cy.get('#group-name-error').should('be.visible');

    cy.get('#group-name').type('Auditores de Conformidade');
    cy.get('#group-department').select('Segurança e Plataforma');
    cy.get('#group-access-level').select('Auditoria (somente leitura)');
    cy.get('#group-description').type('Grupo para inspeção de contas, status de MFA e histórico de acessos.');
    cy.get('#group-users').type('ana@userflow.test, carlos@userflow.test');
    cy.get('[data-cy="group-register-submit"]').click();

    cy.wait('@createAccessGroup');
    cy.get('[data-cy="group-register-success"]').should('contain', 'Auditores de Conformidade');
    cy.checkWcagAA();
  });
});

describe('Telas de Cadastro - Usuário e Equipe', () => {
  beforeEach(() => {
    cy.intercept('POST', '**/api/users/register', (req) => {
      req.reply({
        statusCode: 201,
        body: {
          id: 'user-10',
          name: req.body.name,
          email: req.body.email,
          role: req.body.role,
        },
      });
    }).as('registerUser');

    cy.intercept('POST', '**/api/teams', (req) => {
      req.reply({
        statusCode: 201,
        body: {
          id: 'team-10',
          ...req.body,
        },
      });
    }).as('createTeam');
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
    cy.get('#user-email').type('ana.oliveira@equipeflow.test');
    cy.get('#user-role').select('Gerente de Projeto');
    cy.get('#user-password').type('SenhaForte123');
    cy.get('#user-confirm-password').type('SenhaForte123');
    cy.get('#user-terms').check();
    cy.get('[data-cy="user-register-submit"]').click();

    cy.wait('@registerUser');
    cy.get('[data-cy="user-register-success"]').should('contain', 'Ana Beatriz Oliveira');
    cy.checkWcagAA();
  });

  it('valida e envia cadastro de equipe no desktop (1280x720) mantendo identidade visual e WCAG AA', () => {
    cy.viewport(1280, 720);
    cy.visit('/cadastro-equipe');
    cy.injectAxe();

    cy.checkVisualIdentity();

    cy.get('[data-cy="team-register-submit"]').click();
    cy.get('#team-name').should('have.attr', 'aria-invalid', 'true');
    cy.get('#team-name-error').should('be.visible');

    cy.get('#team-name').type('Squad Experiência Mobile');
    cy.get('#team-department').select('Design e Experiência');
    cy.get('#team-objective').type('Entregar interface acessível e mobile-first para gestão de tarefas.');
    cy.get('#team-members').type('ana@equipeflow.test, carlos@equipeflow.test');
    cy.get('[data-cy="team-register-submit"]').click();

    cy.wait('@createTeam');
    cy.get('[data-cy="team-register-success"]').should('contain', 'Squad Experiência Mobile');
    cy.checkWcagAA();
  });
});

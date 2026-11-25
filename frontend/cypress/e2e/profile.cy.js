describe('Tela de Funcionalidades do Perfil - Gerenciador de Tarefas para Equipes', () => {
  beforeEach(() => {
    cy.intercept('PUT', '**/api/profile/preferences', (req) => {
      req.reply({
        statusCode: 200,
        body: {
          ...req.body,
          savedAt: '2026-11-25T14:00:00.000Z',
        },
      });
    }).as('savePreferences');
  });

  it('exibe permissões por perfil, Collapsible Materialize e salva preferências no mobile (375x667)', () => {
    cy.viewport(375, 667);
    cy.visit('/perfil');
    cy.injectAxe();

    cy.checkVisualIdentity();
    cy.checkNoHorizontalOverflow();

    // Troca de perfil via abas acessíveis
    cy.get('[data-cy="role-tab-observer"]').click();
    cy.get('[data-cy="role-tab-observer"]').should('have.attr', 'aria-selected', 'true');
    cy.get('[data-cy="role-details-panel"]').should('contain', 'Observador / Convidado');
    cy.get('[data-cy="role-details-panel"]').should('contain', 'Restrito');

    cy.get('[data-cy="role-tab-admin"]').click();
    cy.get('[data-cy="role-details-panel"]').should('contain', 'Gestão de Tarefas e Fluxo de Trabalho');

    // Interage com Materialize Collapsible
    cy.get('[data-cy="materialize-collapsible"] button').eq(1).click();
    cy.get('[data-cy="materialize-collapsible"] button').eq(1).should('have.attr', 'aria-expanded', 'true');

    // Atualiza preferências sem armazenar tokens
    cy.get('#profile-display-name').clear().type('Marina Costa Silva');
    cy.get('#pref-dailyDigest').check();
    cy.get('[data-cy="save-profile-preferences"]').click();

    cy.wait('@savePreferences');
    cy.get('[data-cy="profile-preferences-saved"]').should('be.visible');
    cy.checkWcagAA();
  });

  it('mantém layout acessível e identidade visual no desktop (1280x720)', () => {
    cy.viewport(1280, 720);
    cy.visit('/perfil');
    cy.injectAxe();

    cy.checkVisualIdentity();
    cy.get('[data-cy="role-tab-member"]').click();
    cy.get('[data-cy="role-details-panel"]').should('contain', 'Membro Colaborador');
    cy.checkWcagAA();
  });
});

import { MemoryRouter } from 'react-router-dom';
import { MaterializeNavbar } from '../../src/components/materialize/MaterializeNavbar';

describe('Componente MaterializeNavbar', () => {
  it('exibe Sidenav no mobile (375x667) com cor #43054E e passa no WCAG AA', () => {
    cy.viewport(375, 667);
    cy.mount(
      <MemoryRouter>
        <MaterializeNavbar />
      </MemoryRouter>
    );
    cy.injectAxe();

    cy.get('nav').should('have.css', 'background-color', 'rgb(67, 5, 78)');
    cy.get('[data-cy="mobile-menu-trigger"]').should('be.visible').click();
    cy.get('#mobile-sidenav').should('be.visible').and('contain', 'Cadastro de Usuário');
    cy.checkWcagAA();
  });
});

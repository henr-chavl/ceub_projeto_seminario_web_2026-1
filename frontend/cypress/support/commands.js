Cypress.Commands.add('checkVisualIdentity', () => {
  cy.get('body').should('have.css', 'background-color', 'rgb(255, 255, 255)');
  cy.get('header nav').should('have.css', 'background-color', 'rgb(67, 5, 78)');
});

Cypress.Commands.add('checkNoHorizontalOverflow', () => {
  cy.window().then((win) => {
    expect(win.document.documentElement.scrollWidth).to.be.lte(win.innerWidth);
  });
});

Cypress.Commands.add('checkWcagAA', (context = null) => {
  cy.checkA11y(context, {
    runOnly: {
      type: 'tag',
      values: ['wcag2a', 'wcag2aa'],
    },
  });
});

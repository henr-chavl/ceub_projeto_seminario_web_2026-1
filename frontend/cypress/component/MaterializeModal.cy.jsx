import { useState } from 'react';
import { MaterializeModal } from '../../src/components/materialize/MaterializeModal';

function ModalHarness() {
  const [open, setOpen] = useState(false);

  return (
    <div className="p-4 bg-white">
      <button
        type="button"
        data-cy="open-harness-modal"
        onClick={() => setOpen(true)}
        className="btn min-h-[44px] px-4 bg-[#43054E] text-white"
      >
        Abrir Modal
      </button>
      <MaterializeModal
        id="test-modal"
        title="Detalhes do Usuário"
        isOpen={open}
        onClose={() => setOpen(false)}
      >
        <p>Conteúdo acessível dentro do modal Materialize.</p>
      </MaterializeModal>
    </div>
  );
}

describe('Componente MaterializeModal', () => {
  it('abre, fecha via botão acessível e passa na checagem WCAG AA', () => {
    cy.viewport(375, 667);
    cy.mount(<ModalHarness />);
    cy.injectAxe();

    cy.get('[data-cy="open-harness-modal"]').click();
    cy.get('[role="dialog"]')
      .should('be.visible')
      .and('have.css', 'opacity', '1')
      .and('contain', 'Detalhes do Usuário');
    cy.checkWcagAA();

    cy.get('[data-cy="modal-close-btn"]').click();
    cy.get('[role="dialog"]').should('not.be.visible');
  });
});

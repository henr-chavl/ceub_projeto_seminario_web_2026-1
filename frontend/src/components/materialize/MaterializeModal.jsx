import { useEffect, useRef } from 'react';
import M from 'materialize-css';

export function MaterializeModal({
  id,
  title,
  isOpen,
  onClose,
  children,
  footer,
}) {
  const modalRef = useRef(null);
  const instanceRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const el = modalRef.current;
    if (!el) return undefined;

    instanceRef.current = M.Modal.init(el, {
      dismissible: true,
      onCloseEnd: () => {
        if (previousFocusRef.current instanceof HTMLElement) {
          previousFocusRef.current.focus();
          previousFocusRef.current = null;
        }
        onCloseRef.current?.();
      },
    });

    return () => {
      instanceRef.current?.destroy();
      instanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    const instance = instanceRef.current;
    if (!instance) return;

    if (isOpen) {
      if (!instance.isOpen) {
        previousFocusRef.current = document.activeElement;
        instance.open();
      }
    } else if (instance.isOpen) {
      instance.close();
    }
  }, [isOpen]);

  return (
    <div
      id={id}
      ref={modalRef}
      className="modal bg-white text-[#1F1624] rounded-xl max-w-xl w-[92%] sm:w-full"
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${id}-title`}
    >
      <div className="modal-content p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4 border-b border-[#E5DCE8] pb-3 mb-4">
          <h2 id={`${id}-title`} className="text-lg sm:text-xl font-bold text-[#43054E] m-0">
            {title}
          </h2>
          <button
            type="button"
            onClick={() => onClose?.()}
            aria-label="Fechar janela"
            data-cy="modal-close-btn"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-[#43054E] hover:bg-[#F8F5F9] border border-[#E5DCE8] cursor-pointer"
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>
        <div>{children}</div>
      </div>
      {footer ? (
        <div className="modal-footer bg-white border-t border-[#E5DCE8] px-5 py-3 flex flex-wrap justify-end gap-2">
          {footer}
        </div>
      ) : null}
    </div>
  );
}

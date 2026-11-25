import { useEffect, useRef, useState } from 'react';
import M from 'materialize-css';

export function MaterializeCollapsible({ items, idPrefix = 'collapsible' }) {
  const listRef = useRef(null);
  const [openIndex, setOpenIndex] = useState(0);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return undefined;

    const instance = M.Collapsible.init(el, {
      accordion: true,
      onOpenEnd: (itemEl) => {
        const idx = Number(itemEl?.getAttribute('data-index'));
        if (!Number.isNaN(idx)) {
          setOpenIndex(idx);
        }
      },
      onCloseEnd: (itemEl) => {
        const idx = Number(itemEl?.getAttribute('data-index'));
        setOpenIndex((prev) => (prev === idx ? -1 : prev));
      },
    });

    return () => {
      instance.destroy();
    };
  }, [items]);

  return (
    <ul ref={listRef} className="collapsible" data-cy="materialize-collapsible">
      {items.map((item, idx) => {
        const isExpanded = openIndex === idx;
        const headerId = `${idPrefix}-header-${idx}`;
        const panelId = `${idPrefix}-panel-${idx}`;

        return (
          <li
            key={item.title}
            data-index={idx}
            className={idx === 0 ? 'active' : ''}
          >
            <div className="collapsible-header p-0">
              <button
                type="button"
                id={headerId}
                aria-expanded={isExpanded}
                aria-controls={panelId}
                className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-3 text-left font-semibold text-[#43054E] bg-white hover:bg-[#F8F5F9] cursor-pointer"
              >
                <span>{item.title}</span>
                <span aria-hidden="true" className="text-sm font-bold">
                  {isExpanded ? '−' : '+'}
                </span>
              </button>
            </div>
            <div
              id={panelId}
              role="region"
              aria-labelledby={headerId}
              className="collapsible-body p-4 text-sm sm:text-base text-[#1F1624] bg-white"
            >
              <p className="m-0 leading-relaxed">{item.description}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

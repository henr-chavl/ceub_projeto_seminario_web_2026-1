import { useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import M from 'materialize-css';

const NAV_LINKS = [
  { to: '/', label: 'Diretório de Usuários' },
  { to: '/cadastro', label: 'Cadastro de Usuário' },
  { to: '/grupos-acesso', label: 'Grupos de Acesso' },
  { to: '/perfil', label: 'Perfis e Permissões' },
  { to: '/login', label: 'Entrar' },
];

export function MaterializeNavbar({ currentUser, onLogout }) {
  const sidenavRef = useRef(null);
  const instanceRef = useRef(null);

  useEffect(() => {
    const el = sidenavRef.current;
    if (!el) return undefined;

    instanceRef.current = M.Sidenav.init(el, { edge: 'left' });

    return () => {
      instanceRef.current?.destroy();
      instanceRef.current = null;
    };
  }, []);

  const handleCloseSidenav = () => {
    instanceRef.current?.close();
  };

  return (
    <>
      <header className="sticky top-0 z-40 shadow-sm">
        <nav
          className="bg-[#43054E] text-white h-16 flex items-center"
          aria-label="Navegação principal"
        >
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                data-target="mobile-sidenav"
                data-cy="mobile-menu-trigger"
                className="sidenav-trigger lg:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-white hover:bg-[#5A0B68] border border-white/20 cursor-pointer"
                aria-label="Abrir menu de navegação"
                aria-controls="mobile-sidenav"
              >
                <span aria-hidden="true" className="text-xl leading-none font-bold">
                  ☰
                </span>
              </button>

              <NavLink
                to="/"
                className="text-lg sm:text-xl font-bold text-white tracking-tight inline-flex items-center min-h-[44px]"
              >
                UserFlow
              </NavLink>
            </div>

            <ul className="hidden lg:flex items-center gap-2 m-0">
              {NAV_LINKS.filter((l) => !(currentUser && l.to === '/login')).map((link) => (
                <li key={link.to} className="float-none">
                  <NavLink
                    to={link.to}
                    end={link.to === '/'}
                    className={({ isActive }) =>
                      `px-3 py-2 rounded-lg text-sm font-semibold min-h-[44px] inline-flex items-center transition-colors ${
                        isActive
                          ? 'bg-white text-[#43054E]'
                          : 'text-white hover:bg-[#5A0B68]'
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
              {currentUser ? (
                <li className="float-none">
                  <button
                    type="button"
                    onClick={onLogout}
                    className="px-3 py-2 rounded-lg text-sm font-semibold min-h-[44px] inline-flex items-center border border-white/40 text-white hover:bg-[#5A0B68] cursor-pointer"
                  >
                    Sair ({currentUser.name.split(' ')[0]})
                  </button>
                </li>
              ) : null}
            </ul>
          </div>
        </nav>
      </header>

      <ul
        id="mobile-sidenav"
        ref={sidenavRef}
        className="sidenav bg-white text-[#1F1624]"
        aria-label="Menu de navegação móvel"
      >
        <li className="bg-[#43054E] text-white px-5 py-4">
          <p className="text-base font-bold m-0 text-white">UserFlow</p>
          <p className="text-xs m-0 text-white/90">Sistema de Gestão de Usuários</p>
        </li>
        {NAV_LINKS.map((link) => (
          <li key={link.to}>
            <NavLink
              to={link.to}
              end={link.to === '/'}
              onClick={handleCloseSidenav}
              className={({ isActive }) =>
                `sidenav-close px-5 py-3 min-h-[48px] flex items-center font-semibold ${
                  isActive
                    ? 'bg-[#F8F5F9] text-[#43054E] border-l-4 border-[#43054E]'
                    : 'text-[#43054E]'
                }`
              }
            >
              {link.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </>
  );
}

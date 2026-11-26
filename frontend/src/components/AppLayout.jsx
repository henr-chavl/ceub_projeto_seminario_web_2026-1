import { MaterializeNavbar } from './materialize/MaterializeNavbar';

export function AppLayout({ children, liveMessage, currentUser, onLogout }) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1F1624]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-3 focus:rounded-lg focus:bg-[#43054E] focus:text-white focus:font-semibold"
      >
        Pular para o conteúdo principal
      </a>

      <MaterializeNavbar currentUser={currentUser} onLogout={onLogout} />

      <div aria-live="polite" className="sr-only" data-cy="live-region">
        {liveMessage}
      </div>

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8"
      >
        {children}
      </main>

      <footer className="border-t border-[#E5DCE8] bg-white py-5 px-4 sm:px-6 lg:px-8 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-sm text-[#1F1624]">
          <p className="m-0 font-semibold text-[#43054E]">
            UserFlow — Sistema de Gestão de Usuários
          </p>
          <p className="m-0">
            Interface mobile-first e acessível (WCAG 2.1 AA)
          </p>
        </div>
      </footer>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { HomePage } from './pages/HomePage';
import { UserRegisterPage } from './pages/UserRegisterPage';
import { AccessGroupsPage } from './pages/AccessGroupsPage';
import { ProfileFeaturesPage } from './pages/ProfileFeaturesPage';
import { LoginPage } from './pages/LoginPage';
import { fetchCurrentUser, logoutUser } from './services/api';

export function App() {
  const [liveMessage, setLiveMessage] = useState('');
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    fetchCurrentUser().then((user) => {
      if (user) setCurrentUser(user);
    });
  }, []);

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch {
      // ignora erro se já deslogado
    }
    setCurrentUser(null);
    setLiveMessage('Sessão encerrada com segurança.');
  };

  return (
    <BrowserRouter>
      <AppLayout
        liveMessage={liveMessage}
        currentUser={currentUser}
        onLogout={handleLogout}
      >
        <Routes>
          <Route path="/" element={<HomePage onAnnounce={setLiveMessage} />} />
          <Route
            path="/cadastro"
            element={<UserRegisterPage onAnnounce={setLiveMessage} />}
          />
          <Route
            path="/grupos-acesso"
            element={<AccessGroupsPage onAnnounce={setLiveMessage} />}
          />
          <Route
            path="/perfil"
            element={<ProfileFeaturesPage onAnnounce={setLiveMessage} />}
          />
          <Route
            path="/login"
            element={
              <LoginPage
                onAnnounce={setLiveMessage}
                onAuthenticated={setCurrentUser}
              />
            }
          />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  );
}

export default App;

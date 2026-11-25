import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { HomePage } from './pages/HomePage';
import { UserRegisterPage } from './pages/UserRegisterPage';
import { TeamRegisterPage } from './pages/TeamRegisterPage';
import { ProfileFeaturesPage } from './pages/ProfileFeaturesPage';

export function App() {
  const [liveMessage, setLiveMessage] = useState('');

  return (
    <BrowserRouter>
      <AppLayout liveMessage={liveMessage}>
        <Routes>
          <Route path="/" element={<HomePage onAnnounce={setLiveMessage} />} />
          <Route
            path="/cadastro"
            element={<UserRegisterPage onAnnounce={setLiveMessage} />}
          />
          <Route
            path="/cadastro-equipe"
            element={<TeamRegisterPage onAnnounce={setLiveMessage} />}
          />
          <Route
            path="/perfil"
            element={<ProfileFeaturesPage onAnnounce={setLiveMessage} />}
          />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  );
}

export default App;

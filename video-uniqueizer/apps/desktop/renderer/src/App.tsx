import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import Layout from './components/Layout';
import QueuePage from './pages/QueuePage';
import PresetsPage from './pages/PresetsPage';
import SettingsPage from './pages/SettingsPage';
import LicensePage from './pages/LicensePage';
import LogsPage from './pages/LogsPage';

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<QueuePage />} />
          <Route path="queue" element={<QueuePage />} />
          <Route path="presets" element={<PresetsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="license" element={<LicensePage />} />
          <Route path="logs" element={<LogsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

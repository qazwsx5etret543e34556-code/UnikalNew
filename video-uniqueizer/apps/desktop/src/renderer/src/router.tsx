import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueuePage } from './pages/QueuePage';
import { PresetsPage } from './pages/PresetsPage';
import { SettingsPage } from './pages/SettingsPage';
import { LicensePage } from './pages/LicensePage';
import { LogsPage } from './pages/LogsPage';
import { Layout } from './components/Layout';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<QueuePage />} />
          <Route path="/queue" element={<QueuePage />} />
          <Route path="/presets" element={<PresetsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/license" element={<LicensePage />} />
          <Route path="/logs" element={<LogsPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

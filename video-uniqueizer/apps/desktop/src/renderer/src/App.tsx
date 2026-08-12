import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import Layout from './components/Layout';
import QueuePage from './pages/Queue';
import PresetsPage from './pages/Presets';
import SettingsPage from './pages/Settings';
import LicensePage from './pages/License';
import LogsPage from './pages/Logs';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<QueuePage />} />
            <Route path="presets" element={<PresetsPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="license" element={<LicensePage />} />
            <Route path="logs" element={<LogsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
      <Toaster position="bottom-right" richColors />
    </QueryClientProvider>
  );
}

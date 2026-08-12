import { Outlet, Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Video, 
  Settings, 
  FileText, 
  Shield, 
  ClipboardList,
  Menu
} from 'lucide-react';

export default function Layout() {
  const { t } = useTranslation();
  const location = useLocation();

  const navItems = [
    { path: '/queue', icon: ClipboardList, label: t('menu.queue') },
    { path: '/presets', icon: FileText, label: t('menu.presets') },
    { path: '/settings', icon: Settings, label: t('menu.settings') },
    { path: '/license', icon: Shield, label: t('menu.license') },
    { path: '/logs', icon: Video, label: t('menu.logs') }
  ];

  return (
    <div className="flex h-screen bg-gray-900 text-white">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-800 border-r border-gray-700">
        <div className="p-4 border-b border-gray-700">
          <h1 className="text-xl font-bold">{t('app.title')}</h1>
          <p className="text-xs text-gray-400">{t('app.version')}</p>
        </div>
        
        <nav className="p-4">
          <ul className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path || 
                (item.path === '/queue' && location.pathname === '/');
              
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                      isActive 
                        ? 'bg-blue-600 text-white' 
                        : 'text-gray-300 hover:bg-gray-700'
                    }`}
                  >
                    <Icon size={20} />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}

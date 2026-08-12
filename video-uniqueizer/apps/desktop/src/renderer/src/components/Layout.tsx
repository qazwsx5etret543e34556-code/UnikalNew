import { Link, Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Video, 
  Settings, 
  FileText, 
  Key, 
  ClipboardList,
  LogOut 
} from 'lucide-react';
import { cn } from '../lib/utils';

const navigation = [
  { name: 'navigation.queue', href: '/', icon: ClipboardList },
  { name: 'navigation.presets', href: '/presets', icon: FileText },
  { name: 'navigation.settings', href: '/settings', icon: Settings },
  { name: 'navigation.license', href: '/license', icon: Key },
  { name: 'navigation.logs', href: '/logs', icon: LogOut },
];

export default function Layout() {
  const { t } = useTranslation();
  const location = useLocation();
  
  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside className="w-64 bg-card border-r">
        <div className="p-4">
          <div className="flex items-center gap-2">
            <Video className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-lg font-bold">{t('app.title')}</h1>
              <span className="text-xs text-muted-foreground">{t('app.version')}</span>
            </div>
          </div>
        </div>

        <nav className="mt-4 px-2">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-md mb-1 transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{t(item.name)}</span>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-4 left-4 right-4">
          <div className="bg-secondary rounded-lg p-3">
            <p className="text-xs text-muted-foreground">{t('license.status')}</p>
            <p className="text-sm font-medium text-green-500">{t('license.activated')}</p>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

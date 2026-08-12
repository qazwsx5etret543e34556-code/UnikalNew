import { Link, Outlet, useLocation } from 'react-router-dom';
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
  { name: 'Queue', href: '/', icon: ClipboardList },
  { name: 'Presets', href: '/presets', icon: FileText },
  { name: 'Settings', href: '/settings', icon: Settings },
  { name: 'License', href: '/license', icon: Key },
  { name: 'Logs', href: '/logs', icon: LogOut },
];

export default function Layout() {
  const location = useLocation();

  return (
    <div className="flex h-screen bg-gray-900 text-white">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-800 border-r border-gray-700">
        <div className="p-4">
          <div className="flex items-center gap-2">
            <Video className="h-8 w-8 text-blue-500" />
            <div>
              <h1 className="text-lg font-bold">Video Uniqueizer</h1>
              <span className="text-xs text-gray-400">Pro Edition</span>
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
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-4 left-4 right-4">
          <div className="bg-gray-700 rounded-lg p-3">
            <p className="text-xs text-gray-400">Status</p>
            <p className="text-sm font-medium text-green-400">Activated</p>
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

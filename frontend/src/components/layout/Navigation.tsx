import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import { NAV_ITEMS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Map,
  GitCommit,
  TrafficCone,
  Leaf,
  User,
  LogOut,
  Bell,
} from 'lucide-react';
import PranavaLogo from '../ui/PranavaLogo';
import ModeToggle from './ModeToggle';
import LangToggle from '../ui/LangToggle';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  Map,
  GitCommit,
  TrafficCone,
  Leaf,
};

export default function Navigation() {
  const { user, logout, isAuthenticated } = useAuthStore();
  const { appMode } = useUIStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!isAuthenticated) return null;

  return (
    <nav className="glass-nav">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        <div className="flex items-center h-[72px] gap-4">
          <NavLink to="/dashboard" className="flex items-center group shrink-0">
            <PranavaLogo className="h-8 md:h-10 w-auto transition-transform group-hover:scale-105" />
          </NavLink>

          {/* Navigation Links */}
          <div className="hidden md:flex flex-1 items-center justify-center gap-1 min-w-0 px-2 lg:px-4">
            {NAV_ITEMS.map((item) => {
              if (appMode === 'citizen' && !['/dashboard', '/aqi-map'].includes(item.path)) {
                return null;
              }

              // Filter out enterprise-only items for citizens
              if (item.requireEnterprise && user?.role !== 'enterprise') {
                return null;
              }

              const Icon = iconMap[item.icon];
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2 px-4 py-2 rounded-xl text-body-sm font-medium transition-colors',
                      'whitespace-nowrap',
                      isActive
                        ? 'bg-primary-container text-on-primary-container'
                        : 'text-on-surface-variant hover:bg-surface-container-low'
                    )
                  }
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </NavLink>
              );
            })}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-2 lg:gap-3 shrink-0">
            {/* Language Toggle - only in citizen mode */}
            {appMode === 'citizen' && (
              <div className="shrink-0">
                <LangToggle />
              </div>
            )}

            <div className="shrink-0">
              <ModeToggle />
            </div>

            {/* Live Indicator */}
            <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 bg-primary-container/55 rounded-full">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              <span className="text-label-sm text-on-primary-container">Live</span>
            </div>

            {/* Notifications */}
            <button
              onClick={() => navigate('/alerts')}
              className="p-2 rounded-full text-on-surface-variant hover:bg-surface-container-low transition-colors"
              aria-label="Alerts"
              type="button"
            >
              <Bell className="w-5 h-5" />
            </button>

            {/* User Menu */}
            <div className="relative group">
              <button className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-surface-container-low transition-colors">
                <div className="w-8 h-8 rounded-md bg-primary-container flex items-center justify-center">
                  <User className="w-4 h-4 text-on-primary-container" />
                </div>
                <div className="hidden xl:block text-left max-w-[180px]">
                  <p className="text-body-sm font-semibold text-on-surface truncate">{user?.name || 'User'}</p>
                  <p className="text-label-sm text-on-surface-variant capitalize">{user?.role}</p>
                </div>
              </button>

              {/* Dropdown */}
              <div className="absolute right-0 top-full mt-2 w-48 bg-surface-container-lowest rounded-lg shadow-ambient opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                <div className="py-2">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-body-sm text-error hover:bg-error-container/50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

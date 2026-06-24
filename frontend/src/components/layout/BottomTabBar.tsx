import { NavLink } from 'react-router-dom';
import { useUIStore } from '@/stores/uiStore';

const tabs = [
  { to: '/dashboard', icon: '🏠', label: 'Home' },
  { to: '/aqi-map', icon: '🗺️', label: 'Map' },
  { to: '/dashboard#commute', icon: '🚗', label: 'Commute' },
  { to: '/intersections', icon: '🔔', label: 'Alerts' },
];

export default function BottomTabBar() {
  const { appMode } = useUIStore();

  if (appMode !== 'citizen') {
    return null;
  }

  return (
    <nav className="fixed inset-x-3 bottom-3 z-50 rounded-2xl border border-[#1a4a2e]/15 bg-white/95 px-3 pb-3 pt-2 shadow-[0_10px_30px_rgba(26,74,46,0.12)] backdrop-blur-md">
      <div className="mx-auto grid max-w-5xl grid-cols-4 gap-2">
        {tabs.map((tab) => (
          <NavLink
            key={tab.label}
            to={tab.to}
            className={({ isActive }) =>
              [
                'flex min-h-11 flex-col items-center justify-center rounded-xl px-2 py-2 text-[14px] font-semibold transition-colors',
                isActive
                  ? 'bg-[#FF6B2B]/15 text-[#FF6B2B]'
                  : 'text-[#1a4a2e]/70 hover:bg-[#1a4a2e]/5',
              ].join(' ')
            }
          >
            <span aria-hidden>{tab.icon}</span>
            <span>{tab.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

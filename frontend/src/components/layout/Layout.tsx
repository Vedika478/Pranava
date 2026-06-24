import { Outlet } from 'react-router-dom';
import Navigation from './Navigation';
import BottomTabBar from './BottomTabBar';
import { useUIStore } from '@/stores/uiStore';

export default function Layout() {
  const { appMode } = useUIStore();

  return (
    <div className="min-h-screen bg-surface relative overflow-hidden">
      {/* Background Ambient Orbs */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px] animate-pulse" />
        <div className="absolute top-[20%] -right-[5%] w-[30%] h-[30%] rounded-full bg-tertiary/3 blur-[100px]" />
      </div>

      <Navigation />
      <main className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-36 pb-12 relative z-10 ${appMode === 'citizen' ? 'pb-36' : ''}`}>
        <Outlet />
      </main>
      <BottomTabBar />
    </div>
  );
}

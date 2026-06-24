import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';

export default function ModeToggle() {
  const { user } = useAuthStore();
  const { appMode, toggleAppMode, setAppMode } = useUIStore();
  const isCitizen = appMode === 'citizen';
  const isEnterprise = user?.role === 'enterprise';

  useEffect(() => {
    if (!isEnterprise && appMode !== 'citizen') {
      setAppMode('citizen');
    }
  }, [appMode, isEnterprise, setAppMode]);

  return (
    <button
      type="button"
      onClick={isEnterprise ? toggleAppMode : undefined}
      className="relative h-11 min-w-[168px] overflow-hidden rounded-full border border-[#1a4a2e]/18 bg-white/85 p-1 text-[13px] font-semibold text-[#1a4a2e] shadow-sm backdrop-blur-sm"
      aria-label="Toggle app mode"
      aria-disabled={!isEnterprise}
    >
      <motion.span
        layout
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="absolute left-1 top-1 h-9 w-[78px] rounded-full bg-[#1a4a2e]"
        animate={{ x: isCitizen ? 0 : 82 }}
      />
      <span className="relative z-10 grid h-full grid-cols-2 items-center text-center">
        <span className={isCitizen ? 'text-white whitespace-nowrap' : 'text-[#1a4a2e]/70 whitespace-nowrap'}>Simple</span>
        <span className={!isCitizen ? 'text-white whitespace-nowrap' : 'text-[#1a4a2e]/70 whitespace-nowrap'}>Expert</span>
      </span>
    </button>
  );
}

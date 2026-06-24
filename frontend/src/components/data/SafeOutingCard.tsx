import { motion } from 'framer-motion';
import { CloudOff, Footprints } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SafeOutingWindow, getAQILabel, getAQIColor, getHealthTip } from '@/lib/safeOutingWindow';

interface SafeOutingCardProps {
  safeWindow: SafeOutingWindow | null;
  avgAQI: number;
  loading?: boolean;
  updatedAt?: string | null;
}

export default function SafeOutingCard({ safeWindow, avgAQI, loading = false, updatedAt = null }: SafeOutingCardProps) {
  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl p-6 bg-white"
        style={{ boxShadow: '0 2px 16px rgba(27,79,114,0.08)' }}
      >
        {/* Skeleton shimmer */}
        <div className="animate-pulse space-y-4">
          <div className="h-4 w-32 bg-gray-200 rounded"></div>
          <div className="h-12 w-48 bg-gray-200 rounded"></div>
          <div className="h-4 w-64 bg-gray-200 rounded"></div>
        </div>
      </motion.div>
    );
  }

  const hasSafeWindow = safeWindow !== null;
  const aqiLabel = getAQILabel(avgAQI);
  const aqiColor = getAQIColor(avgAQI);

  if (hasSafeWindow) {
    return (
      <Link to="/alerts" className="block cursor-pointer">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="rounded-2xl p-6 transition-colors duration-200 min-h-[160px]"
          style={{
            backgroundColor: `${aqiColor}10`, // 10% opacity
            boxShadow: '0 2px 16px rgba(27,79,114,0.08)',
          }}
        >
          <div className="flex items-start justify-between">
            <div>
              <p
                className="text-[14px] font-semibold mb-2"
                style={{ color: '#1B4F72' }}
              >
                Best time to go outside
              </p>
              {updatedAt && (
                <p className="text-[12px] text-[#6B7280] mb-2">
                  Updated {new Date(updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </p>
              )}
              <h2
                className="text-[32px] font-bold leading-tight"
                style={{
                  fontFamily: 'Sora, sans-serif',
                  color: aqiColor,
                }}
              >
                {safeWindow.formattedRange}
              </h2>
              <p
                className="mt-3 text-[14px]"
                style={{
                  fontFamily: 'Noto Sans, sans-serif',
                  color: '#6B7280',
                }}
              >
                Air quality expected to be {aqiLabel}
              </p>
            </div>
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center"
              style={{ backgroundColor: `${aqiColor}20` }}
            >
              <Footprints className="w-6 h-6" style={{ color: aqiColor }} />
            </div>
          </div>
        </motion.div>
      </Link>
    );
  }

  // No safe window - poor air all day
  return (
    <Link to="/alerts" className="block cursor-pointer">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="rounded-2xl p-6 transition-colors duration-200 min-h-[160px]"
        style={{
          backgroundColor: 'rgba(255, 0, 0, 0.08)', // Unhealthy red at 8% opacity
          boxShadow: '0 2px 16px rgba(27,79,114,0.08)',
        }}
      >
        <div className="flex items-start justify-between">
          <div>
            <p
              className="text-[14px] font-semibold mb-2"
              style={{ color: '#1B4F72' }}
            >
              Air stays poor all day
            </p>
            <h2
              className="text-[24px] font-bold leading-tight"
              style={{
                fontFamily: 'Sora, sans-serif',
                color: '#FF0000',
              }}
            >
              Keep windows closed
            </h2>
            <p
              className="mt-3 text-[14px]"
              style={{
                fontFamily: 'Noto Sans, sans-serif',
                color: '#6B7280',
              }}
            >
              {getHealthTip(avgAQI)}
            </p>
          </div>
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center"
            style={{ backgroundColor: 'rgba(255, 0, 0, 0.15)' }}
          >
            <CloudOff className="w-6 h-6" style={{ color: '#FF0000' }} />
          </div>
        </div>
      </motion.div>
    </Link>
  );
}

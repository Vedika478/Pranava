import { motion } from 'framer-motion';
import { WifiOff, RefreshCw } from 'lucide-react';
import Button from '@/components/ui/Button';

export default function Offline() {
  // Get last cached AQI from localStorage
  const cachedAQI = localStorage.getItem('pranava_cached_aqi');
  const cachedTimestamp = localStorage.getItem('pranava_cached_timestamp');
  const lastUpdated = cachedTimestamp ? new Date(cachedTimestamp) : null;

  // Calculate minutes ago
  const minutesAgo = lastUpdated
    ? Math.floor((Date.now() - lastUpdated.getTime()) / 60000)
    : null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{ backgroundColor: '#FAFAF7' }}
    >
      <div className="text-center max-w-md">
        {/* Offline badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6"
          style={{ backgroundColor: '#E5E7EB' }}
        >
          <WifiOff className="w-4 h-4 text-gray-600" />
          <span className="text-sm font-medium text-gray-600">Offline</span>
        </div>

        {/* Icon */}
        <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
          style={{ backgroundColor: 'rgba(27,79,114,0.1)' }}
        >
          <WifiOff className="w-10 h-10" style={{ color: '#1B4F72' }} />
        </div>

        {/* Message */}
        <h1 className="text-2xl font-bold mb-3" style={{ fontFamily: 'Sora, sans-serif', color: '#1A1A1A' }}>
          You're offline
        </h1>
        <p className="text-base mb-6" style={{ color: '#6B7280' }}>
          Showing last known air quality.
        </p>

        {/* Cached AQI display */}
        {cachedAQI && (
          <div className="rounded-2xl p-6 mb-6"
            style={{
              backgroundColor: '#FFFFFF',
              boxShadow: '0 2px 16px rgba(27,79,114,0.08)'
            }}
          >
            <p className="text-sm font-medium mb-2" style={{ color: '#6B7280' }}>
              Last known AQI
            </p>
            <p className="text-4xl font-bold" style={{ fontFamily: 'Sora, sans-serif', color: '#1B4F72' }}>
              {cachedAQI}
            </p>
            {minutesAgo !== null && (
              <p className="text-sm mt-2" style={{ color: '#6B7280' }}>
                Updated {minutesAgo < 1 ? 'just now' : `${minutesAgo} min ago`}
              </p>
            )}
          </div>
        )}

        {/* Retry button */}
        <Button
          onClick={() => window.location.reload()}
          leftIcon={<RefreshCw className="w-4 h-4" />}
          variant="secondary"
          className="w-full"
        >
          Try again
        </Button>
      </div>
    </motion.div>
  );
}

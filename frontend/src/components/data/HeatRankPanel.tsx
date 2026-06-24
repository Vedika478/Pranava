import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Download } from 'lucide-react';
import { REALTIME_REFRESH_MS } from '@/lib/constants';

interface HeatRankItem {
  id: number;
  name: string;
  congestion_pct: number;
  aqi_estimate: number;
  composite_score: number;
  rank: number;
  label: string;
}

interface HeatRankData {
  intersections: HeatRankItem[];
  generated_at: string;
}

interface HeatRankPanelProps {
  data?: HeatRankData;
  loading?: boolean;
  onRefresh?: () => void;
}

const getAQIColor = (aqi: number): string => {
  if (aqi <= 50) return '#00B050';
  if (aqi <= 100) return '#FFC000';
  if (aqi <= 200) return '#FF6600';
  if (aqi <= 300) return '#FF0000';
  if (aqi <= 400) return '#7030A0';
  return '#990000';
};

const getScoreColor = (score: number): string => {
  if (score < 30) return '#00B050';
  if (score < 50) return '#FFC000';
  if (score < 70) return '#FF6600';
  return '#FF0000';
};

const downloadJSON = (data: HeatRankData) => {
  const exportData = {
    generated_at: data.generated_at,
    intersections: data.intersections,
  };

  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  link.setAttribute('href', url);
  link.setAttribute('download', `pranava-heat-rank-${timestamp}.json`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export default function HeatRankPanel({ data, loading = false, onRefresh }: HeatRankPanelProps) {
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  // Auto-refresh on a shared real-time interval
  useEffect(() => {
    const interval = setInterval(() => {
      onRefresh?.();
      setLastUpdated(new Date());
    }, REALTIME_REFRESH_MS);

    return () => clearInterval(interval);
  }, [onRefresh]);

  const handleRefresh = useCallback(() => {
    onRefresh?.();
    setLastUpdated(new Date());
  }, [onRefresh]);

  if (loading) {
    return (
      <div className="w-full lg:w-[280px] rounded-2xl p-4" style={{ boxShadow: '0 2px 16px rgba(27,79,114,0.08)', backgroundColor: '#FFFFFF' }}>
        <div className="flex items-center justify-between mb-4">
          <div className="h-5 w-40 bg-gray-200 rounded animate-pulse" />
          <div className="h-8 w-8 bg-gray-200 rounded animate-pulse" />
        </div>
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="h-4 w-8 bg-gray-200 rounded animate-pulse" />
                <div className="h-4 w-32 bg-gray-200 rounded animate-pulse" />
              </div>
              <div className="h-2 w-full bg-gray-200 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!data || data.intersections.length === 0) {
    return (
      <div className="w-full lg:w-[280px] rounded-2xl p-4" style={{ boxShadow: '0 2px 16px rgba(27,79,114,0.08)', backgroundColor: '#FFFFFF' }}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-sm" style={{ fontFamily: 'Sora, sans-serif', color: '#1A1A1A' }}>
            Worst intersections now
          </h3>
          <div className="flex items-center gap-1">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
            </span>
          </div>
        </div>
        <p className="text-sm" style={{ color: '#6B7280' }}>No data available</p>
      </div>
    );
  }

  return (
    <div className="w-full lg:w-[280px] rounded-2xl p-4" style={{ boxShadow: '0 2px 16px rgba(27,79,114,0.08)', backgroundColor: '#FFFFFF' }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-sm" style={{ fontFamily: 'Sora, sans-serif', color: '#1A1A1A' }}>
            Worst intersections now
          </h3>
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
          </span>
        </div>
        <div className="flex items-center gap-1">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleRefresh}
            className="p-2 rounded-lg transition-colors"
            style={{ minHeight: '32px', minWidth: '32px' }}
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" style={{ color: '#6B7280' }} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => downloadJSON(data)}
            className="p-2 rounded-lg transition-colors"
            style={{ minHeight: '32px', minWidth: '32px' }}
            title="Export report"
          >
            <Download className="w-4 h-4" style={{ color: '#6B7280' }} />
          </motion.button>
        </div>
      </div>

      {/* Ranked List */}
      <div className="space-y-3">
        {data.intersections.map((item) => {
          const scoreColor = getScoreColor(item.composite_score);
          const aqiColor = getAQIColor(item.aqi_estimate);

          return (
            <div key={item.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{
                      backgroundColor: `${scoreColor}20`,
                      color: scoreColor,
                    }}
                  >
                    {item.rank}
                  </span>
                  <span className="text-sm font-medium" style={{ color: '#1A1A1A' }}>
                    {item.name}
                  </span>
                </div>
                <span
                  className="text-xs px-2 py-0.5 rounded-full font-medium"
                  style={{
                    backgroundColor: `${aqiColor}20`,
                    color: aqiColor,
                  }}
                >
                  {item.label}
                </span>
              </div>

              {/* Progress bar */}
              <div className="relative h-2 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${item.composite_score}%` }}
                  transition={{ duration: 0.5, delay: item.rank * 0.1 }}
                  className="absolute h-full rounded-full"
                  style={{ backgroundColor: scoreColor }}
                />
              </div>

              {/* Stats */}
              <div className="flex items-center justify-between text-xs" style={{ color: '#6B7280' }}>
                <span>Congestion: {item.congestion_pct}%</span>
                <span>AQI: {item.aqi_estimate}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="mt-4 pt-3 border-t" style={{ borderColor: 'rgba(27,79,114,0.1)' }}>
        <p className="text-xs" style={{ color: '#6B7280' }}>
          Updated: {lastUpdated.toLocaleTimeString()}
        </p>
      </div>
    </div>
  );
}

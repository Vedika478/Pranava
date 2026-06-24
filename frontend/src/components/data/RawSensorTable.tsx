import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Download, AlertCircle } from 'lucide-react';

interface StationData {
  station_id: string;
  name: string;
  lat: number;
  lng: number;
  pm25: number | null;
  nox: number | null;
  updated_at: string;
  minutes_ago: number;
  stale: boolean;
}

interface RawSensorTableProps {
  stations: StationData[];
  loading?: boolean;
}

type FilterType = 'all' | 'live' | 'stale';

const getPM25BadgeColor = (pm25: number | null): string => {
  if (pm25 === null) return '#6B7280';
  if (pm25 <= 50) return '#00B050';      // Good - Green
  if (pm25 <= 100) return '#FFC000';     // Moderate - Yellow
  if (pm25 <= 200) return '#FF6600';     // Poor - Orange
  return '#FF0000';                       // Unhealthy+ - Red
};

const getStatusInfo = (minutesAgo: number, isStale: boolean) => {
  if (isStale) {
    return {
      label: 'Offline',
      color: '#EF4444',
      bgColor: '#FEE2E2',
    };
  }
  if (minutesAgo < 30) {
    return {
      label: 'Live',
      color: '#22C55E',
      bgColor: '#DCFCE7',
    };
  }
  return {
    label: 'Stale',
    color: '#F59E0B',
    bgColor: '#FEF3C7',
  };
};

const formatMinutesAgo = (minutes: number): string => {
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours} hour${hours > 1 ? 's' : ''} ago`;
};

const downloadCSV = (data: StationData[]) => {
  const headers = ['Station ID', 'Name', 'Latitude', 'Longitude', 'PM2.5', 'NOx', 'Last Updated', 'Status'];
  const rows = data.map(s => [
    s.station_id,
    s.name,
    s.lat,
    s.lng,
    s.pm25 ?? 'N/A',
    s.nox ?? 'N/A',
    new Date(s.updated_at).toISOString(),
    s.stale ? 'Offline' : s.minutes_ago < 30 ? 'Live' : 'Stale',
  ]);

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', `pranava-sensors-${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export default function RawSensorTable({ stations, loading = false }: RawSensorTableProps) {
  const [filter, setFilter] = useState<FilterType>('all');

  const filteredStations = useMemo(() => {
    if (filter === 'all') return stations;
    if (filter === 'live') return stations.filter(s => !s.stale && s.minutes_ago < 30);
    return stations.filter(s => s.stale || s.minutes_ago >= 30);
  }, [stations, filter]);

  if (loading) {
    return (
      <div className="rounded-2xl overflow-hidden" style={{ boxShadow: '0 2px 16px rgba(27,79,114,0.08)' }}>
        <div className="p-4 border-b" style={{ borderColor: 'rgba(27,79,114,0.1)' }}>
          <div className="h-6 w-32 bg-gray-200 rounded animate-pulse"></div>
        </div>
        <div className="divide-y" style={{ borderColor: 'rgba(27,79,114,0.05)' }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="p-4 flex items-center gap-4">
              <div className="h-4 w-32 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (stations.length === 0) {
    return (
      <div className="rounded-2xl p-8 text-center" style={{ boxShadow: '0 2px 16px rgba(27,79,114,0.08)' }}>
        <AlertCircle className="w-12 h-12 mx-auto mb-4" style={{ color: '#6B7280' }} />
        <p className="text-lg font-medium" style={{ color: '#1A1A1A' }}>No stations found</p>
        <p className="text-sm mt-2" style={{ color: '#6B7280' }}>Check your connection and try again.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter and Download */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium" style={{ color: '#6B7280' }}>Filter:</label>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as FilterType)}
            className="px-3 py-1.5 text-sm rounded-lg border outline-none focus:ring-2 focus:ring-[#1B4F72]"
            style={{ borderColor: 'rgba(27,79,114,0.2)', minHeight: '32px' }}
          >
            <option value="all">All Stations</option>
            <option value="live">Live Only</option>
            <option value="stale">Stale/Offline</option>
          </select>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => downloadCSV(filteredStations)}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg text-white"
          style={{ backgroundColor: '#1B4F72', minHeight: '36px' }}
        >
          <Download className="w-4 h-4" />
          Download CSV
        </motion.button>
      </div>

      {/* Table */}
      <div className="rounded-2xl overflow-hidden" style={{ boxShadow: '0 2px 16px rgba(27,79,114,0.08)' }}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: '#F4F8F7' }}>
                <th className="px-4 py-3 text-left text-sm font-semibold sticky top-0" style={{ color: '#1B4F72' }}>
                  Station
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold sticky top-0" style={{ color: '#1B4F72' }}>
                  PM2.5 (μg/m³)
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold sticky top-0" style={{ color: '#1B4F72' }}>
                  Status
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold sticky top-0" style={{ color: '#1B4F72' }}>
                  Last Updated
                </th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'rgba(27,79,114,0.05)' }}>
              {filteredStations.map((station, index) => {
                const statusInfo = getStatusInfo(station.minutes_ago, station.stale);
                const pm25Color = getPM25BadgeColor(station.pm25);

                return (
                  <tr
                    key={station.station_id}
                    style={{
                      backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAFAF7',
                    }}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-sm" style={{ color: '#1A1A1A' }}>{station.name}</p>
                      <p className="text-xs" style={{ color: '#6B7280' }}>
                        {station.lat.toFixed(4)}, {station.lng.toFixed(4)}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      {station.pm25 !== null ? (
                        <span
                          className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold"
                          style={{
                            backgroundColor: `${pm25Color}20`,
                            color: pm25Color,
                          }}
                        >
                          {station.pm25}
                        </span>
                      ) : (
                        <span style={{ color: '#6B7280' }}>N/A</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: statusInfo.color }}
                        />
                        <span
                          className="text-xs font-medium px-2 py-0.5 rounded"
                          style={{
                            backgroundColor: statusInfo.bgColor,
                            color: statusInfo.color,
                          }}
                        >
                          {statusInfo.label}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm" style={{ color: '#6B7280' }}>
                      {formatMinutesAgo(station.minutes_ago)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs" style={{ color: '#6B7280' }}>
        Showing {filteredStations.length} of {stations.length} stations
      </p>
    </div>
  );
}

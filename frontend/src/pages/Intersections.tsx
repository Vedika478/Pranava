import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Wind, X, Car, Navigation } from 'lucide-react';
import Card from '@/components/ui/Card';
import { CardHeader } from '@/components/ui/Card';
import Chip from '@/components/ui/Chip';
import { useDataStore } from '@/stores/dataStore';
import { useUIStore } from '@/stores/uiStore';
import { trafficApi } from '@/lib/api';
import { getAQICategory, getCongestionColor, getVehicleDisplayName, getCitizenAQIInfo, getCitizenTrafficInfo } from '@/lib/utils';
import { REALTIME_REFRESH_MS } from '@/lib/constants';
import type { Intersection } from '@/types';

type IntersectionDetailData = {
  currentAQI: number;
  totalVehicles?: number;
  emissions?: {
    total?: { co2: number };
    emissions_by_type?: Record<string, { count: number; co2: number }>;
  };
  hourlyTraffic?: Array<{ hour: number; volume: number }>;
  aqiTrend?: Array<{ hour: number; aqi?: number; congestion?: string }>;
};

export default function Intersections() {
  const { appMode } = useUIStore();
  const { intersections, setIntersections } = useDataStore();
  const [loading, setLoading] = useState(true);
  const [selectedIntersection, setSelectedIntersection] = useState<Intersection | null>(null);
  const [detailData, setDetailData] = useState<IntersectionDetailData | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await trafficApi.getIntersections();
        setIntersections(response.data.intersections || []);

        if (selectedIntersection) {
          const detailResponse = await trafficApi.getIntersectionDetail(selectedIntersection.id);
          setDetailData(detailResponse.data);
        }
      } catch (error) {
        console.error('Error fetching intersections:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    const interval = setInterval(fetchData, REALTIME_REFRESH_MS);
    return () => clearInterval(interval);
  }, [setIntersections, selectedIntersection]);

  const handleCardClick = async (intersection: Intersection) => {
    setSelectedIntersection(intersection);
    try {
      const response = await trafficApi.getIntersectionDetail(intersection.id);
      setDetailData(response.data);
    } catch (error) {
      console.error('Error fetching intersection detail:', error);
    }
  };

  const getCongestionLabel = (state: string) => {
    switch (state) {
      case 'idling': return 'Heavy Traffic';
      case 'congested': return 'Congested';
      case 'free_flow': return 'Free Flow';
      default: return state;
    }
  };

  if (appMode === 'citizen') {
    const sortedAlerts = intersections
      .slice()
      .sort((a, b) => b.estimatedWaitTime - a.estimatedWaitTime)
      .slice(0, 8);

    return (
      <div className="space-y-6">
        <Card variant="elevated" className="p-6">
          <CardHeader
            title="City Alerts"
            subtitle="Plain-language updates from major intersections"
          />

          <div className="space-y-3">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-20 animate-pulse rounded-xl bg-surface-container-high" />
                ))
              : sortedAlerts.map((intersection) => {
                  const aqi = getCitizenAQIInfo(intersection.currentAQI);
                  const traffic = getCitizenTrafficInfo(
                    intersection.congestionState,
                    intersection.estimatedWaitTime
                  );

                  return (
                    <div key={intersection.id} className="rounded-xl border border-[#1a4a2e]/10 bg-white p-4">
                      <p className="text-[16px] font-semibold text-[#1a4a2e]">{intersection.name}</p>
                      <p className="mt-2 text-[16px] leading-relaxed text-[#1a4a2e]">
                        Air is {aqi.label}. Traffic is {traffic.label} {traffic.emoji}.
                      </p>
                      <p className="mt-1 text-[14px] text-[#1a4a2e]/70">
                        Delay estimate: {intersection.estimatedWaitTime} min
                      </p>
                    </div>
                  );
                })}
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Premium Intersections Banner */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#174630] to-[#0c2a13] p-8 md:p-10 shadow-ambient-lg mb-8"
      >
        <div className="absolute inset-0 z-0 opacity-10">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="intersectionsGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#intersectionsGrid)" />
          </svg>
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 text-white">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-label-sm font-bold tracking-wider uppercase border border-white/20 text-[#88c928]">
                Traffic Monitoring
              </span>
            </div>
            <h1 className="font-display font-bold text-headline-lg md:text-display-sm mb-2">
              Major <span className="text-[#88c928]">Intersections</span>
            </h1>
            <p className="text-body-md text-white/70 max-w-xl font-medium">
              Live tracking of 12 critical junctions across Delhi NCR. Analysis driven by existing CCTV infrastructure.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-label-sm text-white/50">System Status</p>
              <p className="text-body-sm font-bold text-[#88c928]">All Feeds Operational</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-[#88c928]/20 flex items-center justify-center border border-[#88c928]/30">
              <Navigation className="w-6 h-6 text-[#88c928]" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Intersections Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="animate-pulse h-48 bg-surface-container-high rounded-lg"></div>
          ))
        ) : (
          intersections.map((intersection) => {
            const aqiCategory = getAQICategory(intersection.currentAQI);
            const congestionColor = getCongestionColor(intersection.congestionState);

            return (
              <motion.div
                key={intersection.id}
                layoutId={`card-${intersection.id}`}
                onClick={() => handleCardClick(intersection)}
                className="cursor-pointer"
              >
                <Card variant="elevated" className="p-6 hover:shadow-ambient-lg transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-surface-container-high rounded-lg">
                        <Navigation className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-title-md text-on-surface">
                          {intersection.name}
                        </h3>
                        <p className="text-label-sm text-on-surface-variant capitalize">
                          {intersection.type}
                        </p>
                      </div>
                    </div>

                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: congestionColor }}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center p-3 bg-surface-container-low rounded-lg">
                      <Wind className="w-4 h-4 text-on-surface-variant mx-auto mb-1" />
                      <span
                        className="text-headline-sm font-display font-bold"
                        style={{ color: aqiCategory.color }}
                      >
                        {intersection.currentAQI}
                      </span>
                      <p className="text-label-sm text-on-surface-variant">AQI</p>
                    </div>

                    <div className="text-center p-3 bg-surface-container-low rounded-lg">
                      <Clock className="w-4 h-4 text-on-surface-variant mx-auto mb-1" />
                      <span className="text-headline-sm font-display font-bold text-on-surface">
                        {intersection.estimatedWaitTime}
                      </span>
                      <p className="text-label-sm text-on-surface-variant">min</p>
                    </div>

                    <div className="text-center p-3 bg-surface-container-low rounded-lg">
                      <Car className="w-4 h-4 text-on-surface-variant mx-auto mb-1" />
                      <span className="text-headline-sm font-display font-bold text-on-surface">
                        {Math.round((intersection.vehicles?.reduce((sum, v) => sum + (v.count || 0), 0) || 0) / 100)}
                      </span>
                      <p className="text-label-sm text-on-surface-variant">×100</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <Chip
                      variant={intersection.congestionState === 'free_flow' ? 'good' : 'moderate'}
                      size="sm"
                    >
                      {getCongestionLabel(intersection.congestionState)}
                    </Chip>

                    <span className="text-label-sm text-on-surface-variant">
                      {intersection.lat.toFixed(4)}, {intersection.lng.toFixed(4)}
                    </span>
                  </div>
                </Card>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedIntersection && detailData && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={() => setSelectedIntersection(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-surface-container-lowest rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h2 className="font-display font-bold text-headline-md text-on-surface">
                      {selectedIntersection.name}
                    </h2>
                    <p className="text-body-md text-on-surface-variant">
                      {selectedIntersection.lat.toFixed(4)}, {selectedIntersection.lng.toFixed(4)}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedIntersection(null)}
                    className="p-2 hover:bg-surface-container-low rounded-lg"
                  >
                    <X className="w-5 h-5 text-on-surface-variant" />
                  </button>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="p-4 bg-surface-container-low rounded-lg text-center">
                    <span className="text-display-md font-display font-bold text-primary">
                      {detailData.currentAQI}
                    </span>
                    <p className="text-body-sm text-on-surface-variant">Current AQI</p>
                  </div>

                  <div className="p-4 bg-surface-container-low rounded-lg text-center">
                    <span className="text-display-md font-display font-bold text-on-surface">
                      {detailData.totalVehicles?.toLocaleString('en-IN')}
                    </span>
                    <p className="text-body-sm text-on-surface-variant">Total Vehicles</p>
                  </div>

                  <div className="p-4 bg-surface-container-low rounded-lg text-center">
                    <span className="text-display-md font-display font-bold text-on-surface">
                      {detailData.emissions?.total?.co2.toFixed(0)}
                    </span>
                    <p className="text-body-sm text-on-surface-variant">g CO₂/hr</p>
                  </div>
                </div>

                {/* Vehicle Breakdown */}
                <div className="mb-6">
                  <h3 className="font-display font-bold text-title-md text-on-surface mb-4">
                    Vehicle Composition
                  </h3>
                  <div className="space-y-3">
                    {detailData.emissions?.emissions_by_type &&
                      Object.entries(detailData.emissions.emissions_by_type).map(([type, data]: [string, any]) => (
                        <div key={type} className="flex items-center justify-between p-3 bg-surface-container-low rounded-lg">
                          <div className="flex items-center gap-3">
                            <span className="text-body-sm font-medium text-on-surface">
                              {getVehicleDisplayName(type)}
                            </span>
                            <span className="text-label-sm text-on-surface-variant">
                              ({data.count} vehicles)
                            </span>
                          </div>
                          <span className="text-body-sm text-on-surface-variant">
                            {data.co2}g CO₂
                          </span>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Emissions Table */}
                <div>
                  <h3 className="font-display font-bold text-title-md text-on-surface mb-4">
                    Hourly Emissions
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-outline-variant">
                          <th className="text-left py-2 text-label-sm font-medium text-on-surface-variant">Hour</th>
                          <th className="text-right py-2 text-label-sm font-medium text-on-surface-variant">Traffic</th>
                          <th className="text-right py-2 text-label-sm font-medium text-on-surface-variant">AQI</th>
                          <th className="text-right py-2 text-label-sm font-medium text-on-surface-variant">State</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detailData.hourlyTraffic?.slice(0, 8).map((hour: any) => (
                          <tr key={hour.hour} className="border-b border-outline-variant/30">
                            <td className="py-2 text-body-sm text-on-surface">{hour.hour}:00</td>
                            <td className="py-2 text-right text-body-sm text-on-surface">
                              {hour.volume.toLocaleString('en-IN')}
                            </td>
                            <td className="py-2 text-right text-body-sm">
                              {
                                detailData.aqiTrend?.find((t: any) => t.hour === hour.hour)?.aqi || '--'
                              }
                            </td>
                            <td className="py-2 text-right text-body-sm capitalize">
                              {
                                detailData.aqiTrend?.find((t: any) => t.hour === hour.hour)?.congestion || '--'
                              }
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

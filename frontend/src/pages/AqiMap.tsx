import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Wind, Layers, Info } from 'lucide-react';
import Card from '@/components/ui/Card';
import { CardHeader } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import MapComponent from '@/components/map/MapComponent';
import { useDataStore } from '@/stores/dataStore';
import { useUIStore } from '@/stores/uiStore';
import { aqiApi, trafficApi } from '@/lib/api';
import { getAQICategory, getCitizenAQIInfo, getCitizenTrafficInfo } from '@/lib/utils';
import { REALTIME_REFRESH_MS } from '@/lib/constants';

import type { Intersection } from '@/types';

export default function AqiMap() {
  const { appMode } = useUIStore();
  const { aqiData, intersections, setAQIData, setIntersections } = useDataStore();
  const [loading, setLoading] = useState(true);
  const [selectedStation, setSelectedStation] = useState<Intersection | null>(null);
  const [showTrafficLayer, setShowTrafficLayer] = useState(true);
  const [citizenLayer, setCitizenLayer] = useState<'air' | 'traffic' | 'both'>('both');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [aqiResponse, trafficResponse] = await Promise.all([
          aqiApi.getCurrent(),
          trafficApi.getIntersections(),
        ]);
        setAQIData(aqiResponse.data.stations || []);
        setIntersections(trafficResponse.data.intersections || []);
      } catch (error) {
        console.error('Error fetching map data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    const interval = setInterval(fetchData, REALTIME_REFRESH_MS);
    return () => clearInterval(interval);
  }, [setAQIData, setIntersections]);

  const avgAQI = aqiData.length > 0
    ? Math.round(aqiData.reduce((sum, s) => sum + s.aqi, 0) / aqiData.length)
    : 0;

  const aqiCategory = getAQICategory(avgAQI);

  // AQI legend data
  const aqiLegend = [
    { range: '0-50', label: 'Good', color: '#2d8f5a', desc: 'Air quality is satisfactory' },
    { range: '51-100', label: 'Moderate', color: '#c4941c', desc: 'Acceptable for most' },
    { range: '101-150', label: 'Unhealthy (Sensitive)', color: '#e08524', desc: 'Sensitive groups affected' },
    { range: '151-200', label: 'Unhealthy', color: '#b93a2f', desc: 'Health effects possible' },
    { range: '201-300', label: 'Very Unhealthy', color: '#8b2a6a', desc: 'Health alert' },
    { range: '301+', label: 'Hazardous', color: '#7c1a1a', desc: 'Emergency conditions' },
  ];

  return (
    <div className="space-y-6">
      {/* Premium AQI Banner */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0c2a13] to-[#1a5d3a] p-8 md:p-10 shadow-ambient-lg mb-8"
      >
        <div className="absolute inset-0 z-0 opacity-10">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="aqiGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#aqiGrid)" />
          </svg>
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 text-white">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-label-sm font-bold tracking-wider uppercase border border-white/20 text-[#88c928]">
                Environmental Monitoring
              </span>
            </div>
            <h1 className="font-display font-bold text-headline-lg md:text-display-sm mb-2">
              AQI <span className="text-[#88c928]">Heat Map</span>
            </h1>
            <p className="text-body-md text-white/70 max-w-xl font-medium">
              Hyperlocal air quality estimation across Delhi NCR. Integrated real-time data from 24 monitoring stations.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10">
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-label-sm text-white/50">Average AQI</p>
                  <p className="text-headline-sm font-display font-bold text-[#88c928]">{avgAQI}</p>
                </div>
                <div className="px-2 py-1 rounded-md bg-[#88c928] text-white text-[10px] font-bold uppercase">
                  {aqiCategory.label}
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Map Area */}
      <div className="grid lg:grid-cols-4 gap-6">
        {/* Map - Takes 3 columns */}
        <div className="lg:col-span-3">
          <Card variant="elevated" className="p-0 overflow-hidden">
            <div className="h-[600px] relative">
              <MapComponent
                intersections={intersections}
                height="600px"
                dark={true}
                selectedIntersection={selectedStation}
                onMarkerClick={setSelectedStation}
                showPopup={appMode === 'expert'}
              />

              {/* Floating Controls */}
              {appMode === 'expert' ? (
                <div className="absolute top-4 right-4 flex flex-col gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<Layers className="w-4 h-4" />}
                    onClick={() => setShowTrafficLayer(!showTrafficLayer)}
                    className="bg-white/90 backdrop-blur-sm shadow-lg"
                  >
                    {showTrafficLayer ? 'Hide' : 'Show'} Traffic
                  </Button>
                </div>
              ) : (
                <div className="absolute left-1/2 top-4 z-[500] -translate-x-1/2 rounded-full bg-white/95 p-1 shadow-md">
                  {([
                    { key: 'air', label: '🌫️ Air' },
                    { key: 'traffic', label: '🚗 Traffic' },
                    { key: 'both', label: 'Both' },
                  ] as const).map((item) => (
                    <button
                      key={item.key}
                      onClick={() => setCitizenLayer(item.key)}
                      className={[
                        'min-h-11 rounded-full px-4 text-[14px] font-semibold',
                        citizenLayer === item.key
                          ? 'bg-[#FF6B2B] text-white'
                          : 'text-[#1a4a2e]/70',
                      ].join(' ')}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Selected Station Panel */}
              {selectedStation && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute bottom-0 left-0 right-0 md:left-4 md:right-4"
                >
                  <Card className="rounded-t-2xl border-t border-[#1a4a2e]/10 bg-white/95 p-4 backdrop-blur-sm md:rounded-2xl">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-display font-bold text-title-md text-on-surface">
                          {selectedStation.name}
                        </h3>
                        <p className="text-body-sm text-on-surface-variant">
                          {selectedStation.type.charAt(0).toUpperCase() + selectedStation.type.slice(1)}
                        </p>
                      </div>
                      <button
                        onClick={() => setSelectedStation(null)}
                        className="text-on-surface-variant hover:text-on-surface"
                      >
                        ×
                      </button>
                    </div>

                    {appMode === 'citizen' ? (
                      <div className="space-y-2">
                        {(citizenLayer === 'air' || citizenLayer === 'both') && (
                          <p className="text-[16px] leading-relaxed text-[#1a4a2e]">
                            Air is {getCitizenAQIInfo(selectedStation.currentAQI).label} here.
                          </p>
                        )}
                        {(citizenLayer === 'traffic' || citizenLayer === 'both') && (
                          <p className="text-[16px] leading-relaxed text-[#1a4a2e]">
                            Traffic is {getCitizenTrafficInfo(selectedStation.congestionState, selectedStation.estimatedWaitTime).label}.
                          </p>
                        )}
                        {(citizenLayer === 'air' || citizenLayer === 'both') && (
                          <p className="text-[16px] text-[#1a4a2e]/80">
                            {getCitizenAQIInfo(selectedStation.currentAQI).healthTip}
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-surface-container-low rounded-lg">
                          <span className="text-body-sm text-on-surface-variant">AQI</span>
                          <span
                            className="text-headline-sm font-display font-bold"
                            style={{ color: getAQICategory(selectedStation.currentAQI).color }}
                          >
                            {selectedStation.currentAQI}
                          </span>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-surface-container-low rounded-lg">
                          <span className="text-body-sm text-on-surface-variant">Wait Time</span>
                          <span className="text-body-md font-medium text-on-surface">
                            {selectedStation.estimatedWaitTime} min
                          </span>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-surface-container-low rounded-lg">
                          <span className="text-body-sm text-on-surface-variant">Vehicles</span>
                          <span className="text-body-md font-medium text-on-surface">
                            {(selectedStation.vehicles?.reduce((sum, v) => sum + (v.count || 0), 0) || 0).toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                    )}
                  </Card>
                </motion.div>
              )}
            </div>
          </Card>
        </div>

        {/* Sidebar - Takes 1 column */}
        <div className="space-y-6">
          {/* AQI Legend */}
          <Card variant="elevated" className="p-6">
            <CardHeader
              title="AQI Scale"
              leftIcon={<Info className="w-4 h-4 text-on-surface-variant" />}
            />

            <div className="space-y-3">
              {aqiLegend.map((item, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div
                    className="w-4 h-4 rounded-full flex-shrink-0 mt-0.5"
                    style={{ backgroundColor: item.color }}
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-body-sm font-medium text-on-surface">
                        {item.label}
                      </span>
                      <span className="text-label-sm text-on-surface-variant">
                        ({item.range})
                      </span>
                    </div>
                    <p className="text-label-sm text-on-surface-variant">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Stations List */}
          <Card variant="elevated" className="p-6">
            <CardHeader
              title="Monitoring Stations"
              leftIcon={<Wind className="w-4 h-4 text-on-surface-variant" />}
            />

            <div className="space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="animate-pulse h-12 bg-surface-container-high rounded-lg"></div>
                ))
              ) : (
                aqiData.map((station, index) => {
                  const category = getAQICategory(station.aqi);
                  return (
                    <button
                      key={index}
                      className="w-full flex items-center justify-between p-3 bg-surface-container-low rounded-lg hover:bg-surface-container transition-colors text-left"
                    >
                      <div>
                        <p className="text-body-sm font-medium text-on-surface">{station.station}</p>
                        {appMode === 'expert' ? (
                          <p className="text-label-sm text-on-surface-variant">PM2.5: {station.pm25} µg/m³</p>
                        ) : (
                          <p className="text-label-sm text-on-surface-variant">{getCitizenAQIInfo(station.aqi).label}</p>
                        )}
                      </div>
                      <span
                        className="text-headline-sm font-display font-bold"
                        style={{ color: category.color }}
                      >
                        {station.aqi}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

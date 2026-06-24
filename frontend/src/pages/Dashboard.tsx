import { useEffect, useState, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Wind, Car, Clock, Users, AlertTriangle, TrendingUp, Database } from 'lucide-react';
import Card from '@/components/ui/Card';
import { CardHeader } from '@/components/ui/Card';
import StatCard from '@/components/ui/StatCard';
import Button from '@/components/ui/Button';
import AQIChart from '@/components/data/AQIChart';
import VehicleComposition from '@/components/data/VehicleComposition';
import CommuteWidget from '@/components/data/CommuteWidget';
import MapComponent from '@/components/map/MapComponent';
import SafeOutingCard from '@/components/data/SafeOutingCard';
import ShareButton from '@/components/ui/ShareButton';
import RawSensorTable from '@/components/data/RawSensorTable';
import HeatRankPanel from '@/components/data/HeatRankPanel';
import { useDataStore } from '@/stores/dataStore';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import { aqiApi, trafficApi } from '@/lib/api';
import { formatRelativeTime, getAQICategory, getCitizenAQIInfo, getCitizenTrafficInfo, getTrafficDelayText } from '@/lib/utils';
import { generateHourlyAQIEstimates } from '@/lib/aqiSimulation';
import { getSafeOutingWindow } from '@/lib/safeOutingWindow';
import { REALTIME_REFRESH_MS } from '@/lib/constants';
import { useTranslation } from 'react-i18next';
import type { Intersection } from '@/types';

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

type ExpertTab = 'overview' | 'raw-data';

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

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

export default function Dashboard() {
  const { user } = useAuthStore();
  const { appMode, lang } = useUIStore();
  const { t } = useTranslation();
  const {
    aqiData,
    intersections,
    aqiTrend,
    hourlyAQI,
    lastUpdated,
    setAQIData,
    setIntersections,
    setAQITrend,
    setHourlyAQI,
    setLastUpdated,
  } = useDataStore();

  const [loading, setLoading] = useState(true);
  const [selectedIntersection, setSelectedIntersection] = useState<Intersection | null>(null);
  const [expertTab, setExpertTab] = useState<ExpertTab>('overview');
  const [rawStations, setRawStations] = useState<StationData[]>([]);
  const [rawStationsLoading, setRawStationsLoading] = useState(false);
  const [heatRank, setHeatRank] = useState<HeatRankData | null>(null);
  const [heatRankLoading, setHeatRankLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch AQI data
        const aqiResponse = await aqiApi.getCurrent();
        setAQIData(aqiResponse.data.stations || []);

        // Fetch intersections
        const trafficResponse = await trafficApi.getIntersections();
        setIntersections(trafficResponse.data.intersections || []);

        // Fetch AQI trend
        const trendResponse = await aqiApi.getHistory();
        setAQITrend(trendResponse.data.data || []);

        // Generate hourly AQI estimates
        const avgAQI = aqiResponse.data.average_aqi || 120;
        const hourly = generateHourlyAQIEstimates(avgAQI);
        setHourlyAQI(hourly);

        // Cache for offline mode
        localStorage.setItem('pranava_cached_aqi', avgAQI.toString());
        localStorage.setItem('pranava_cached_timestamp', new Date().toISOString());

        setLastUpdated(new Date().toISOString());
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Poll on a shared real-time interval
    const interval = setInterval(fetchData, REALTIME_REFRESH_MS);
    return () => clearInterval(interval);
  }, [setAQIData, setIntersections, setAQITrend, setAQITrend, setLastUpdated]);

  const fetchHeatRank = useCallback(async () => {
    try {
      setHeatRankLoading(true);
      const response = await trafficApi.getHeatRank();
      setHeatRank(response.data);
    } catch (error) {
      console.error('Error fetching heat-rank data:', error);
    } finally {
      setHeatRankLoading(false);
    }
  }, []);

  // Fetch raw station data for expert mode
  useEffect(() => {
    if (expertTab === 'raw-data') {
      const fetchRawStations = async () => {
        try {
          setRawStationsLoading(true);
          const response = await aqiApi.getRawStations();
          setRawStations(response.data.stations || []);
        } catch (error) {
          console.error('Error fetching raw stations:', error);
        } finally {
          setRawStationsLoading(false);
        }
      };

      fetchRawStations();

      const interval = setInterval(fetchRawStations, REALTIME_REFRESH_MS);
      return () => clearInterval(interval);
    }
  }, [expertTab]);

  useEffect(() => {
    if (expertTab === 'overview') {
      fetchHeatRank();
    }
  }, [expertTab, fetchHeatRank]);

  const avgAQI = aqiData.length > 0
    ? Math.round(aqiData.reduce((sum, s) => sum + s.aqi, 0) / aqiData.length)
    : 0;

  const aqiCategory = getAQICategory(avgAQI);

  const congestedCount = intersections.filter(
    i => i.congestionState === 'congested' || i.congestionState === 'idling'
  ).length;

  const totalVehicles = intersections.reduce((sum, i) => {
    const intersectionTotal = i.vehicles?.reduce((vSum, v) => vSum + (v.count || 0), 0) || 0;
    return sum + intersectionTotal;
  }, 0);

  const citizenAQI = getCitizenAQIInfo(avgAQI);
  const primaryTraffic = intersections
    .slice()
    .sort((a, b) => b.estimatedWaitTime - a.estimatedWaitTime)[0];
  const trafficInfo = primaryTraffic
    ? getCitizenTrafficInfo(primaryTraffic.congestionState, primaryTraffic.estimatedWaitTime)
    : { label: 'Light' as const, emoji: '🟢' as const };

  const safeWindow = useMemo(() => getSafeOutingWindow(hourlyAQI), [hourlyAQI]);

  if (appMode === 'citizen') {
    return (
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        <motion.div
          variants={itemVariants}
          className="rounded-3xl p-6 md:p-10"
          style={{ backgroundColor: citizenAQI.color }}
        >
          <p className="text-[16px] font-semibold text-white/90">{t('home.air_right_now')}</p>
          <h1 className="font-display font-extrabold text-[3rem] leading-none text-white md:text-[4.5rem]" aria-live="polite">
            {lang === 'hi' ? t(`aqi.${citizenAQI.label.toLowerCase().replace(' ', '_')}`) : citizenAQI.label}
          </h1>
          <p className="mt-2 text-[16px] text-white/90">AQI {avgAQI}</p>
          <p className="mt-4 rounded-xl bg-white/20 px-4 py-3 text-[16px] leading-relaxed text-white">
            {citizenAQI.healthTip}
          </p>
        </motion.div>

        <motion.div variants={itemVariants} className="flex justify-center">
          <ShareButton aqiValue={avgAQI} label={citizenAQI.label} />
        </motion.div>

        <motion.div variants={itemVariants}>
          <SafeOutingCard
            safeWindow={safeWindow}
            avgAQI={avgAQI}
            loading={loading}
            updatedAt={lastUpdated}
          />
        </motion.div>

        <motion.div variants={itemVariants} className="grid gap-4 md:grid-cols-2">
          <Card variant="elevated" className="p-6">
            <CardHeader title="Traffic Near You" subtitle="Simple live status" />
            <p className="text-[32px] font-bold leading-tight text-[#1a4a2e]">
              {trafficInfo.emoji} {trafficInfo.label}
            </p>
            <p className="mt-3 text-[16px] leading-relaxed text-[#1a4a2e]/80">
              {primaryTraffic
                ? getTrafficDelayText(primaryTraffic.name, primaryTraffic.estimatedWaitTime)
                : 'Road movement is normal right now.'}
            </p>
          </Card>

          <Card variant="elevated" className="p-6">
            <CardHeader title="Update Status" subtitle="Latest city feed" />
            <p className="text-[16px] leading-relaxed text-[#1a4a2e]">
              Last update: {lastUpdated ? formatRelativeTime(lastUpdated) : 'Just now'}
            </p>
            <p className="mt-2 text-[16px] leading-relaxed text-[#1a4a2e]/80">
              Monitoring {intersections.length} intersections across Delhi.
            </p>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants} id="commute">
          <CommuteWidget />
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card variant="elevated" className="p-6">
            <CardHeader title="City Map" subtitle="Tap any marker for simple local status" />
            <div className="h-[360px] overflow-hidden rounded-xl">
              <MapComponent
                intersections={intersections}
                height="360px"
                dark={true}
                selectedIntersection={selectedIntersection}
                onMarkerClick={setSelectedIntersection}
                showPopup={false}
              />
            </div>
            {selectedIntersection && (
              <div className="mt-4 rounded-xl bg-[#f4f8f7] p-4">
                <p className="text-[16px] font-semibold text-[#1a4a2e]">{selectedIntersection.name}</p>
                <p className="mt-2 text-[16px] leading-relaxed text-[#1a4a2e]">
                  Air is {getCitizenAQIInfo(selectedIntersection.currentAQI).label} here. Traffic is{' '}
                  {getCitizenTrafficInfo(selectedIntersection.congestionState, selectedIntersection.estimatedWaitTime).label}.
                </p>
              </div>
            )}
          </Card>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Premium Dashboard Banner */}
      <motion.div 
        variants={itemVariants} 
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0c2a13] to-[#1a5d3a] p-8 md:p-12 shadow-ambient-lg"
      >
        <div className="absolute inset-0 z-0 opacity-10">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="bannerGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#bannerGrid)" />
          </svg>
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 text-white">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-label-sm font-bold tracking-wider uppercase border border-white/20 text-[#88c928]">
                Intelligence Overview
              </span>
            </div>
            <h1 className="font-display font-bold text-display-sm md:text-display-md mb-2">
              Delhi Central <span className="text-[#88c928]">Hub</span>
            </h1>
            <p className="text-body-lg text-white/70 max-w-2xl font-medium">
              Welcome to the PRANAVĀ command center. Monitor real-time environmental metrics and urban traffic flow across the NCR.
            </p>
          </div>

          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-3 px-4 py-2 bg-black/20 backdrop-blur-md rounded-2xl border border-white/10">
              <div className="flex flex-col items-end">
                <span className="text-label-sm text-white/50">Last Update Received</span>
                <span className="text-body-sm font-bold">{lastUpdated ? formatRelativeTime(lastUpdated) : 'Never'}</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-[#88c928]/20 flex items-center justify-center">
                <Clock className="w-5 h-5 text-[#88c928]" />
              </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-[#88c928] rounded-full">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
              </span>
              <span className="text-label-sm text-white font-bold tracking-widest uppercase">Live System</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Expert Mode Tabs */}
      <motion.div variants={itemVariants} className="flex items-center gap-2 border-b"
        style={{ borderColor: 'rgba(27,79,114,0.1)' }}
      >
        <button
          onClick={() => setExpertTab('overview')}
          className={`px-4 py-3 text-sm font-medium transition-colors relative ${
            expertTab === 'overview' ? 'text-[#1B4F72]' : 'text-[#6B7280]'
          }`}
          style={{ minHeight: '44px' }}
        >
          Overview
          {expertTab === 'overview' && (
            <motion.div
              layoutId="expertTab"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1B4F72]"
            />
          )}
        </button>
        <button
          onClick={() => setExpertTab('raw-data')}
          className={`px-4 py-3 text-sm font-medium transition-colors relative flex items-center gap-2 ${
            expertTab === 'raw-data' ? 'text-[#1B4F72]' : 'text-[#6B7280]'
          }`}
          style={{ minHeight: '44px' }}
        >
          <Database className="w-4 h-4" />
          Raw Data
          {expertTab === 'raw-data' && (
            <motion.div
              layoutId="expertTab"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1B4F72]"
            />
          )}
        </button>
      </motion.div>

      {expertTab === 'raw-data' ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <Card variant="elevated" className="p-6">
            <CardHeader
              title="Raw Sensor Feed"
              subtitle="Live monitoring station data with PM2.5 readings"
            />
            <RawSensorTable stations={rawStations} loading={rawStationsLoading} />
          </Card>
        </motion.div>
      ) : (
        <>
          {/* Stats Grid */}
          <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              title="Average AQI"
              value={avgAQI}
              icon={Wind}
              iconColor={aqiCategory.color}
              iconBgColor={`bg-[${aqiCategory.color}]/10`}
              loading={loading}
            />

            <StatCard
              title="Active Intersections"
              value={intersections.length}
              suffix="/12"
              icon={Car}
              iconColor="#1a5d3a"
              iconBgColor="bg-primary-container/50"
              loading={loading}
            />

            <StatCard
              title="Congested Zones"
              value={congestedCount}
              change={{ value: 12, isIncrease: true }}
              icon={AlertTriangle}
              iconColor="#c4941c"
              iconBgColor="bg-tertiary-container/50"
              loading={loading}
            />

            <StatCard
              title="Active Vehicles"
              value={Math.round(totalVehicles / 1000)}
              suffix="K"
              icon={Users}
              iconColor="#4d626c"
              iconBgColor="bg-surface-container-high"
              loading={loading}
            />
          </motion.div>

          {/* Main Content Grid */}
          <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Map */}
          <motion.div variants={itemVariants}>
            <Card variant="elevated">
              <CardHeader
                title="Live Intersection Map"
                subtitle="Real-time traffic and AQI data"
              />
              <div className="h-[400px] rounded-lg overflow-hidden">
                <MapComponent
                  intersections={intersections}
                  height="400px"
                  dark={true}
                  selectedIntersection={selectedIntersection}
                  onMarkerClick={setSelectedIntersection}
                />
              </div>

              {/* Map Legend */}
              <div className="flex flex-wrap gap-4 mt-4 text-body-sm">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-aqi-good"></span>
                  <span className="text-on-surface-variant">Good (0-50)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-aqi-moderate"></span>
                  <span className="text-on-surface-variant">Moderate (51-100)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-aqi-unhealthy"></span>
                  <span className="text-on-surface-variant">Unhealthy (101-150)</span>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* AQI Chart */}
          <motion.div variants={itemVariants}>
            <AQIChart data={aqiTrend} loading={loading} />
          </motion.div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <motion.div variants={itemVariants}>
            <HeatRankPanel
              data={heatRank || undefined}
              loading={heatRankLoading}
              onRefresh={fetchHeatRank}
            />
          </motion.div>
          {/* AQI Summary */}
          <motion.div variants={itemVariants}>
            <Card variant="elevated" className="p-6">
              <CardHeader title="AQI Summary" />

              <div className="space-y-4">
                {loading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="animate-pulse h-16 bg-surface-container-high rounded-lg"></div>
                  ))
                ) : (
                  aqiData.slice(0, 5).map((station, index) => {
                    const category = getAQICategory(station.aqi);
                    return (
                      <div key={index} className="flex items-center justify-between p-3 bg-surface-container-low rounded-lg">
                        <div>
                          <p className="text-body-sm font-medium text-on-surface">{station.station}</p>
                          <p className="text-label-sm text-on-surface-variant">{station.location}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-headline-sm font-display font-bold" style={{ color: category.color }}>
                            {station.aqi}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </Card>
          </motion.div>

          {/* Vehicle Composition */}
          <motion.div variants={itemVariants}>
            <VehicleComposition loading={loading} />
          </motion.div>

          {/* Enterprise Card */}
          {user?.role === 'enterprise' && (
            <motion.div variants={itemVariants}>
              <Card variant="elevated" className="p-6 border-l-4 border-primary">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-primary-container rounded-lg">
                    <TrendingUp className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-title-md text-on-surface">Carbon Summary</h3>
                    <p className="text-body-sm text-on-surface-variant">Scope 3 Category 7</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-body-sm text-on-surface-variant">Est. Annual CO2e</span>
                    <span className="text-body-md font-medium text-on-surface">-- tCO2e</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-body-sm text-on-surface-variant">Per Employee</span>
                    <span className="text-body-md font-medium text-on-surface">-- kg</span>
                  </div>
                </div>

                <Button variant="secondary" className="w-full mt-4">
                  Calculate Emissions
                </Button>
              </Card>
            </motion.div>
          )}
          </div>
        </div>
      </>
    )}
  </motion.div>
  );
}

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TrafficCone, Clock, TrendingDown, Leaf, ArrowRight, CheckCircle2 } from 'lucide-react';
import Card from '@/components/ui/Card';
import { CardHeader } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import { useUIStore } from '@/stores/uiStore';
import { signalApi } from '@/lib/api';
import { formatNumber } from '@/lib/utils';
import { REALTIME_REFRESH_MS } from '@/lib/constants';

interface SignalComparison {
  intersection: string;
  trafficPerHour: number;
  current: {
    cycleTime: number;
    avgWaitTime: number;
    idleEmissions: {
      pm25: number;
      nox: number;
      co2: number;
    };
  };
  optimized: {
    cycleTime: number;
    avgWaitTime: number;
    idleEmissions: {
      pm25: number;
      nox: number;
      co2: number;
    };
    timeSavings: number;
    emissionSavings: {
      pm25: number;
      nox: number;
      co2: number;
    };
  };
}

export default function Signals() {
  const { appMode } = useUIStore();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{
    comparisons: SignalComparison[];
    generated_at?: string;
    summary: {
      intersectionsOptimized: number;
      avgTimeSavings: number;
      dailyEmissionSavings: {
        pm25: number;
        nox: number;
        co2: number;
      };
      annualCO2SavingsTons: number;
    };
  } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await signalApi.getComparison();
        setData(response.data);
      } catch (error) {
        console.error('Error fetching signal data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    const interval = setInterval(fetchData, REALTIME_REFRESH_MS);
    return () => clearInterval(interval);
  }, []);

  if (appMode === 'citizen') {
    return (
      <div className="space-y-6">
        <Card variant="elevated" className="p-6">
          <CardHeader
            title="Signal Optimization"
            subtitle="Available in Expert Mode"
          />
          <p className="text-[16px] leading-relaxed text-[#1a4a2e]">
            Technical cycle timing, optimizer logic, and emission comparison details are hidden in simple view. Switch to ⚡ Expert Mode to see the full optimizer dashboard.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Premium Signal Optimizer Banner */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#174630] to-[#0c2a13] p-8 md:p-10 shadow-ambient-lg mb-8"
      >
        <div className="absolute inset-0 z-0 opacity-10">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="signalsGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#signalsGrid)" />
          </svg>
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 text-white">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-label-sm font-bold tracking-wider uppercase border border-white/20 text-[#88c928]">
                Adaptive Logic
              </span>
              {data?.generated_at && (
                <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-label-sm font-semibold border border-white/20 text-white/80">
                  Updated {new Date(data.generated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
              )}
            </div>
            <h1 className="font-display font-bold text-headline-lg md:text-display-sm mb-2">
              Signal <span className="text-[#88c928]">Optimizer</span>
            </h1>
            <p className="text-body-md text-white/70 max-w-xl font-medium">
              Real-time synchronization of traffic light cycles using AI-driven feedback loops. Reducing idle emissions by up to 40%.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl border border-white/20">
              <span className="text-label-sm text-white/50 block">Potential Savings</span>
              <span className="text-body-md font-bold text-[#88c928]">20-40% Faster</span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-[#88c928]/20 flex items-center justify-center border border-[#88c928]/30">
              <TrafficCone className="w-6 h-6 text-[#88c928]" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Summary Cards */}
      {data && (
        <div className="grid md:grid-cols-4 gap-4">
          <Card variant="elevated" className="p-6 text-center">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-primary-container flex items-center justify-center">
              <TrafficCone className="w-6 h-6 text-primary" />
            </div>
            <p className="text-display-md font-display font-bold text-on-surface">
              {data.summary.intersectionsOptimized}
            </p>
            <p className="text-body-sm text-on-surface-variant">Intersections</p>
          </Card>

          <Card variant="elevated" className="p-6 text-center">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-tertiary-container flex items-center justify-center">
              <Clock className="w-6 h-6 text-tertiary" />
            </div>
            <p className="text-display-md font-display font-bold text-on-surface">
              {data.summary.avgTimeSavings}%
            </p>
            <p className="text-body-sm text-on-surface-variant">Time Savings</p>
          </Card>

          <Card variant="elevated" className="p-6 text-center">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-secondary-container flex items-center justify-center">
              <TrendingDown className="w-6 h-6 text-secondary" />
            </div>
            <p className="text-display-md font-display font-bold text-on-surface">
              {formatNumber(data.summary.dailyEmissionSavings.co2)}
            </p>
            <p className="text-body-sm text-on-surface-variant">g CO₂/day saved</p>
          </Card>

          <Card variant="elevated" className="p-6 text-center">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-primary-container flex items-center justify-center">
              <Leaf className="w-6 h-6 text-primary" />
            </div>
            <p className="text-display-md font-display font-bold text-on-surface">
              {data.summary.annualCO2SavingsTons}
            </p>
            <p className="text-body-sm text-on-surface-variant">tons CO₂/year</p>
          </Card>
        </div>
      )}

      {/* Comparison Cards */}
      <div className="space-y-6">
        <h2 className="font-display font-bold text-headline-md text-on-surface">
          Intersection Comparisons
        </h2>

        <div className="grid md:grid-cols-2 gap-6">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="animate-pulse h-64 bg-surface-container-high rounded-lg"></div>
            ))
          ) : (
            data?.comparisons.map((comparison, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card variant="elevated" className="p-6">
                  <CardHeader
                    title={comparison.intersection}
                    action={
                      <Chip variant="good" size="sm">
                        {comparison.optimized.timeSavings}% faster
                      </Chip>
                    }
                  />

                  <div className="grid grid-cols-2 gap-6">
                    {/* Current */}
                    <div className="p-4 bg-surface-container-low rounded-lg">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="w-2 h-2 rounded-full bg-error" />
                        <span className="text-label-md font-medium text-on-surface">Current (Fixed)</span>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <p className="text-label-sm text-on-surface-variant">Cycle Time</p>
                          <p className="text-headline-sm font-display font-bold text-on-surface">
                            {comparison.current.cycleTime}s
                          </p>
                        </div>

                        <div>
                          <p className="text-label-sm text-on-surface-variant">Avg Wait</p>
                          <p className="text-headline-sm font-display font-bold text-error">
                            {comparison.current.avgWaitTime} min
                          </p>
                        </div>

                        <div>
                          <p className="text-label-sm text-on-surface-variant">Traffic (veh/hr)</p>
                          <p className="text-headline-sm font-display font-bold text-on-surface">
                            {comparison.trafficPerHour.toLocaleString('en-IN')}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-outline-variant">
                          <p className="text-label-sm text-on-surface-variant">Idle Emissions</p>
                          <p className="text-body-sm text-on-surface">
                            {comparison.current.idleEmissions.co2}g CO₂/hr
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Optimized */}
                    <div className="p-4 bg-primary-container/30 rounded-lg border border-primary/20">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="w-2 h-2 rounded-full bg-primary" />
                        <span className="text-label-md font-medium text-on-surface">Optimized (Adaptive)</span>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <p className="text-label-sm text-on-surface-variant">Cycle Time</p>
                          <p className="text-headline-sm font-display font-bold text-on-surface">
                            {comparison.optimized.cycleTime}s
                          </p>
                        </div>

                        <div>
                          <p className="text-label-sm text-on-surface-variant">Avg Wait</p>
                          <p className="text-headline-sm font-display font-bold text-primary">
                            {comparison.optimized.avgWaitTime} min
                          </p>
                        </div>

                        <div className="pt-3 border-t border-primary/20">
                          <p className="text-label-sm text-on-surface-variant">Emission Savings</p>
                          <p className="text-body-sm text-primary">
                            -{comparison.optimized.emissionSavings.co2}g CO₂/hr
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 text-body-sm text-primary">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      Reduced wait time by {formatNumber(Number((comparison.current.avgWaitTime - comparison.optimized.avgWaitTime).toFixed(1)), 1)} minutes
                    </span>
                  </div>
                </Card>
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* Implementation */}
      <Card variant="elevated" className="p-6">
        <CardHeader
          title="Implementation Roadmap"
          subtitle="Deploying adaptive signals across Delhi"
        />

        <div className="grid md:grid-cols-4 gap-6">
          {[
            { step: 1, title: 'Assessment', desc: 'Audit existing signal infrastructure', status: 'Complete' },
            { step: 2, title: 'Pilot', desc: 'Deploy at 5 major intersections', status: 'In Progress' },
            { step: 3, title: 'Expansion', desc: 'Roll out to 50 intersections', status: 'Planned' },
            { step: 4, title: 'City-wide', desc: 'Full deployment across Delhi', status: '2025' },
          ].map((item) => (
            <div key={item.step} className="relative">
              <div className="flex items-center gap-4 mb-2">
                <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-on-primary font-bold">
                  {item.step}
                </div>
                {item.step < 4 && (
                  <ArrowRight className="w-5 h-5 text-on-surface-variant hidden md:block" />
                )}
              </div>
              <h3 className="font-display font-bold text-title-sm text-on-surface mb-1">{item.title}</h3>
              <p className="text-body-sm text-on-surface-variant mb-2">{item.desc}</p>
              <Chip
                variant={item.status === 'Complete' ? 'good' : item.status === 'In Progress' ? 'moderate' : 'neutral'}
                size="sm"
              >
                {item.status}
              </Chip>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-primary-container/30 rounded-lg">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-bold text-title-md text-on-surface mb-1">
                Ready to optimize your intersections?
              </h3>
              <p className="text-body-sm text-on-surface-variant">
                Contact us for a pilot program assessment.
              </p>
            </div>
            <Button>Request Assessment</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

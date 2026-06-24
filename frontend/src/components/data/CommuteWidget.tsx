import { useMemo, useState } from 'react';
import Card, { CardHeader } from '@/components/ui/Card';

type TransportMode = 'car' | 'bus' | 'metro' | 'bike';

const modeConfig: Record<TransportMode, { icon: string; factorKgPerKm: number; label: string }> = {
  car: { icon: '🚗', factorKgPerKm: 0.171, label: 'Car' },
  bus: { icon: '🚌', factorKgPerKm: 0.089, label: 'Bus' },
  metro: { icon: '🚇', factorKgPerKm: 0.031, label: 'Metro' },
  bike: { icon: '🚲', factorKgPerKm: 0.012, label: 'Bike' },
};

const phoneChargeKgCO2 = 0.017;

function estimateDistanceKm(from: string, to: string) {
  const baseline = 6;
  const lengthFactor = Math.max(0, Math.min(18, Math.round((from.length + to.length) / 3)));
  return baseline + lengthFactor;
}

export default function CommuteWidget() {
  const [from, setFrom] = useState('Dwarka');
  const [to, setTo] = useState('ITO');
  const [mode, setMode] = useState<TransportMode>('car');

  const result = useMemo(() => {
    const distanceKm = estimateDistanceKm(from, to);
    const selected = modeConfig[mode];
    const co2Kg = distanceKm * selected.factorKgPerKm;
    const phoneCharges = Math.max(1, Math.round(co2Kg / phoneChargeKgCO2));

    const greener = (Object.keys(modeConfig) as TransportMode[])
      .filter((m) => m !== mode)
      .sort((a, b) => modeConfig[a].factorKgPerKm - modeConfig[b].factorKgPerKm)[0];

    const greenerSavingsKg = Math.max(0, co2Kg - distanceKm * modeConfig[greener].factorKgPerKm);
    const greenerSavingsCharges = Math.max(1, Math.round(greenerSavingsKg / phoneChargeKgCO2));

    return {
      distanceKm,
      phoneCharges,
      greener,
      greenerSavingsCharges,
    };
  }, [from, to, mode]);

  return (
    <Card variant="elevated" className="p-6" padding="none">
      <div className="p-6">
        <CardHeader
          title="Commute Check"
          subtitle="Simple estimate for today"
        />

        <div className="grid gap-3 md:grid-cols-2">
          <input
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="min-h-11 rounded-xl border border-[#1a4a2e]/15 bg-white px-4 text-[16px]"
            placeholder="From"
            aria-label="From"
          />
          <input
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="min-h-11 rounded-xl border border-[#1a4a2e]/15 bg-white px-4 text-[16px]"
            placeholder="To"
            aria-label="To"
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {(Object.keys(modeConfig) as TransportMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={[
                'min-h-11 rounded-full border px-4 text-[16px] font-semibold',
                mode === m
                  ? 'border-[#FF6B2B] bg-[#FF6B2B]/15 text-[#FF6B2B]'
                  : 'border-[#1a4a2e]/20 text-[#1a4a2e]/80',
              ].join(' ')}
            >
              {modeConfig[m].icon} {modeConfig[m].label}
            </button>
          ))}
        </div>

        <div className="mt-6 rounded-2xl bg-[#f4f8f7] p-5">
          <p className="text-[16px] leading-relaxed text-[#1a4a2e]">
            Your commute = 🌱 Like charging your phone <strong>{result.phoneCharges}</strong> times
          </p>
          <p className="mt-2 text-[14px] text-[#1a4a2e]/70">
            Approx distance: {result.distanceKm} km
          </p>
          <p className="mt-3 text-[16px] leading-relaxed text-[#1a4a2e]">
            Greener option: {modeConfig[result.greener].icon} {modeConfig[result.greener].label} could save about {result.greenerSavingsCharges} phone charges.
          </p>
        </div>
      </div>
    </Card>
  );
}

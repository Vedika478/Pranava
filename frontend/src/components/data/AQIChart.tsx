import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import Card from '@/components/ui/Card';
import { CardHeader } from '@/components/ui/Card';
import type { AQITrend } from '@/types';

interface AQIChartProps {
  data: AQITrend[];
  loading?: boolean;
}

// WHO 2021 guideline
const WHO_PM25_GUIDELINE = 15;

export default function AQIChart({ data, loading = false }: AQIChartProps) {
  if (loading) {
    return (
      <Card variant="elevated">
        <CardHeader title="AQI Trend" subtitle="Last 24 hours" />
        <div className="h-64 animate-pulse bg-surface-container-high rounded-lg"></div>
      </Card>
    );
  }

  const CustomTooltip = ({ active, payload, label }: {
    active?: boolean;
    payload?: Array<{ value: number; dataKey: string }>;
    label?: string;
  }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/90 backdrop-blur-md p-4 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-slate-200/50">
          <p className="text-body-sm font-bold text-slate-800 mb-2 border-b border-slate-100 pb-1">
            {new Date(label || '').toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
          <div className="flex flex-col gap-1">
            <p className="text-label-sm text-slate-600 flex justify-between gap-4">
              <span className="font-medium text-slate-500">AQI:</span> 
              <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">{payload[0].value}</span>
            </p>
            {payload[1] && (
              <p className="text-label-sm text-slate-600 flex justify-between gap-4">
                <span className="font-medium text-slate-500">PM2.5:</span> 
                <span className="font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">{payload[1].value} <span className="text-xs font-normal">µg/m³</span></span>
              </p>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <Card variant="elevated">
      <CardHeader title="AQI Trend" subtitle="Last 24 hours" />

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 20, right: 20, bottom: 5, left: 0 }}>
            <defs>
              <linearGradient id="aqiGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#1a5d3a" stopOpacity={0.6} />
                <stop offset="95%" stopColor="#1a5d3a" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />

            <XAxis
              dataKey="timestamp"
              tick={{ fill: '#64748b', fontSize: 12, fontWeight: 500 }}
              tickFormatter={(value) => {
                const date = new Date(value);
                return `${date.getHours()}:00`;
              }}
              axisLine={{ stroke: '#cbd5e1', strokeWidth: 2 }}
              tickLine={false}
              dy={10}
            />

            <YAxis
              tick={{ fill: '#64748b', fontSize: 12, fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
              domain={[0, 'auto']}
              dx={-10}
            />

            <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#cbd5e1', strokeWidth: 2, strokeDasharray: '5 5' }} />

            <ReferenceLine
              y={WHO_PM25_GUIDELINE}
              stroke="#c4941c"
              strokeDasharray="5 5"
              strokeWidth={2}
              label={{
                value: 'WHO Guideline',
                position: 'insideTopLeft',
                fill: '#c4941c',
                fontSize: 11,
                fontWeight: 600,
                dy: -10
              }}
            />

            <Area
              type="monotone"
              dataKey="aqi"
              stroke="#1a5d3a"
              strokeWidth={3}
              fill="url(#aqiGradient)"
              activeDot={{ r: 6, fill: '#1a5d3a', stroke: '#fff', strokeWidth: 3 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

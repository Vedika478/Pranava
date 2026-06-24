import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';
import Card from '@/components/ui/Card';
import { CardHeader } from '@/components/ui/Card';
import { FLEET_COMPOSITION } from '@/lib/constants';
import { getVehicleDisplayName } from '@/lib/utils';

interface VehicleCompositionProps {
  loading?: boolean;
}

const COLORS = ['#1a5d3a', '#2d8f5a', '#c4941c', '#57615f', '#8b6912'];

export default function VehicleComposition({ loading = false }: VehicleCompositionProps) {
  const data = Object.entries(FLEET_COMPOSITION).map(([type, percentage]) => ({
    name: getVehicleDisplayName(type),
    value: Math.round(percentage * 100),
    type,
  }));

  if (loading) {
    return (
      <Card variant="elevated">
        <CardHeader title="Vehicle Composition" subtitle="Delhi Fleet Mix (MoRTH 2023)" />
        <div className="h-56 animate-pulse bg-surface-container-high rounded-lg"></div>
      </Card>
    );
  }

  const CustomTooltip = ({ active, payload }: {
    active?: boolean;
    payload?: Array<{ name: string; value: number }>;
  }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-surface-container-lowest p-3 rounded-lg shadow-ambient">
          <p className="text-body-sm font-medium text-on-surface">{payload[0].name}</p>
          <p className="text-label-md text-on-surface-variant">
            {payload[0].value}% of fleet
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card variant="elevated">
      <CardHeader title="Vehicle Composition" subtitle="Delhi Fleet Mix (MoRTH 2023)" />

      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="40%"
              cy="50%"
              innerRadius={50}
              outerRadius={80}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>

            <Tooltip content={<CustomTooltip />} />

            <Legend
              layout="vertical"
              align="right"
              verticalAlign="middle"
              iconType="circle"
              formatter={(value, entry: { payload?: { value?: number } }) => (
                <span className="text-body-sm text-on-surface">
                  {value} ({entry.payload?.value}%)
                </span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

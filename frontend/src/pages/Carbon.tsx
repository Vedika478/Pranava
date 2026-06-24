import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calculator, Download, Leaf, TrendingDown, AlertCircle } from 'lucide-react';
import Card from '@/components/ui/Card';
import { CardHeader } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Chip from '@/components/ui/Chip';
import { useUIStore } from '@/stores/uiStore';
import { useAuthStore } from '@/stores/authStore';
import { carbonApi } from '@/lib/api';
import { DEFAULT_COMMUTE_BREAKDOWN, COMMUTE_EMISSION_FACTORS } from '@/lib/constants';
import { getCommuteModeDisplayName } from '@/lib/utils';

interface CalculationResult {
  total_annual_co2e: number;
  per_employee_co2e: number;
  breakdown: Array<{
    mode: string;
    employees: number;
    co2e: number;
    percentage: number;
  }>;
  benchmark: {
    per_employee: number;
    industry_average: number;
    comparison: string;
    potential_savings: number;
  };
}

export default function Carbon() {
  const { appMode } = useUIStore();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    employeeCount: 100,
    avgCommuteKm: 12,
    breakdown: DEFAULT_COMMUTE_BREAKDOWN.map(b => ({
      mode: b.mode,
      percentage: b.percentage,
      emissionFactor: b.emissionFactor,
    })),
  });

  const handleCalculate = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await carbonApi.calculate({
        employeeCount: formData.employeeCount,
        avgCommuteKm: formData.avgCommuteKm,
        commuteBreakdown: formData.breakdown,
      });
      setResult({
        ...response.data.calculation,
        benchmark: response.data.benchmark,
      });
    } catch (err: any) {
      const status = err.response?.status;
      const detail = err.response?.data?.detail;
      setError(detail || (status ? `Calculation failed (HTTP ${status})` : 'Calculation failed'));
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReport = async () => {
    try {
      if (!result) {
        setError('Please calculate emissions before downloading the report.');
        return;
      }

      const response = await carbonApi.getReport({
        employeeCount: formData.employeeCount,
        avgCommuteKm: formData.avgCommuteKm,
        commuteBreakdown: formData.breakdown,
      });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'carbon-report.pdf';
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download failed:', err);
    }
  };

  const updateBreakdown = (index: number, percentage: number) => {
    const newBreakdown = [...formData.breakdown];
    newBreakdown[index].percentage = percentage;

    // Normalize percentages
    const total = newBreakdown.reduce((sum, b) => sum + b.percentage, 0);
    if (total > 0) {
      newBreakdown.forEach(b => {
        b.percentage = Math.round((b.percentage / total) * 100);
      });
    }

    setFormData({ ...formData, breakdown: newBreakdown });
  };

  if (appMode === 'citizen' || user?.role !== 'enterprise') {
    return (
      <div className="space-y-6">
        <Card variant="elevated" className="p-6">
          <CardHeader
            title="Commute Carbon Details"
            subtitle="Available in Expert Mode"
          />
          <p className="text-[16px] leading-relaxed text-[#1a4a2e]">
            This technical ESG calculator is available only for enterprise accounts in Expert Mode.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Premium Carbon Banner */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#174630] to-[#0c2a13] p-8 md:p-10 shadow-ambient-lg mb-8"
      >
        <div className="absolute inset-0 z-0 opacity-10">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="carbonGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#carbonGrid)" />
          </svg>
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 text-white">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-label-sm font-bold tracking-wider uppercase border border-white/20 text-[#88c928]">
                ESG & Sustainability
              </span>
            </div>
            <h1 className="font-display font-bold text-headline-lg md:text-display-sm mb-2">
              Carbon <span className="text-[#88c928]">Accountability</span>
            </h1>
            <p className="text-body-md text-white/70 max-w-xl font-medium">
              GHG Protocol Scope 3 Category 7 Calculator. Built for Indian corporate disclosure and SEBI BRSR compliance.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Button
              variant="secondary"
              leftIcon={<Download className="w-4 h-4" />}
              onClick={handleDownloadReport}
              disabled={!result}
              className="bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-md"
            >
              Download PDF Report
            </Button>
            <div className="w-12 h-12 rounded-2xl bg-[#88c928]/20 flex items-center justify-center border border-[#88c928]/30">
              <Leaf className="w-6 h-6 text-[#88c928]" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Alert */}
      <div className="flex items-start gap-3 p-4 bg-tertiary-container/50 rounded-lg">
        <AlertCircle className="w-5 h-5 text-tertiary flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-body-sm text-on-surface">
            <strong>GHG Protocol Scope 3 Category 7:</strong> Employee commuting emissions.
            This calculator follows SEBI BRSR guidelines for corporate disclosure.
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Calculator Form */}
        <Card variant="elevated" className="p-6">
          <CardHeader
            title="Calculator"
            subtitle="Enter your organization's commute data"
            leftIcon={<Calculator className="w-5 h-5 text-primary" />}
          />

          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Number of Employees"
                type="number"
                value={formData.employeeCount}
                onChange={(e) => setFormData({ ...formData, employeeCount: parseInt(e.target.value) || 0 })}
                min={1}
              />

              <Input
                label="Average Commute (km)"
                type="number"
                value={formData.avgCommuteKm}
                onChange={(e) => setFormData({ ...formData, avgCommuteKm: parseFloat(e.target.value) || 0 })}
                min={0}
                step={0.1}
              />
            </div>

            <div>
              <h3 className="text-body-md font-medium text-on-surface mb-4">
                Commute Mode Breakdown (%)
              </h3>

              <div className="space-y-4">
                {formData.breakdown.map((item, index) => (
                  <div key={item.mode}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-body-sm font-medium text-on-surface">
                        {getCommuteModeDisplayName(item.mode)}
                      </span>
                      <span className="text-body-sm text-on-surface-variant">
                        {item.percentage}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={item.percentage}
                      onChange={(e) => updateBreakdown(index, parseInt(e.target.value))}
                      className="w-full h-2 bg-surface-container-high rounded-lg appearance-none cursor-pointer"
                      style={{
                        background: `linear-gradient(to right, #1a5d3a ${item.percentage}%, #e3ebe8 ${item.percentage}%)`
                      }}
                    />
                    <p className="text-label-sm text-on-surface-variant mt-1">
                      {COMMUTE_EMISSION_FACTORS[item.mode]} kg CO₂e/km
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {error && (
              <div className="p-3 bg-error-container text-on-error-container rounded-lg text-body-sm">
                {error}
              </div>
            )}

            <Button
              onClick={handleCalculate}
              isLoading={loading}
              className="w-full"
            >
              Calculate Emissions
            </Button>
          </div>
        </Card>

        {/* Results */}
        <div className="space-y-6">
          {result ? (
            <>
              {/* Total Card */}
              <Card variant="elevated" className="p-6 border-l-4 border-primary">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-primary-container rounded-lg">
                    <Leaf className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-body-sm text-on-surface-variant">Total Annual CO₂e</p>
                    <h2 className="font-display font-bold text-display-md text-on-surface">
                      {result.total_annual_co2e.toLocaleString('en-IN')}
                      <span className="text-headline-lg text-on-surface-variant ml-2">kg</span>
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-surface-container-low rounded-lg">
                    <p className="text-label-sm text-on-surface-variant">Per Employee</p>
                    <p className="text-headline-sm font-display font-bold text-on-surface">
                      {result.per_employee_co2e} kg
                    </p>
                  </div>

                  <div className="p-3 bg-surface-container-low rounded-lg">
                    <p className="text-label-sm text-on-surface-variant">In Tons</p>
                    <p className="text-headline-sm font-display font-bold text-on-surface">
                      {(result.total_annual_co2e / 1000).toFixed(1)} t
                    </p>
                  </div>
                </div>
              </Card>

              {/* Breakdown */}
              <Card variant="elevated" className="p-6">
                <CardHeader
                  title="Breakdown by Mode"
                  leftIcon={<TrendingDown className="w-5 h-5 text-primary" />}
                />

                <div className="space-y-3">
                  {result.breakdown.map((item) => (
                    <div key={item.mode} className="flex items-center justify-between p-3 bg-surface-container-low rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-8 bg-primary rounded-full" style={{ opacity: item.percentage / 100 }} />
                        <div>
                          <p className="text-body-sm font-medium text-on-surface">
                            {getCommuteModeDisplayName(item.mode)}
                          </p>
                          <p className="text-label-sm text-on-surface-variant">
                            {item.employees} employees
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-body-sm font-medium text-on-surface">
                          {item.co2e.toLocaleString('en-IN')} kg
                        </p>
                        <p className="text-label-sm text-primary">
                          {item.percentage}%
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Benchmark */}
              <Card variant="elevated" className="p-6">
                <CardHeader
                  title="Industry Benchmark"
                  subtitle="Compare to industry standards"
                />

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-body-sm text-on-surface">Your Per-Employee</span>
                    <span className="text-body-md font-medium text-primary">
                      {result.benchmark.per_employee} kg
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-body-sm text-on-surface">Industry Average</span>
                    <span className="text-body-md font-medium text-on-surface">
                      {result.benchmark.industry_average} kg
                    </span>
                  </div>

                  <div className="h-2 bg-surface-container-high rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{
                        width: `${Math.min((result.benchmark.per_employee / result.benchmark.industry_average) * 100, 100)}%`
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 bg-surface-container-low rounded-lg">
                    <span className="text-body-sm text-on-surface">Potential Annual Savings</span>
                    <span className="text-body-md font-bold text-primary">
                      {result.benchmark.potential_savings.toLocaleString('en-IN')} kg
                    </span>
                  </div>

                  <Chip
                    variant={result.benchmark.comparison === 'excellent' ? 'good' : 'neutral'}
                    className="w-full justify-center"
                  >
                    Performance: {result.benchmark.comparison.replace('_', ' ').toUpperCase()}
                  </Chip>
                </div>
              </Card>
            </>
          ) : (
            <Card variant="elevated" className="p-12 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-surface-container-high flex items-center justify-center">
                <Calculator className="w-8 h-8 text-on-surface-variant" />
              </div>
              <h3 className="font-display font-bold text-headline-sm text-on-surface mb-2">
                No Calculation Yet
              </h3>
              <p className="text-body-md text-on-surface-variant max-w-sm mx-auto">
                Enter your organization's commute data and click "Calculate Emissions" to see results.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

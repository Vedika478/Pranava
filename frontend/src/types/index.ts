// User Types
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'citizen' | 'enterprise';
  company?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// AQI Types
export interface AQIData {
  station: string;
  location: string;
  aqi: number;
  pm25: number;
  pm10: number;
  no2: number;
  o3: number;
  timestamp: string;
  category: 'good' | 'moderate' | 'unhealthy' | 'hazardous';
}

export interface AQITrend {
  timestamp: string;
  aqi: number;
  pm25: number;
}

// Traffic Types
export type VehicleType = 'car' | 'two_wheeler' | 'bus' | 'auto' | 'truck';

export interface VehicleCount {
  type: VehicleType;
  count: number;
  percentage: number;
}

export type CongestionState = 'idling' | 'congested' | 'free_flow';

export interface Intersection {
  id: number;
  name: string;
  lat: number;
  lng: number;
  type: 'major' | 'commercial' | 'transit' | 'mixed' | 'residential' | 'highway';
  congestionState: CongestionState;
  currentAQI: number;
  vehicles: VehicleCount[];
  estimatedWaitTime: number; // minutes
  lastUpdated: string;
}

export interface EmissionData {
  pm25: number;
  nox: number;
  co2: number;
}

export interface IntersectionDetail extends Intersection {
  emissions: {
    idle: EmissionData;
    moving: EmissionData;
    total: EmissionData;
  };
  aqiTrend: AQITrend[];
  hourlyTraffic: {
    hour: number;
    volume: number;
  }[];
}

// Carbon/ESG Types
export type CommuteMode = 'car' | 'bus' | 'metro' | 'auto' | 'wfh';

export interface CommuteBreakdown {
  mode: CommuteMode;
  percentage: number;
  emissionFactor: number;
}

export interface CarbonCalculationInput {
  employeeCount: number;
  avgCommuteKm: number;
  commuteBreakdown: CommuteBreakdown[];
}

export interface CarbonCalculationResult {
  totalAnnualCO2e: number;
  breakdown: {
    mode: CommuteMode;
    co2e: number;
    percentage: number;
  }[];
  perEmployeeCO2e: number;
}

// Signal Optimizer Types
export interface SignalTiming {
  red: number;
  green: number;
  yellow: number;
}

export interface SignalComparison {
  intersection: string;
  current: {
    cycleTime: number;
    avgWaitTime: number;
    idleEmissions: EmissionData;
  };
  optimized: {
    cycleTime: number;
    avgWaitTime: number;
    idleEmissions: EmissionData;
    timeSavings: number;
    emissionSavings: EmissionData;
  };
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  detail: string;
  statusCode: number;
}

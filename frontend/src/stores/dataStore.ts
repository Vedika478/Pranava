import { create } from 'zustand';
import type { AQIData, Intersection, AQITrend } from '@/types';

interface DataState {
  // Live data
  aqiData: AQIData[];
  intersections: Intersection[];
  selectedIntersection: Intersection | null;
  aqiTrend: AQITrend[];
  hourlyAQI: number[];
  lastUpdated: string | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setAQIData: (data: AQIData[]) => void;
  setIntersections: (data: Intersection[]) => void;
  setSelectedIntersection: (intersection: Intersection | null) => void;
  setAQITrend: (trend: AQITrend[]) => void;
  setHourlyAQI: (hourly: number[]) => void;
  setLastUpdated: (timestamp: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useDataStore = create<DataState>((set) => ({
  // Initial state
  aqiData: [],
  intersections: [],
  selectedIntersection: null,
  aqiTrend: [],
  hourlyAQI: [],
  lastUpdated: null,
  isLoading: false,
  error: null,

  // Actions
  setAQIData: (aqiData) => set({ aqiData }),
  setIntersections: (intersections) => set({ intersections }),
  setSelectedIntersection: (selectedIntersection) => set({ selectedIntersection }),
  setAQITrend: (aqiTrend) => set({ aqiTrend }),
  setHourlyAQI: (hourlyAQI) => set({ hourlyAQI }),
  setLastUpdated: (lastUpdated) => set({ lastUpdated }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
}));

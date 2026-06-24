import type { Intersection, CommuteBreakdown } from '@/types';

// Delhi Intersections with accurate coordinates
export const DELHI_INTERSECTIONS: Omit<Intersection, 'congestionState' | 'currentAQI' | 'vehicles' | 'estimatedWaitTime' | 'lastUpdated'>[] = [
  { id: 1, name: "ITO Crossing", lat: 28.6289, lng: 77.2400, type: "major" },
  { id: 2, name: "Connaught Place", lat: 28.6315, lng: 77.2167, type: "commercial" },
  { id: 3, name: "Kashmere Gate", lat: 28.6667, lng: 77.2278, type: "transit" },
  { id: 4, name: "Nehru Place", lat: 28.5491, lng: 77.2527, type: "commercial" },
  { id: 5, name: "Lajpat Nagar", lat: 28.5700, lng: 77.2434, type: "mixed" },
  { id: 6, name: "Karol Bagh", lat: 28.6529, lng: 77.1908, type: "mixed" },
  { id: 7, name: "Rajouri Garden", lat: 28.6464, lng: 77.1190, type: "residential" },
  { id: 8, name: "Dwarka Mor", lat: 28.5952, lng: 77.0588, type: "transit" },
  { id: 9, name: "Rohini Sector 3", lat: 28.7147, lng: 77.1127, type: "residential" },
  { id: 10, name: "Noida Border/DND", lat: 28.5562, lng: 77.3310, type: "highway" },
  { id: 11, name: "IGI Airport Road", lat: 28.5562, lng: 77.0921, type: "highway" },
  { id: 12, name: "Mayur Vihar Ph1", lat: 28.6064, lng: 77.2952, type: "mixed" },
];

// Delhi center coordinates
export const DELHI_CENTER = {
  lat: 28.6139,
  lng: 77.2090,
};

// Map zoom level
export const DEFAULT_MAP_ZOOM = 12;

// Realtime refresh interval for polling (ms)
export const REALTIME_REFRESH_MS = 30000;

// ARAI Emission Factors (g/km)
export const EMISSION_FACTORS = {
  car_petrol: {
    idling: { pm25: 0.08, nox: 1.2, co2: 220 },
    congested: { pm25: 0.05, nox: 0.9, co2: 165 },
    free_flow: { pm25: 0.02, nox: 0.4, co2: 95 },
  },
  two_wheeler: {
    idling: { pm25: 0.04, nox: 0.3, co2: 80 },
    congested: { pm25: 0.025, nox: 0.2, co2: 55 },
    free_flow: { pm25: 0.015, nox: 0.1, co2: 35 },
  },
  bus_diesel: {
    idling: { pm25: 0.35, nox: 6.5, co2: 750 },
    congested: { pm25: 0.25, nox: 4.8, co2: 580 },
    free_flow: { pm25: 0.12, nox: 2.1, co2: 320 },
  },
  auto: {
    idling: { pm25: 0.05, nox: 0.7, co2: 90 },
    congested: { pm25: 0.04, nox: 0.6, co2: 82 },
    free_flow: { pm25: 0.02, nox: 0.3, co2: 45 },
  },
  truck: {
    idling: { pm25: 0.45, nox: 8.2, co2: 950 },
    congested: { pm25: 0.32, nox: 6.1, co2: 720 },
    free_flow: { pm25: 0.18, nox: 3.2, co2: 410 },
  },
};

// Delhi Fleet Composition (MoRTH 2023)
export const FLEET_COMPOSITION = {
  car: 0.45,
  two_wheeler: 0.38,
  bus: 0.05,
  auto: 0.08,
  truck: 0.04,
};

// Hourly Traffic Multipliers (peak at hour 18)
export const HOURLY_TRAFFIC_MULTIPLIERS: Record<number, number> = {
  0: 0.08, 1: 0.05, 2: 0.04, 3: 0.04, 4: 0.06, 5: 0.12,
  6: 0.35, 7: 0.75, 8: 0.95, 9: 0.85, 10: 0.65, 11: 0.60,
  12: 0.70, 13: 0.72, 14: 0.65, 15: 0.70, 16: 0.80, 17: 0.95,
  18: 1.00, 19: 0.88, 20: 0.72, 21: 0.55, 22: 0.35, 23: 0.18,
};

// Base vehicle counts per intersection (hour 0 - minimum)
export const BASE_VEHICLE_COUNTS: Record<number, number> = {
  1: 850,  // ITO Crossing
  2: 1200, // Connaught Place
  3: 1500, // Kashmere Gate
  4: 700,  // Nehru Place
  5: 900,  // Lajpat Nagar
  6: 800,  // Karol Bagh
  7: 600,  // Rajouri Garden
  8: 1100, // Dwarka Mor
  9: 500,  // Rohini Sector 3
  10: 950, // Noida Border/DND
  11: 800, // IGI Airport Road
  12: 750, // Mayur Vihar Ph1
};

// GHG Protocol Commute Emission Factors (kg CO2e per passenger-km)
export const COMMUTE_EMISSION_FACTORS: Record<string, number> = {
  car: 0.171,
  bus: 0.089,
  metro: 0.031,
  auto: 0.092,
  wfh: 0.0,
};

// Default commute breakdown for calculator
export const DEFAULT_COMMUTE_BREAKDOWN: CommuteBreakdown[] = [
  { mode: 'car', percentage: 30, emissionFactor: 0.171 },
  { mode: 'bus', percentage: 25, emissionFactor: 0.089 },
  { mode: 'metro', percentage: 30, emissionFactor: 0.031 },
  { mode: 'auto', percentage: 10, emissionFactor: 0.092 },
  { mode: 'wfh', percentage: 5, emissionFactor: 0 },
];

// Working days per year
export const WORKING_DAYS_PER_YEAR = 240;

// AQI Categories
export const AQI_CATEGORIES = [
  { max: 50, label: 'Good', color: '#2d8f5a', description: 'Air quality is satisfactory' },
  { max: 100, label: 'Moderate', color: '#c4941c', description: 'Acceptable, but sensitive groups may experience effects' },
  { max: 150, label: 'Unhealthy for Sensitive', color: '#e08524', description: 'Sensitive groups may experience health effects' },
  { max: 200, label: 'Unhealthy', color: '#b93a2f', description: 'Everyone may experience health effects' },
  { max: 300, label: 'Very Unhealthy', color: '#8b2a6a', description: 'Health warnings of emergency conditions' },
  { max: 500, label: 'Hazardous', color: '#7c1a1a', description: 'Health alert: everyone may experience serious effects' },
];

// Stats for landing page
export const LANDING_STATS = [
  { value: 150000, suffix: 'Cr', label: 'Annual congestion cost to Delhi', prefix: '₹' },
  { value: 150, suffix: '+', label: 'Very Poor AQI days per year', prefix: '' },
  { value: 1300000, suffix: '+', label: 'CCTVs underutilized', prefix: '' },
  { value: 40, suffix: '%', label: 'Potential emission reduction', prefix: '' },
];

// Navigation items
export const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
  { path: '/aqi-map', label: 'AQI Map', icon: 'Map' },
  { path: '/intersections', label: 'Intersections', icon: 'GitCommit' },
  { path: '/signals', label: 'Signals', icon: 'TrafficCone' },
  { path: '/carbon', label: 'Carbon/ESG', icon: 'Leaf', requireEnterprise: true },
];

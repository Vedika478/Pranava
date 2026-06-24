import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Format number with Indian locale
export function formatNumber(num: number, decimals = 0): string {
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
}

// Format currency in Indian Rupees
export function formatCurrency(amount: number, inLakhs = false): string {
  if (inLakhs && amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2)} L`;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

// Format date relative to now
export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  return date.toLocaleDateString('en-IN');
}

// Get AQI category and color
export function getAQICategory(aqi: number): {
  category: 'good' | 'moderate' | 'unhealthy' | 'hazardous';
  color: string;
  label: string;
} {
  if (aqi <= 50) {
    return { category: 'good', color: '#2d8f5a', label: 'Good' };
  } else if (aqi <= 100) {
    return { category: 'moderate', color: '#c4941c', label: 'Moderate' };
  } else if (aqi <= 150) {
    return { category: 'unhealthy', color: '#b93a2f', label: 'Unhealthy' };
  } else {
    return { category: 'hazardous', color: '#7c1a1a', label: 'Hazardous' };
  }
}

// Get congestion state color
export function getCongestionColor(state: 'idling' | 'congested' | 'free_flow'): string {
  switch (state) {
    case 'idling':
      return '#b93a2f'; // Red
    case 'congested':
      return '#c4941c'; // Amber
    case 'free_flow':
      return '#2d8f5a'; // Green
  }
}

// Calculate percentage change
export function calculateChange(current: number, previous: number): {
  percentage: number;
  isIncrease: boolean;
} {
  const diff = current - previous;
  const percentage = previous !== 0 ? (diff / previous) * 100 : 0;
  return {
    percentage: Math.abs(percentage),
    isIncrease: diff >= 0,
  };
}

// Vehicle type display name
export function getVehicleDisplayName(type: string): string {
  const names: Record<string, string> = {
    car: 'Cars',
    two_wheeler: 'Two Wheelers',
    bus: 'Buses',
    auto: 'Auto Rickshaws',
    truck: 'Trucks',
  };
  return names[type] || type;
}

// Commute mode display name
export function getCommuteModeDisplayName(mode: string): string {
  const names: Record<string, string> = {
    car: 'Personal Car',
    bus: 'Bus',
    metro: 'Delhi Metro',
    auto: 'Auto Rickshaw',
    wfh: 'Work From Home',
  };
  return names[mode] || mode;
}

export function getCitizenAQIInfo(aqi: number): {
  label: 'Good' | 'Satisfactory' | 'Moderate' | 'Poor' | 'Very Poor' | 'Severe';
  color: string;
  healthTip: string;
} {
  if (aqi <= 50) {
    return {
      label: 'Good',
      color: '#2d8f5a',
      healthTip: 'Safe for outdoor activity',
    };
  }
  if (aqi <= 100) {
    return {
      label: 'Satisfactory',
      color: '#8bc34a',
      healthTip: 'Safe for most people outdoors',
    };
  }
  if (aqi <= 200) {
    return {
      label: 'Moderate',
      color: '#f4c430',
      healthTip: 'Sensitive people should limit long outdoor activity',
    };
  }
  if (aqi <= 300) {
    return {
      label: 'Poor',
      color: '#e08524',
      healthTip: 'Wear a mask outdoors',
    };
  }
  if (aqi <= 400) {
    return {
      label: 'Very Poor',
      color: '#b93a2f',
      healthTip: 'Avoid going outside',
    };
  }
  return {
    label: 'Severe',
    color: '#7c1a1a',
    healthTip: 'Avoid going outside',
  };
}

export function getCitizenTrafficInfo(
  state: 'idling' | 'congested' | 'free_flow',
  waitTimeMins: number
): {
  label: 'Light' | 'Moderate' | 'Heavy' | 'Standstill';
  emoji: '🟢' | '🟡' | '🔴' | '⛔';
} {
  if (state === 'idling' || waitTimeMins >= 15) {
    return { label: 'Standstill', emoji: '⛔' };
  }

  if (state === 'congested' || waitTimeMins >= 10) {
    return { label: 'Heavy', emoji: '🔴' };
  }

  if (waitTimeMins >= 5) {
    return { label: 'Moderate', emoji: '🟡' };
  }

  return { label: 'Light', emoji: '🟢' };
}

export function getTrafficDelayText(intersectionName: string, waitTimeMins: number): string {
  const level = waitTimeMins <= 5 ? 'moderate' : waitTimeMins <= 10 ? 'heavy' : 'very heavy';
  return `${intersectionName} is ${level} right now — expect ${waitTimeMins} min delay`;
}

// Debounce function
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

// Delhi hourly traffic multipliers
export const HOURLY_TRAFFIC_MULTIPLIERS: Record<number, number> = {
  0: 0.08, 1: 0.05, 2: 0.04, 3: 0.04, 4: 0.06, 5: 0.12,
  6: 0.35, 7: 0.75, 8: 0.95, 9: 0.85, 10: 0.65, 11: 0.60,
  12: 0.70, 13: 0.72, 14: 0.65, 15: 0.70, 16: 0.80, 17: 0.95,
  18: 1.00, 19: 0.88, 20: 0.72, 21: 0.55, 22: 0.35, 23: 0.18,
};

// Fleet composition (MoRTH 2023)
export const FLEET_COMPOSITION: Record<string, number> = {
  car: 0.45,
  two_wheeler: 0.38,
  bus: 0.05,
  auto: 0.08,
  truck: 0.04,
};

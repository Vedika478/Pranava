import { formatHourRange } from './aqiSimulation';

export interface SafeOutingWindow {
  start: number;
  end: number;
  formattedRange: string;
}

/**
 * Find the best safe outing window based on hourly AQI estimates.
 * Scans the next 16 hours from now and returns the first 2-hour block
 * where both hours have AQI < 100. Returns null if no safe window found.
 */
export function getSafeOutingWindow(hourlyAqi: number[]): SafeOutingWindow | null {
  const currentHour = new Date().getHours();
  const lookaheadHours = 16;

  for (let offset = 0; offset <= lookaheadHours; offset++) {
    const currentAQI = hourlyAqi[offset];
    const nextAQI = hourlyAqi[offset + 1];

    if (currentAQI !== undefined && nextAQI !== undefined &&
        currentAQI < 100 && nextAQI < 100) {
      const startHour = (currentHour + offset) % 24;
      const endHour = (startHour + 2) % 24;
      return {
        start: startHour,
        end: endHour,
        formattedRange: formatHourRange(startHour, endHour),
      };
    }
  }

  return null;
}

/**
 * Get the AQI label for a given AQI value
 * Uses CPCB color scale labels
 */
export function getAQILabel(aqi: number): string {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 200) return 'Poor';
  if (aqi <= 300) return 'Unhealthy';
  if (aqi <= 400) return 'Severe';
  return 'Hazardous';
}

/**
 * Get the AQI color for a given AQI value (CPCB scale)
 */
export function getAQIColor(aqi: number): string {
  if (aqi <= 50) return '#00B050';      // Good - Green
  if (aqi <= 100) return '#FFC000';     // Moderate - Yellow
  if (aqi <= 200) return '#FF6600';     // Poor - Orange
  if (aqi <= 300) return '#FF0000';     // Unhealthy - Red
  if (aqi <= 400) return '#7030A0';     // Severe - Purple
  return '#990000';                     // Hazardous - Maroon
}

/**
 * Get health tip based on AQI level
 */
export function getHealthTip(aqi: number): string {
  if (aqi <= 50) return 'Air quality is good. Perfect for outdoor activities.';
  if (aqi <= 100) return 'Air quality is acceptable. Sensitive individuals should limit prolonged exertion.';
  if (aqi <= 200) return 'Wear a mask outdoors. Sensitive groups should avoid prolonged exposure.';
  if (aqi <= 300) return 'Keep windows closed. Avoid outdoor activity.';
  if (aqi <= 400) return 'Health alert: everyone may experience serious effects.';
  return 'Emergency conditions. Avoid all outdoor activity.';
}

// Hourly multipliers (peak hour 18 = 1.0)
const HOURLY_MULTIPLIERS: Record<number, number> = {
  0: 0.08, 1: 0.05, 2: 0.04, 3: 0.04, 4: 0.06, 5: 0.12,
  6: 0.35, 7: 0.75, 8: 0.95, 9: 0.85, 10: 0.65, 11: 0.60,
  12: 0.70, 13: 0.72, 14: 0.65, 15: 0.70, 16: 0.80, 17: 0.95,
  18: 1.00, 19: 0.88, 20: 0.72, 21: 0.55, 22: 0.35, 23: 0.18,
};

/**
 * Generate hourly AQI estimates for the next 24 hours
 * Takes current real AQI from OpenAQ and applies hourly multipliers
 */
export function generateHourlyAQIEstimates(currentAQI: number): number[] {
  const currentHour = new Date().getHours();
  const estimates: number[] = [];

  for (let i = 0; i < 24; i++) {
    const hour = (currentHour + i) % 24;
    const multiplier = HOURLY_MULTIPLIERS[hour];

    // Scale AQI by multiplier with some randomness (+/- 10%)
    const randomFactor = 0.9 + Math.random() * 0.2;
    const estimatedAQI = Math.round(currentAQI * multiplier * randomFactor);

    // Ensure minimum AQI of 20
    estimates.push(Math.max(20, estimatedAQI));
  }

  return estimates;
}

/**
 * Get the AQI estimate for a specific hour (0-23)
 */
export function getAQIForHour(estimates: number[], targetHour: number): number {
  const currentHour = new Date().getHours();
  const hourOffset = (targetHour - currentHour + 24) % 24;
  return estimates[hourOffset] ?? estimates[0];
}

/**
 * Format hour for display (e.g., "6 AM", "8 PM")
 */
export function formatHour(hour: number): string {
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${displayHour} ${period}`;
}

/**
 * Format hour range for display (e.g., "6 AM – 8 AM")
 */
export function formatHourRange(startHour: number, endHour: number): string {
  return `${formatHour(startHour)} – ${formatHour(endHour)}`;
}

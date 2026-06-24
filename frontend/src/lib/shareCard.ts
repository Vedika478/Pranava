import { getAQIColor } from './safeOutingWindow';

export interface ShareCardData {
  aqiValue: number;
  label: string;
  area: string;
  tip: string;
}

/**
 * Generate a shareable image card for WhatsApp using Canvas API
 * Canvas size: 1080x1080px (square, WhatsApp-optimal)
 */
export async function generateShareImage(data: ShareCardData): Promise<string> {
  const { aqiValue, label, area, tip } = data;
  const bgColor = getAQIColor(aqiValue);

  // Create canvas
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Failed to get canvas context');
  }

  // Fill background with AQI color
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 1080, 1080);

  // Add gradient overlay for depth
  const gradient = ctx.createLinearGradient(0, 0, 0, 1080);
  gradient.addColorStop(0, 'rgba(255,255,255,0.1)');
  gradient.addColorStop(1, 'rgba(0,0,0,0.2)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1080, 1080);

  // Top: "Pranava" wordmark - 48px
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = 'bold 48px Sora, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Pranava', 540, 120);

  // Center: AQI number - 200px bold
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 200px Sora, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(aqiValue.toString(), 540, 480);

  // Below number: AQI label - 64px
  ctx.font = '600 64px Sora, Arial, sans-serif';
  ctx.fillText(label, 540, 580);

  // Area name - 36px
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = '400 36px Noto Sans, Arial, sans-serif';
  ctx.fillText(area, 540, 680);

  // Bottom tip - 32px
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = '400 32px Noto Sans, Arial, sans-serif';
  ctx.fillText(tip, 540, 820);

  // Bottom-right: watermark - 24px
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.font = '300 24px Sora, Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('pranava.in', 1020, 1020);

  // Return data URL
  return canvas.toDataURL('image/png');
}

/**
 * Convert data URL to File object for Web Share API
 */
export function dataURLToFile(dataUrl: string, filename: string): File {
  const arr = dataUrl.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/png';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);

  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }

  return new File([u8arr], filename, { type: mime });
}

/**
 * Get share text for WhatsApp
 */
export function getShareText(aqiValue: number, label: string): string {
  return `Delhi air is ${label} today (AQI ${aqiValue}). Check pranava.in for live updates.`;
}

/**
 * Get health tip based on AQI
 */
export function getHealthTipForShare(aqi: number): string {
  if (aqi <= 50) return 'Enjoy the fresh air today!';
  if (aqi <= 100) return 'Air quality is acceptable.';
  if (aqi <= 200) return 'Wear a mask outdoors.';
  if (aqi <= 300) return 'Avoid prolonged outdoor exposure.';
  if (aqi <= 400) return 'Stay indoors if possible.';
  return 'Health alert: stay indoors!';
}

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Intersection } from '@/types';
import { DELHI_CENTER, DEFAULT_MAP_ZOOM } from '@/lib/constants';
import { getAQICategory, getCongestionColor } from '@/lib/utils';

// Custom colored icon based on AQI
function createAQIIcon(aqi: number) {
  const { color } = getAQICategory(aqi);

  return new Icon({
    iconUrl: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
        <circle cx="12" cy="12" r="10" fill="${color}" stroke="white" stroke-width="2"/>
        <text x="12" y="16" text-anchor="middle" fill="white" font-size="8" font-weight="bold">${Math.round(aqi)}</text>
      </svg>
    `)}`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12],
  });
}

// Map style update component
function MapStyle({ dark }: { dark?: boolean }) {
  const map = useMap();

  useEffect(() => {
    // This would typically change the tile layer
    // For now, we're using the dark theme tiles
  }, [map, dark]);

  return null;
}

interface MapComponentProps {
  intersections: Intersection[];
  height?: string;
  dark?: boolean;
  selectedIntersection?: Intersection | null;
  onMarkerClick?: (intersection: Intersection) => void;
  showPopup?: boolean;
}

export default function MapComponent({
  intersections,
  height = '400px',
  dark = true,
  selectedIntersection: _selectedIntersection,
  onMarkerClick,
  showPopup = true,
}: MapComponentProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div style={{ height }} className="bg-surface-container-high rounded-lg animate-pulse" />;
  }

  // Dark-themed tile URL (CartoDB Dark Matter)
  const tileUrl = dark
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

  return (
    <MapContainer
      center={[DELHI_CENTER.lat, DELHI_CENTER.lng]}
      zoom={DEFAULT_MAP_ZOOM}
      scrollWheelZoom={false}
      style={{ height, borderRadius: '0.75rem' }}
      className="z-0"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url={tileUrl}
      />

      <MapStyle dark={dark} />

      {intersections.map((intersection) => {
        return (
          <Marker
            key={intersection.id}
            position={[intersection.lat, intersection.lng]}
            icon={createAQIIcon(intersection.currentAQI)}
            eventHandlers={{
              click: () => onMarkerClick?.(intersection),
            }}
          >
            {showPopup && (
              <Popup>
                <div className="p-2 min-w-[200px]">
                  <h3 className="font-display font-bold text-on-surface mb-2">
                    {intersection.name}
                  </h3>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-body-sm text-on-surface-variant">AQI</span>
                      <span
                        className="font-semibold"
                        style={{ color: getAQICategory(intersection.currentAQI).color }}
                      >
                        {intersection.currentAQI}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-body-sm text-on-surface-variant">Status</span>
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: getCongestionColor(intersection.congestionState) }}
                        />
                        <span className="text-body-sm capitalize">
                          {intersection.congestionState.replace('_', ' ')}
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-body-sm text-on-surface-variant">Wait Time</span>
                      <span className="text-body-sm font-medium">
                        {intersection.estimatedWaitTime} min
                      </span>
                    </div>
                  </div>
                </div>
              </Popup>
            )}
          </Marker>
        );
      })}
    </MapContainer>
  );
}

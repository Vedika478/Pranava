import httpx
from datetime import datetime, timedelta
from typing import Optional, List, Dict, Any
from app.config import settings


class OpenAQService:
    BASE_URL = settings.OPENAQ_API_URL

    @staticmethod
    async def fetch_delhi_stations(limit: int = 20) -> List[Dict[str, Any]]:
        """Fetch monitoring stations in Delhi."""
        async with httpx.AsyncClient() as client:
            try:
                response = await client.get(
                    f"{OpenAQService.BASE_URL}/locations",
                    params={
                        "city": "Delhi",
                        "country": "IN",
                        "limit": limit,
                    },
                    timeout=30.0,
                )
                response.raise_for_status()
                data = response.json()
                return data.get("results", [])
            except Exception as e:
                print(f"Error fetching stations: {e}")
                return []

    @staticmethod
    async def fetch_latest_measurements(location_id: int) -> Optional[Dict[str, Any]]:
        """Fetch latest PM2.5 measurement for a location."""
        async with httpx.AsyncClient() as client:
            try:
                response = await client.get(
                    f"{OpenAQService.BASE_URL}/measurements",
                    params={
                        "location_id": location_id,
                        "parameter": "pm25",
                        "limit": 1,
                        "sort_desc": "datetime",
                    },
                    timeout=30.0,
                )
                response.raise_for_status()
                data = response.json()
                results = data.get("results", [])
                return results[0] if results else None
            except Exception as e:
                print(f"Error fetching measurements: {e}")
                return None

    @staticmethod
    async def get_delhi_aqi_summary() -> List[Dict[str, Any]]:
        """Get a summary of Delhi AQI from multiple stations."""
        stations = await OpenAQService.fetch_delhi_stations(limit=10)

        results = []
        for station in stations:
            try:
                location_id = station.get("id")
                name = station.get("name", "Unknown")
                coordinates = station.get("coordinates", {})

                # Get latest PM2.5 reading
                measurement = await OpenAQService.fetch_latest_measurements(location_id)

                if measurement:
                    pm25 = measurement.get("value", 0)
                    # Simple AQI calculation from PM2.5
                    # AQI = (PM2.5 / 25) * 100 (rough approximation)
                    aqi = min(int(pm25 * 4), 500)  # Cap at 500

                    results.append({
                        "station": name,
                        "location": station.get("locality", "Delhi"),
                        "aqi": aqi,
                        "pm25": pm25,
                        "pm10": None,  # Would need separate query
                        "no2": None,
                        "o3": None,
                        "lat": coordinates.get("latitude"),
                        "lng": coordinates.get("longitude"),
                        "timestamp": measurement.get("datetime"),
                    })
            except Exception as e:
                print(f"Error processing station {station.get('id')}: {e}")
                continue

        return results

    @staticmethod
    def generate_mock_delhi_aqi() -> List[Dict[str, Any]]:
        """Generate realistic Delhi AQI data as fallback."""
        import random

        stations = [
            {"name": "Punjabi Bagh", "aqi_range": (120, 180)},
            {"name": "RK Puram", "aqi_range": (100, 160)},
            {"name": "Anand Vihar", "aqi_range": (150, 250)},
            {"name": "Mandir Marg", "aqi_range": (90, 140)},
            {"name": "ITO", "aqi_range": (110, 170)},
        ]

        results = []
        for station in stations:
            aqi = random.randint(*station["aqi_range"])
            pm25 = round(aqi / 4, 1)

            results.append({
                "station": station["name"],
                "location": "Delhi",
                "aqi": aqi,
                "pm25": pm25,
                "pm10": round(pm25 * 1.5, 1),
                "no2": round(random.uniform(30, 80), 1),
                "o3": round(random.uniform(40, 100), 1),
                "lat": 28.6 + random.uniform(-0.1, 0.1),
                "lng": 77.2 + random.uniform(-0.1, 0.1),
                "timestamp": datetime.utcnow().isoformat(),
            })

        return results


openaq_service = OpenAQService()

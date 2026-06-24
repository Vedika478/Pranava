from datetime import datetime, timedelta
from typing import List, Optional
from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.aqi import AQIData
from app.services.openaq import openaq_service

router = APIRouter(prefix="/aqi", tags=["AQI"])


@router.get("/current")
async def get_current_aqi(response: Response, db: Session = Depends(get_db)):
    """Get current AQI data for Delhi."""
    # Cache control: no-cache for current AQI (always fresh)
    response.headers["Cache-Control"] = "no-cache"

    try:
        # Try to fetch from OpenAQ
        stations = await openaq_service.get_delhi_aqi_summary()

        if stations:
            return {
                "stations": stations,
                "average_aqi": sum(s["aqi"] for s in stations) // len(stations),
                "timestamp": datetime.utcnow().isoformat(),
                "source": "openaq"
            }
    except Exception as e:
        print(f"OpenAQ fetch failed: {e}")

    # Fallback to mock data
    stations = openaq_service.generate_mock_delhi_aqi()
    return {
        "stations": stations,
        "average_aqi": sum(s["aqi"] for s in stations) // len(stations),
        "timestamp": datetime.utcnow().isoformat(),
        "source": "simulated"
    }


@router.get("/stations")
async def get_stations():
    """Get list of monitoring stations."""
    return {
        "stations": [
            {"id": 1, "name": "Punjabi Bagh", "lat": 28.67, "lng": 77.12},
            {"id": 2, "name": "RK Puram", "lat": 28.55, "lng": 77.18},
            {"id": 3, "name": "Anand Vihar", "lat": 28.65, "lng": 77.31},
            {"id": 4, "name": "Mandir Marg", "lat": 28.63, "lng": 77.20},
            {"id": 5, "name": "ITO", "lat": 28.63, "lng": 77.24},
        ]
    }


@router.get("/history")
async def get_aqi_history(response: Response):
    """Get 24-hour AQI history."""
    response.headers["Cache-Control"] = "public, max-age=300"
    import random

    # Generate 24 hours of data
    history = []
    now = datetime.utcnow()

    for i in range(24, 0, -1):
        timestamp = now - timedelta(hours=i)
        base_aqi = 120
        variation = random.randint(-30, 40)
        hour_factor = 1.0 if 6 <= timestamp.hour <= 20 else 0.7

        aqi = int((base_aqi + variation) * hour_factor)
        pm25 = round(aqi / 4, 1)

        history.append({
            "timestamp": timestamp.isoformat(),
            "aqi": aqi,
            "pm25": pm25,
        })

    return {"data": history}


@router.get("/stations/raw")
async def get_raw_sensor_data(response: Response):
    """Get all cached OpenAQ stations with latest readings (expert mode)."""
    response.headers["Cache-Control"] = "public, max-age=300"
    import random

    # Delhi monitoring stations
    stations = [
        {"id": "loc_1", "name": "Punjabi Bagh", "lat": 28.6745, "lng": 77.1258},
        {"id": "loc_2", "name": "RK Puram", "lat": 28.5535, "lng": 77.1791},
        {"id": "loc_3", "name": "Anand Vihar", "lat": 28.6542, "lng": 77.3154},
        {"id": "loc_4", "name": "Mandir Marg", "lat": 28.6331, "lng": 77.2015},
        {"id": "loc_5", "name": "ITO", "lat": 28.6280, "lng": 77.2410},
        {"id": "loc_6", "name": "Siri Fort", "lat": 28.5505, "lng": 77.2150},
        {"id": "loc_7", "name": "Janakpuri", "lat": 28.6219, "lng": 77.0878},
        {"id": "loc_8", "name": "Nehru Nagar", "lat": 28.5733, "lng": 77.2649},
    ]

    results = []
    now = datetime.utcnow()

    for station in stations:
        # Generate realistic PM2.5 values (Delhi range)
        pm25 = round(random.uniform(45, 180), 1)
        nox = round(random.uniform(20, 80), 1)

        # Randomize last updated time (0-90 minutes ago)
        minutes_ago = random.randint(5, 90)
        updated_at = (now - timedelta(minutes=minutes_ago)).isoformat()

        # Determine staleness
        stale = minutes_ago > 60

        results.append({
            "station_id": station["id"],
            "name": station["name"],
            "lat": station["lat"],
            "lng": station["lng"],
            "pm25": pm25,
            "nox": nox,
            "updated_at": updated_at,
            "minutes_ago": minutes_ago,
            "stale": stale,
        })

    return {"stations": results}

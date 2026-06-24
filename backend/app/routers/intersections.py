from datetime import datetime
from typing import List
from fastapi import APIRouter, Depends, HTTPException, Response

from app.services.emissions import emission_calculator
from app.routers.auth import get_current_user
from app.models.user import User

router = APIRouter(prefix="/intersections", tags=["Intersections"])

# Delhi intersections data
DELHI_INTERSECTIONS = [
    {"id": 1, "name": "ITO Crossing", "lat": 28.6289, "lng": 77.2400, "type": "major", "base_count": 850},
    {"id": 2, "name": "Connaught Place", "lat": 28.6315, "lng": 77.2167, "type": "commercial", "base_count": 1200},
    {"id": 3, "name": "Kashmere Gate", "lat": 28.6667, "lng": 77.2278, "type": "transit", "base_count": 1500},
    {"id": 4, "name": "Nehru Place", "lat": 28.5491, "lng": 77.2527, "type": "commercial", "base_count": 700},
    {"id": 5, "name": "Lajpat Nagar", "lat": 28.5700, "lng": 77.2434, "type": "mixed", "base_count": 900},
    {"id": 6, "name": "Karol Bagh", "lat": 28.6529, "lng": 77.1908, "type": "mixed", "base_count": 800},
    {"id": 7, "name": "Rajouri Garden", "lat": 28.6464, "lng": 77.1190, "type": "residential", "base_count": 600},
    {"id": 8, "name": "Dwarka Mor", "lat": 28.5952, "lng": 77.0588, "type": "transit", "base_count": 1100},
    {"id": 9, "name": "Rohini Sector 3", "lat": 28.7147, "lng": 77.1127, "type": "residential", "base_count": 500},
    {"id": 10, "name": "Noida Border/DND", "lat": 28.5562, "lng": 77.3310, "type": "highway", "base_count": 950},
    {"id": 11, "name": "IGI Airport Road", "lat": 28.5562, "lng": 77.0921, "type": "highway", "base_count": 800},
    {"id": 12, "name": "Mayur Vihar Ph1", "lat": 28.6064, "lng": 77.2952, "type": "mixed", "base_count": 750},
]


def get_congestion_state(hour: int, base_count: int) -> str:
    """Determine congestion state based on hour and intersection density."""
    import random

    density = min(base_count / 1500, 1.0)
    if 8 <= hour <= 10 or 17 <= hour <= 20:
        weights = {
            "congested": 0.55 + (0.25 * density),
            "idling": 0.25 - (0.10 * density),
            "free_flow": 0.20 - (0.15 * density),
        }
    elif 0 <= hour <= 5:
        weights = {
            "idling": 0.55 + (0.20 * density),
            "free_flow": 0.30 - (0.20 * density),
            "congested": 0.15,
        }
    else:
        weights = {
            "free_flow": 0.50 - (0.15 * density),
            "congested": 0.30 + (0.15 * density),
            "idling": 0.20,
        }

    total = sum(max(v, 0.0) for v in weights.values())
    roll = random.uniform(0, total)
    cumulative = 0.0
    for state, weight in weights.items():
        cumulative += max(weight, 0.0)
        if roll <= cumulative:
            return state

    return "free_flow"


def calculate_wait_time(congestion_state: str, base_count: int) -> int:
    """Calculate estimated wait time in minutes."""
    import random

    base_wait = {
        "idling": 2,
        "congested": 8,
        "free_flow": 1,
    }

    # Scale by traffic volume
    volume_factor = min(base_count / 1000, 2.0)

    return int(base_wait[congestion_state] * volume_factor * random.uniform(0.8, 1.2))


@router.get("")
async def get_intersections(response: Response, current_user: User = Depends(get_current_user)):
    """Get all intersections with current data."""
    response.headers["Cache-Control"] = "no-store"
    import random

    current_hour = datetime.utcnow().hour

    intersections = []
    for intersection in DELHI_INTERSECTIONS:
        congestion_state = get_congestion_state(current_hour, intersection["base_count"])

        # Calculate current AQI based on emissions
        emissions = emission_calculator.calculate_intersection_emissions(
            intersection["id"],
            current_hour,
            congestion_state
        )

        # Base AQI around 120, add emissions contribution
        base_aqi = 100 + random.randint(-20, 30)
        traffic_aqi = emission_calculator.estimate_aqi_from_emissions(
            base_aqi,
            emissions["total_emissions"]["pm25"],
            intersection_density=intersection["base_count"] / 1000
        )

        # Distribute by fleet composition
        vehicles = []
        from app.services.emissions import FLEET_COMPOSITION

        for vtype, percentage in FLEET_COMPOSITION.items():
            count = int(emissions["total_vehicles"] * percentage)
            vehicles.append({
                "type": vtype,
                "count": count,
                "percentage": round(percentage * 100, 1)
            })

        intersections.append({
            **intersection,
            "currentAQI": traffic_aqi,
            "congestionState": congestion_state,
            "estimatedWaitTime": calculate_wait_time(congestion_state, intersection["base_count"]),
            "vehicles": vehicles,
            "totalVehicles": emissions["total_vehicles"],
            "emissions": emissions["total_emissions"],
            "lastUpdated": datetime.utcnow().isoformat(),
        })

    return {"intersections": intersections}


def get_aqi_label(aqi: float) -> str:
    """Get AQI category label."""
    if aqi <= 50:
        return "Good"
    elif aqi <= 100:
        return "Moderate"
    elif aqi <= 200:
        return "Poor"
    elif aqi <= 300:
        return "Unhealthy"
    elif aqi <= 400:
        return "Severe"
    else:
        return "Hazardous"


@router.get("/heat-rank")
async def get_heat_rank(response: Response):
    """Get top 5 intersections by composite score (congestion + AQI)."""
    response.headers["Cache-Control"] = "no-store"
    import random

    current_hour = datetime.utcnow().hour

    # Calculate composite scores for all intersections
    ranked = []
    for idx, intersection in enumerate(DELHI_INTERSECTIONS):
        # Generate random congestion percentage (20-95%)
        congestion_pct = random.randint(20, 95)

        # Generate AQI estimate based on base traffic count
        base_aqi = 100 + (intersection["base_count"] / 50) + random.randint(-20, 30)
        aqi_estimate = round(base_aqi)

        # Normalize AQI (0-1 scale, cap at 500)
        aqi_normalized = min(aqi_estimate / 500, 1.0)

        # Calculate composite score: 50% congestion + 50% AQI
        composite_score = round((congestion_pct / 100 * 0.5 + aqi_normalized * 0.5) * 100, 1)

        ranked.append({
            "id": intersection["id"],
            "name": intersection["name"],
            "congestion_pct": congestion_pct,
            "aqi_estimate": aqi_estimate,
            "composite_score": composite_score,
            "label": get_aqi_label(aqi_estimate),
        })

    # Sort by composite score (descending) and assign ranks
    ranked.sort(key=lambda x: x["composite_score"], reverse=True)
    for i, item in enumerate(ranked[:5], 1):
        item["rank"] = i

    return {"intersections": ranked[:5], "generated_at": datetime.utcnow().isoformat()}


@router.get("/{intersection_id}")
async def get_intersection_detail(
    intersection_id: int,
    current_user: User = Depends(get_current_user)
):
    """Get detailed data for a specific intersection."""
    intersection = next(
        (i for i in DELHI_INTERSECTIONS if i["id"] == intersection_id),
        None
    )

    if not intersection:
        raise HTTPException(status_code=404, detail="Intersection not found")

    current_hour = datetime.utcnow().hour
    congestion_state = get_congestion_state(current_hour, intersection["base_count"])

    # Calculate emissions for all states
    emissions = emission_calculator.calculate_intersection_emissions(
        intersection_id, current_hour, congestion_state
    )

    # Generate 24-hour trend
    import random
    aqi_trend = []
    for hour in range(24):
        state = get_congestion_state(hour, intersection["base_count"])
        hourly_emissions = emission_calculator.calculate_intersection_emissions(
            intersection_id, hour, state
        )
        base_aqi = 100 + random.randint(-15, 25)
        aqi = emission_calculator.estimate_aqi_from_emissions(
            base_aqi, hourly_emissions["total_emissions"]["pm25"]
        )
        aqi_trend.append({
            "hour": hour,
            "aqi": aqi,
            "pm25": round(aqi / 4, 1),
            "congestion": state,
        })

    # Hourly traffic
    from app.services.emissions import HOURLY_TRAFFIC_MULTIPLIERS
    hourly_traffic = [
        {"hour": h, "volume": int(intersection["base_count"] * m)}
        for h, m in HOURLY_TRAFFIC_MULTIPLIERS.items()
    ]

    return {
        **intersection,
        "currentAQI": aqi_trend[current_hour]["aqi"],
        "congestionState": congestion_state,
        "estimatedWaitTime": calculate_wait_time(congestion_state, intersection["base_count"]),
        "emissions": emissions,
        "aqiTrend": aqi_trend,
        "hourlyTraffic": hourly_traffic,
        "lastUpdated": datetime.utcnow().isoformat(),
    }

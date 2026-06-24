from datetime import datetime
from fastapi import APIRouter, Depends, Response
from pydantic import BaseModel
from typing import List

from app.routers.auth import get_current_user
from app.models.user import User
from app.services.emissions import HOURLY_TRAFFIC_MULTIPLIERS, BASE_VEHICLE_COUNTS

router = APIRouter(prefix="/signals", tags=["Signal Optimization"])


class SignalTiming(BaseModel):
    red: int
    green: int
    yellow: int


class SignalComparison(BaseModel):
    intersection: str
    current: dict
    optimized: dict


# Signal timing calculations
FIXED_CYCLE_TIME = 120  # seconds
OPTIMIZED_CYCLE_TIME = 90  # seconds


def calculate_wait_time(cycle_time: int, approach_ratio: float = 0.25) -> float:
    """Calculate average wait time based on cycle time."""
    # Average wait is roughly half the cycle time weighted by approach ratio
    return (cycle_time * approach_ratio) / 2


def calculate_idle_emissions(wait_time_minutes: float, vehicles_per_hour: int) -> dict:
    """Calculate idle emissions based on wait time."""
    # Simplified calculation
    pm25 = wait_time_minutes * vehicles_per_hour * 0.001
    nox = wait_time_minutes * vehicles_per_hour * 0.015
    co2 = wait_time_minutes * vehicles_per_hour * 1.5

    return {
        "pm25": round(pm25, 2),
        "nox": round(nox, 2),
        "co2": round(co2, 2),
    }


def clamp(value: int, low: int, high: int) -> int:
    return max(low, min(high, value))


@router.get("/compare")
async def get_signal_comparison(response: Response, current_user: User = Depends(get_current_user)):
    """Get before/after signal timing comparison."""
    response.headers["Cache-Control"] = "no-store"
    response.headers["Pragma"] = "no-cache"
    response.headers["Expires"] = "0"

    import random
    now = datetime.utcnow()
    current_hour = now.hour
    multiplier = HOURLY_TRAFFIC_MULTIPLIERS.get(current_hour, 0.6)
    time_bucket = int(now.timestamp() // 30)

    intersections = [
        {"id": 1, "name": "ITO Crossing"},
        {"id": 2, "name": "Connaught Place"},
        {"id": 3, "name": "Kashmere Gate"},
        {"id": 4, "name": "Nehru Place"},
    ]

    comparisons = []
    for intersection in intersections:
        rng = random.Random((intersection["id"] * 10007) + time_bucket)
        base_count = BASE_VEHICLE_COUNTS.get(intersection["id"], 900)
        traffic_variation = rng.uniform(0.75, 1.35)
        traffic = int(base_count * multiplier * traffic_variation)

        approach_ratio = min(0.18 + (traffic / 6500) + rng.uniform(-0.02, 0.04), 0.5)
        intersection_offset = (intersection["id"] % 3 - 1) * 6
        fixed_cycle = clamp(int(105 + (traffic / 1800) * 35 + rng.randint(-12, 12) + intersection_offset), 85, 160)
        optimized_cycle = clamp(int(fixed_cycle * rng.uniform(0.6, 0.82)) - (intersection["id"] % 2) * 3, 55, 125)

        # Fixed timing (current)
        current_wait = calculate_wait_time(fixed_cycle, approach_ratio)
        current_idle = calculate_idle_emissions(current_wait, traffic)

        # Adaptive/optimized timing
        optimized_wait = calculate_wait_time(optimized_cycle, approach_ratio)
        optimized_idle = calculate_idle_emissions(optimized_wait, traffic)

        time_savings = ((current_wait - optimized_wait) / current_wait) * 100
        emission_savings = {
            "pm25": round(current_idle["pm25"] - optimized_idle["pm25"], 2),
            "nox": round(current_idle["nox"] - optimized_idle["nox"], 2),
            "co2": round(current_idle["co2"] - optimized_idle["co2"], 2),
        }

        comparisons.append({
            "intersection": intersection["name"],
            "trafficPerHour": traffic,
            "current": {
                "cycleTime": fixed_cycle,
                "avgWaitTime": round(current_wait, 1),
                "idleEmissions": current_idle,
            },
            "optimized": {
                "cycleTime": optimized_cycle,
                "avgWaitTime": round(optimized_wait, 1),
                "idleEmissions": optimized_idle,
                "timeSavings": round(time_savings, 1),
                "emissionSavings": emission_savings,
            },
        })

    # Calculate city-wide totals
    total_current_wait = sum(c["current"]["avgWaitTime"] for c in comparisons)
    total_optimized_wait = sum(c["optimized"]["avgWaitTime"] for c in comparisons)
    total_time_savings = ((total_current_wait - total_optimized_wait) / total_current_wait) * 100

    total_emission_savings = {
        "pm25": round(sum(c["optimized"]["emissionSavings"]["pm25"] for c in comparisons), 2),
        "nox": round(sum(c["optimized"]["emissionSavings"]["nox"] for c in comparisons), 2),
        "co2": round(sum(c["optimized"]["emissionSavings"]["co2"] for c in comparisons), 2),
    }

    return {
        "comparisons": comparisons,
        "generated_at": now.isoformat(),
        "summary": {
            "intersectionsOptimized": len(comparisons),
            "avgTimeSavings": round(total_time_savings, 1),
            "dailyEmissionSavings": total_emission_savings,
            "annualCO2SavingsTons": round(total_emission_savings["co2"] * 365 / 1000, 1),
        }
    }


@router.get("/optimization-potential")
async def get_optimization_potential(current_user: User = Depends(get_current_user)):
    """Get city-wide optimization potential."""

    return {
        "current": {
            "avgSignalCycleTime": 120,
            "fixedTimingPercentage": 95,
            "avgWaitTimeMinutes": 4.5,
        },
        "optimized": {
            "avgSignalCycleTime": 90,
            "adaptiveTimingPercentage": 100,
            "avgWaitTimeMinutes": 2.8,
        },
        "savings": {
            "waitTimeReductionPercent": 38,
            "fuelSavingsLitersPerDay": 12500,
            "co2ReductionTonsPerYear": 1825,
            "costSavingsCroresPerYear": 45.6,
        },
        "implementation": {
            "estimatedCostCrores": 50,
            "paybackPeriodYears": 1.1,
            "cctvUtilization": "13 lakh cameras",
            "coveragePercentage": 85,
        }
    }

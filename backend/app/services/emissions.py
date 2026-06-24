from typing import Dict, Literal
from dataclasses import dataclass

# ARAI Emission Factors (g/km)
EMISSION_FACTORS = {
    "car_petrol": {
        "idling": {"pm25": 0.08, "nox": 1.2, "co2": 220},
        "congested": {"pm25": 0.05, "nox": 0.9, "co2": 165},
        "free_flow": {"pm25": 0.02, "nox": 0.4, "co2": 95},
    },
    "two_wheeler": {
        "idling": {"pm25": 0.04, "nox": 0.3, "co2": 80},
        "congested": {"pm25": 0.025, "nox": 0.2, "co2": 55},
        "free_flow": {"pm25": 0.015, "nox": 0.1, "co2": 35},
    },
    "bus_diesel": {
        "idling": {"pm25": 0.35, "nox": 6.5, "co2": 750},
        "congested": {"pm25": 0.25, "nox": 4.8, "co2": 580},
        "free_flow": {"pm25": 0.12, "nox": 2.1, "co2": 320},
    },
    "auto": {
        "idling": {"pm25": 0.05, "nox": 0.7, "co2": 90},
        "congested": {"pm25": 0.04, "nox": 0.6, "co2": 82},
        "free_flow": {"pm25": 0.02, "nox": 0.3, "co2": 45},
    },
    "truck": {
        "idling": {"pm25": 0.45, "nox": 8.2, "co2": 950},
        "congested": {"pm25": 0.32, "nox": 6.1, "co2": 720},
        "free_flow": {"pm25": 0.18, "nox": 3.2, "co2": 410},
    },
}

# Fleet composition (MoRTH 2023)
FLEET_COMPOSITION = {
    "car": 0.45,
    "two_wheeler": 0.38,
    "bus": 0.05,
    "auto": 0.08,
    "truck": 0.04,
}

# Hourly traffic multipliers (peak at hour 18)
HOURLY_TRAFFIC_MULTIPLIERS = {
    0: 0.08, 1: 0.05, 2: 0.04, 3: 0.04, 4: 0.06, 5: 0.12,
    6: 0.35, 7: 0.75, 8: 0.95, 9: 0.85, 10: 0.65, 11: 0.60,
    12: 0.70, 13: 0.72, 14: 0.65, 15: 0.70, 16: 0.80, 17: 0.95,
    18: 1.00, 19: 0.88, 20: 0.72, 21: 0.55, 22: 0.35, 23: 0.18,
}

# Base vehicle counts per intersection
BASE_VEHICLE_COUNTS = {
    1: 850, 2: 1200, 3: 1500, 4: 700, 5: 900, 6: 800,
    7: 600, 8: 1100, 9: 500, 10: 950, 11: 800, 12: 750,
}


@dataclass
class EmissionResult:
    pm25: float
    nox: float
    co2: float


class EmissionCalculator:
    @staticmethod
    def get_emission_factor(
        vehicle_type: str,
        state: Literal["idling", "congested", "free_flow"]
    ) -> Dict[str, float]:
        """Get emission factors for a vehicle type and congestion state."""

        # Map vehicle types to factor keys
        type_map = {
            "car": "car_petrol",
            "two_wheeler": "two_wheeler",
            "bus": "bus_diesel",
            "auto": "auto",
            "truck": "truck",
        }

        factor_key = type_map.get(vehicle_type, "car_petrol")
        return EMISSION_FACTORS[factor_key][state]

    @staticmethod
    def calculate_intersection_emissions(
        intersection_id: int,
        hour: int,
        congestion_state: Literal["idling", "congested", "free_flow"]
    ) -> Dict:
        """Calculate emissions for an intersection at a given hour."""
        import random

        base_count = BASE_VEHICLE_COUNTS.get(intersection_id, 800)
        multiplier = HOURLY_TRAFFIC_MULTIPLIERS.get(hour, 0.5)

        # Add some randomness
        random_factor = random.uniform(0.9, 1.1)
        total_vehicles = int(base_count * multiplier * random_factor)

        # Distribute by fleet composition
        vehicles = {}
        for vtype, percentage in FLEET_COMPOSITION.items():
            count = int(total_vehicles * percentage)
            vehicles[vtype] = count

        # Calculate emissions per vehicle type
        emissions_by_type = {}
        total_emissions = {"pm25": 0.0, "nox": 0.0, "co2": 0.0}

        for vtype, count in vehicles.items():
            factors = EmissionCalculator.get_emission_factor(vtype, congestion_state)

            # Assume average trip through intersection is 0.5 km
            distance = 0.5

            pm25 = count * factors["pm25"] * distance
            nox = count * factors["nox"] * distance
            co2 = count * factors["co2"] * distance

            emissions_by_type[vtype] = {
                "count": count,
                "pm25": round(pm25, 2),
                "nox": round(nox, 2),
                "co2": round(co2, 2),
            }

            total_emissions["pm25"] += pm25
            total_emissions["nox"] += nox
            total_emissions["co2"] += co2

        # Calculate idle portion (higher emissions when idling)
        idle_percentage = 0.4 if congestion_state == "idling" else 0.15

        return {
            "total_vehicles": total_vehicles,
            "hour": hour,
            "congestion_state": congestion_state,
            "idle_percentage": idle_percentage,
            "vehicles": vehicles,
            "emissions_by_type": emissions_by_type,
            "total_emissions": {
                "pm25": round(total_emissions["pm25"], 2),
                "nox": round(total_emissions["nox"], 2),
                "co2": round(total_emissions["co2"], 2),
            },
        }

    @staticmethod
    def estimate_aqi_from_emissions(
        base_aqi: int,
        pm25_emissions: float,
        intersection_density: float = 1.0
    ) -> int:
        """Estimate hyperlocal AQI based on traffic emissions."""
        # Simple model: emissions add to base AQI
        # PM2.5 emissions in grams per hour, scaled by intersection density
        emission_factor = pm25_emissions * intersection_density * 0.1
        estimated_aqi = int(base_aqi + emission_factor)
        return min(estimated_aqi, 500)  # Cap at 500


emission_calculator = EmissionCalculator()

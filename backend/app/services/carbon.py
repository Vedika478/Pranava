from typing import List, Dict
from dataclasses import dataclass

# GHG Protocol Scope 3 Category 7 Emission Factors (kg CO2e per passenger-km)
COMMUTE_EMISSION_FACTORS = {
    "car": 0.171,
    "bus": 0.089,
    "metro": 0.031,
    "auto": 0.092,
    "wfh": 0.0,
}

WORKING_DAYS_PER_YEAR = 240


@dataclass
class CommuteBreakdown:
    mode: str
    percentage: float
    emission_factor: float


@dataclass
class CarbonResult:
    total_annual_co2e: float
    breakdown: List[Dict]
    per_employee_co2e: float


class CarbonCalculator:
    @staticmethod
    def calculate_scope3_category7(
        employee_count: int,
        avg_commute_km: float,
        commute_breakdown: List[CommuteBreakdown]
    ) -> CarbonResult:
        """
        Calculate Scope 3 Category 7 emissions (Employee Commuting).

        Formula:
        Annual CO2e = Σ(employees × mode% × km × 2 × working_days × emission_factor)
        """

        total_annual_co2e = 0.0
        breakdown = []

        for item in commute_breakdown:
            mode = item.mode
            percentage = item.percentage / 100  # Convert to decimal
            factor = item.emission_factor

            # Number of employees using this mode
            mode_employees = employee_count * percentage

            # Round trip (× 2)
            annual_km = avg_commute_km * 2 * WORKING_DAYS_PER_YEAR

            # CO2e for this mode
            mode_co2e = mode_employees * annual_km * factor

            total_annual_co2e += mode_co2e

            breakdown.append({
                "mode": mode,
                "employees": round(mode_employees, 1),
                "co2e": round(mode_co2e, 2),
                "percentage": round((mode_co2e / total_annual_co2e) * 100, 1) if total_annual_co2e > 0 else 0,
            })

        # Recalculate percentages based on total
        if total_annual_co2e > 0:
            for item in breakdown:
                item["percentage"] = round((item["co2e"] / total_annual_co2e) * 100, 1)

        # Sort by CO2e contribution
        breakdown.sort(key=lambda x: x["co2e"], reverse=True)

        return CarbonResult(
            total_annual_co2e=round(total_annual_co2e, 2),
            breakdown=breakdown,
            per_employee_co2e=round(total_annual_co2e / employee_count, 2) if employee_count > 0 else 0
        )

    @staticmethod
    def get_default_breakdown() -> List[CommuteBreakdown]:
        """Get default commute breakdown for Delhi."""
        return [
            CommuteBreakdown("car", 30, COMMUTE_EMISSION_FACTORS["car"]),
            CommuteBreakdown("bus", 25, COMMUTE_EMISSION_FACTORS["bus"]),
            CommuteBreakdown("metro", 30, COMMUTE_EMISSION_FACTORS["metro"]),
            CommuteBreakdown("auto", 10, COMMUTE_EMISSION_FACTORS["auto"]),
            CommuteBreakdown("wfh", 5, COMMUTE_EMISSION_FACTORS["wfh"]),
        ]

    @staticmethod
    def get_benchmark_comparison(total_co2e: float, employee_count: int) -> Dict:
        """Compare to industry benchmarks."""
        per_employee = total_co2e / employee_count if employee_count > 0 else 0

        # Industry benchmarks (kg CO2e per employee per year)
        benchmarks = {
            "industry_average": 1200,
            "top_performer": 400,
            "poor_performer": 2500,
        }

        comparison = "average"
        if per_employee < benchmarks["top_performer"] * 1.2:
            comparison = "excellent"
        elif per_employee > benchmarks["poor_performer"] * 0.8:
            comparison = "needs_improvement"

        return {
            "per_employee": round(per_employee, 2),
            "industry_average": benchmarks["industry_average"],
            "comparison": comparison,
            "potential_savings": round(max(0, per_employee - benchmarks["top_performer"]) * employee_count, 2),
        }


carbon_calculator = CarbonCalculator()

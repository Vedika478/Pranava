from typing import List
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.services.carbon import carbon_calculator, COMMUTE_EMISSION_FACTORS, CommuteBreakdown
from app.routers.auth import get_current_user
from app.models.user import User, UserRole

router = APIRouter(prefix="/carbon", tags=["Carbon / ESG"])


class CommuteBreakdownInput(BaseModel):
    mode: str
    percentage: float
    emissionFactor: float


class CarbonCalculationInput(BaseModel):
    employeeCount: int
    avgCommuteKm: float
    commuteBreakdown: List[CommuteBreakdownInput]


@router.get("/factors")
async def get_emission_factors(current_user: User = Depends(get_current_user)):
    """Get emission factors for commute modes."""
    return {
        "factors": [
            {"mode": mode, "factor": factor, "unit": "kg CO2e per passenger-km"}
            for mode, factor in COMMUTE_EMISSION_FACTORS.items()
        ],
        "working_days_per_year": 240,
    }


@router.post("/calculate")
async def calculate_carbon(
    data: CarbonCalculationInput,
    current_user: User = Depends(get_current_user)
):
    """Calculate Scope 3 Category 7 emissions."""

    # Validate user is enterprise
    if current_user.role != UserRole.ENTERPRISE:
        raise HTTPException(
            status_code=403,
            detail="This feature is only available for enterprise accounts"
        )

    # Convert input to service format
    breakdown = [
        CommuteBreakdown(
            mode=item.mode,
            percentage=item.percentage,
            emission_factor=item.emissionFactor
        )
        for item in data.commuteBreakdown
    ]

    # Calculate
    result = carbon_calculator.calculate_scope3_category7(
        employee_count=data.employeeCount,
        avg_commute_km=data.avgCommuteKm,
        commute_breakdown=breakdown
    )

    # Get benchmark comparison
    benchmark = carbon_calculator.get_benchmark_comparison(
        result.total_annual_co2e,
        data.employeeCount
    )

    return {
        "calculation": {
            "total_annual_co2e": result.total_annual_co2e,
            "per_employee_co2e": result.per_employee_co2e,
            "breakdown": result.breakdown,
        },
        "benchmark": benchmark,
        "inputs": {
            "employee_count": data.employeeCount,
            "avg_commute_km": data.avgCommuteKm,
            "working_days": 240,
        }
    }


@router.post("/report")
async def generate_report(
    data: CarbonCalculationInput,
    current_user: User = Depends(get_current_user)
):
    """Generate PDF report for SEBI BRSR compliance."""
    from fastapi.responses import Response
    from reportlab.lib.pagesizes import A4
    from reportlab.lib import colors
    from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
    from reportlab.lib.units import inch
    from io import BytesIO

    # Validate user is enterprise
    if current_user.role != UserRole.ENTERPRISE:
        raise HTTPException(
            status_code=403,
            detail="This feature is only available for enterprise accounts"
        )

    breakdown = [
        CommuteBreakdown(
            mode=item.mode,
            percentage=item.percentage,
            emission_factor=item.emissionFactor
        )
        for item in data.commuteBreakdown
    ]

    result = carbon_calculator.calculate_scope3_category7(
        employee_count=data.employeeCount,
        avg_commute_km=data.avgCommuteKm,
        commute_breakdown=breakdown
    )

    benchmark = carbon_calculator.get_benchmark_comparison(
        result.total_annual_co2e,
        data.employeeCount
    )

    # Create PDF
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4)
    elements = []
    styles = getSampleStyleSheet()

    # Title
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        spaceAfter=30,
        textColor=colors.HexColor('#1a5d3a')
    )
    elements.append(Paragraph("Scope 3 Category 7 Report", title_style))
    elements.append(Spacer(1, 0.2 * inch))

    # Company info
    elements.append(Paragraph(f"Company: {current_user.company or current_user.name}", styles['Heading3']))
    elements.append(Paragraph(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M')}", styles['Normal']))
    elements.append(Paragraph("Methodology: GHG Protocol Scope 3 Category 7", styles['Normal']))
    elements.append(Spacer(1, 0.3 * inch))

    input_rows = [
        ["Employees", f"{data.employeeCount}"],
        ["Average Commute (km)", f"{data.avgCommuteKm}"],
        ["Working Days / Year", "240"],
    ]
    input_table = Table([["Inputs", "Value"], *input_rows])
    input_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1a5d3a')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 11),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
        ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#f3f7f5')),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#c7d6cf')),
    ]))
    elements.append(input_table)
    elements.append(Spacer(1, 0.2 * inch))

    total_rows = [
        ["Total Annual CO2e (kg)", f"{result.total_annual_co2e}"],
        ["Per Employee CO2e (kg)", f"{result.per_employee_co2e}"],
    ]
    totals_table = Table([["Summary", "Value"], *total_rows])
    totals_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1a5d3a')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 11),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
        ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#f3f7f5')),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#c7d6cf')),
    ]))
    elements.append(totals_table)
    elements.append(Spacer(1, 0.2 * inch))

    mode_labels = {
        "car": "Personal Car",
        "bus": "Bus",
        "metro": "Delhi Metro",
        "auto": "Auto Rickshaw",
        "wfh": "Work From Home",
    }
    breakdown_rows = []
    for item in result.breakdown:
        breakdown_rows.append([
            mode_labels.get(item["mode"], item["mode"]),
            f"{item['employees']}",
            f"{item['co2e']}",
            f"{item['percentage']}%",
        ])

    breakdown_table = Table([["Mode", "Employees", "CO2e (kg)", "Share"], *breakdown_rows])
    breakdown_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1a5d3a')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (1, 1), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 11),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
        ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#f3f7f5')),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#c7d6cf')),
    ]))
    elements.append(breakdown_table)
    elements.append(Spacer(1, 0.2 * inch))

    benchmark_rows = [
        ["Your Per-Employee (kg)", f"{benchmark['per_employee']}"],
        ["Industry Average (kg)", f"{benchmark['industry_average']}"],
        ["Performance", benchmark["comparison"].replace('_', ' ').title()],
        ["Potential Savings (kg)", f"{benchmark['potential_savings']}"],
    ]
    benchmark_table = Table([["Benchmark", "Value"], *benchmark_rows])
    benchmark_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1a5d3a')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 11),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
        ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#f3f7f5')),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#c7d6cf')),
    ]))
    elements.append(benchmark_table)

    # Build PDF
    doc.build(elements)
    pdf = buffer.getvalue()
    buffer.close()

    return Response(
        content=pdf,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=carbon-report.pdf"}
    )


from datetime import datetime

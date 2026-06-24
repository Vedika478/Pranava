# AirTraffic

Real-time traffic intelligence, hyperlocal air quality estimation, and corporate carbon accountability for Indian cities.

## Overview

AirTraffic closes a loop that no existing product does:

1. **Traffic Intelligence** — Monitor Delhi intersections using vehicle counts (simulated from real time-of-day patterns + Delhi fleet composition from MoRTH data)
2. **Hyperlocal AQI** — Estimate street-level air quality by combining OpenAQ data with traffic-estimated emissions using ARAI factors
3. **Carbon Accountability** — Scope 3 Category 7 calculator for enterprises, following GHG Protocol methodology
4. **Signal Optimization** — Show how adaptive signals could cut wait times 20-40% and reduce idling emissions

## Features

- 🚦 **Live Traffic Monitoring**: 12 major Delhi intersections
- 🌬️ **Hyperlocal AQI**: Real OpenAQ integration + emission-based estimation
- 📊 **Interactive Maps**: Dark-themed Leaflet with traffic overlays
- 📈 **ESG Calculator**: Scope 3 Category 7 with SEBI BRSR PDF reports
- 🎯 **Signal Optimizer**: Before/after comparison with savings projections
- 🔐 **Role-based Access**: Citizen and Enterprise user types

## Tech Stack

### Frontend
- React 18 + Vite + TypeScript
- Tailwind CSS (Custom Civic Ether design system)
- Zustand (state management)
- Recharts (data visualization)
- Leaflet (maps)
- Framer Motion + GSAP (animations)

### Backend
- FastAPI + Python 3.11
- SQLAlchemy + SQLite
- JWT Authentication
- OpenAQ API integration
- ReportLab (PDF generation)

## Quick Start

### Prerequisites
- Node.js 18+
- Python 3.11+
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd airtraffic
```

2. Set up the backend:
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

3. Set up the frontend:
```bash
cd frontend
npm install
```

### Running Locally (Single Server)

1. Build frontend:
```bash
cd frontend
npm install
npm run build
```

2. Start backend (serves API + frontend):
```bash
cd ../backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

3. Open http://localhost:8000 in your browser

### Optional Frontend-Only Dev Mode

If you want hot-reload UI development, run Vite separately and it will proxy `/api` to FastAPI:

```bash
cd frontend
npm run dev
```

### Demo Credentials

- **Citizen**: citizen@demo.com / password
- **Enterprise**: enterprise@demo.com / password

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### AQI
- `GET /api/aqi/current` - Current Delhi AQI
- `GET /api/aqi/stations` - Monitoring stations
- `GET /api/aqi/history` - 24-hour history

### Traffic
- `GET /api/intersections` - All intersections
- `GET /api/intersections/{id}` - Intersection detail

### Carbon / ESG
- `POST /api/carbon/calculate` - Calculate emissions
- `GET /api/carbon/report` - Download PDF report

### Signals
- `GET /api/signals/compare` - Before/after comparison

## Data Sources

- **OpenAQ**: Real-time air quality data from Delhi monitoring stations
- **MoRTH 2023**: Delhi fleet composition data
- **ARAI**: Vehicle emission factors
- **GHG Protocol**: Scope 3 Category 7 methodology

## Pages

1. `/` - Landing page with product overview
2. `/login` - Authentication (Citizen/Enterprise)
3. `/dashboard` - Live city overview
4. `/aqi-map` - Full-screen AQI heatmap
5. `/intersections` - Grid monitoring for 12 intersections
6. `/carbon` - ESG calculator (Enterprise only)
7. `/signals` - Signal optimization comparison

## Design System

AirTraffic uses the "Civic Ether" design system:

- **Colors**: Deep forest green (#1a5d3a), atmospheric surfaces
- **Typography**: Manrope (display) + Inter (body)
- **Elevation**: Tonal depth, no hard borders
- **Glassmorphism**: Frosted navigation bar
- **Animations**: Smooth micro-interactions with Framer Motion

## License

MIT License

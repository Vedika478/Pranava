from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.database import engine, Base
from app.routers import auth, aqi, intersections, carbon, signals

# Create database tables
Base.metadata.create_all(bind=engine)

# Frontend build output (served by FastAPI in single-server mode)
FRONTEND_DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"

# Create FastAPI app
app = FastAPI(
    title=settings.APP_NAME,
    description="Real-time traffic intelligence, hyperlocal air quality estimation, and corporate carbon accountability for Indian cities.",
    version="1.0.0",
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Include routers
app.include_router(auth.router, prefix="/api")
app.include_router(aqi.router, prefix="/api")
app.include_router(intersections.router, prefix="/api")
app.include_router(carbon.router, prefix="/api")
app.include_router(signals.router, prefix="/api")


@app.get("/")
async def root():
    if FRONTEND_DIST.exists() and (FRONTEND_DIST / "index.html").exists():
        return FileResponse(FRONTEND_DIST / "index.html")
    return {
        "name": settings.APP_NAME,
        "version": "1.0.0",
        "status": "operational",
        "message": "Frontend build not found. Build frontend with 'npm run build' in /frontend.",
        "api": "/api",
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy"}


if FRONTEND_DIST.exists():
    assets_dir = FRONTEND_DIST / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")


@app.get("/{full_path:path}")
async def frontend_routes(full_path: str):
    if full_path.startswith("api"):
        raise HTTPException(status_code=404, detail="Not found")

    requested_path = FRONTEND_DIST / full_path
    if FRONTEND_DIST.exists() and requested_path.is_file():
        return FileResponse(requested_path)

    index_file = FRONTEND_DIST / "index.html"
    if index_file.exists():
        return FileResponse(index_file)

    raise HTTPException(
        status_code=404,
        detail="Frontend build not found. Build frontend with 'npm run build' in /frontend.",
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

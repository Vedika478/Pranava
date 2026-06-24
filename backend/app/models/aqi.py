from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.sql import func
from app.database import Base


class AQIData(Base):
    __tablename__ = "aqi_data"

    id = Column(Integer, primary_key=True, index=True)
    station = Column(String, nullable=False)
    location = Column(String, nullable=False)
    aqi = Column(Integer, nullable=False)
    pm25 = Column(Float, nullable=True)
    pm10 = Column(Float, nullable=True)
    no2 = Column(Float, nullable=True)
    o3 = Column(Float, nullable=True)
    lat = Column(Float, nullable=True)
    lng = Column(Float, nullable=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())

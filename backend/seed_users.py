import sys
from pathlib import Path
import sqlite3

try:
    from app.database import SessionLocal, engine, Base
    from app.models.user import User, UserRole
    from app.routers.auth import get_password_hash
except ImportError as e:
    print(f"Import error: {e}")
    sys.exit(1)

def seed_db():
    print("Initializing database tables...")
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        # Check if users already exist
        demo_citizen = db.query(User).filter(User.email == "citizen@demo.com").first()
        demo_enterprise = db.query(User).filter(User.email == "enterprise@demo.com").first()
        
        if not demo_citizen:
            citizen = User(
                email="citizen@demo.com",
                hashed_password=get_password_hash("password"),
                name="Demo Citizen",
                role=UserRole.CITIZEN
            )
            db.add(citizen)
            print("Created citizen@demo.com")
            
        if not demo_enterprise:
            enterprise = User(
                email="enterprise@demo.com",
                hashed_password=get_password_hash("password"),
                name="Demo Enterprise",
                role=UserRole.ENTERPRISE
            )
            db.add(enterprise)
            print("Created enterprise@demo.com")
            
        db.commit()
        print("Database seeded successfully.")
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_db()

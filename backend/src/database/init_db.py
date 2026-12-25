from backend.src.database.database import engine, Base
import backend.src.database.models as models

# Create all database tables
Base.metadata.create_all(bind=engine)

print("DreamPlan database tables created successfully!")

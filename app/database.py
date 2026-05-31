import os
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# Database connection details matching our run-postgres.ps1 configuration
DATABASE_URL = os.getenv(
    "DATABASE_URL", 
    "postgresql://postgres:adminpassword@localhost:5432/invtrack"
)

# Connect to the local PostgreSQL instance
engine = create_engine(DATABASE_URL)

# Configure the local sessionmaker factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Declarative base class for models mapping
Base = declarative_base()

# Session dependency yield pattern to ensure database threads close correctly
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

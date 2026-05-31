from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routes import products, customers, orders

# Ensure database tables exist at runtime if not previously initialized
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="InvTrack API",
    description="Backend RESTful API for inventory cataloging, customer databases, and transactional order flows.",
    version="1.0.0"
)

# Enable CORS middleware to allow cross-origin requests from front-end SPAs
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for local running/debugging
    allow_credentials=True,
    allow_methods=["*"],  # Allow all standard REST verbs (GET, POST, PUT, DELETE, OPTIONS)
    allow_headers=["*"],  # Allow all custom request headers
)

# Mount separate router modules
app.include_router(products.router)
app.include_router(customers.router)
app.include_router(orders.router)

@app.get("/")
def health_check():
    """Service health check endpoint."""
    return {
        "status": "healthy",
        "service": "InvTrack API",
        "version": "1.0.0"
    }

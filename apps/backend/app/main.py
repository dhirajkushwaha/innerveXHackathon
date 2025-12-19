"""
AUSHADHI-NET Backend - FastAPI Main Application
National Drug Safety Intelligence Platform
"""
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import time
import uuid
from contextlib import asynccontextmanager

from app.routes import user_reports, hospital_reports, validations, analytics
from app.middleware.logging import RequestLoggingMiddleware
from app.middleware.audit import AuditMiddleware

# Initialize FastAPI app
app = FastAPI(
    title="AUSHADHI-NET API",
    description="National Drug Safety Intelligence Platform API",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],  # TODO: Configure from env
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Custom middleware
app.add_middleware(RequestLoggingMiddleware)
app.add_middleware(AuditMiddleware)

# Include routers
app.include_router(user_reports.router, prefix="/api/v1", tags=["Reports"])
app.include_router(hospital_reports.router, prefix="/api/v1", tags=["Hospital"])
app.include_router(validations.router, prefix="/api/v1", tags=["Validations"])
app.include_router(analytics.router, prefix="/api/v1", tags=["Analytics"])

@app.get("/")
async def root():
    return {
        "message": "AUSHADHI-NET API",
        "version": "1.0.0",
        "status": "operational"
    }

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": time.time()
    }

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Global exception handler"""
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal server error",
            "message": str(exc),
            "request_id": request.state.request_id if hasattr(request.state, "request_id") else None
        }
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)


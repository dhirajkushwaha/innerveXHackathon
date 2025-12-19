"""
Validation Routes - Doctor validation endpoints
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

router = APIRouter()

class ValidationRequest(BaseModel):
    signalId: str = Field(..., description="Signal ID to validate")
    q1_observing: str = Field(..., pattern="^(yes|no|unsure)$", description="Are you observing this?")
    q2_frequency_increase: str = Field(..., pattern="^(none|mild|high)$", description="Frequency increase?")
    q3_plausibility: str = Field(..., pattern="^(low|med|high)$", description="Plausibility?")
    q4_severity_observed: str = Field(..., pattern="^(mild|severe)$", description="Severity observed?")
    comment: Optional[str] = None

class ValidationResponse(BaseModel):
    validationId: str
    signalId: str
    status: str
    message: str
    createdAt: datetime

@router.get("/doctor/pending")
async def get_pending_validations():
    """
    Get list of pending signals for doctor validation
    Returns signals that need validation from the logged-in doctor
    """
    # TODO: Get doctor ID from auth context
    # TODO: Query signals table for pending validations
    # TODO: Filter by doctor specialty if applicable
    
    # Mock response
    return {
        "data": [
            {
                "id": "signal_001",
                "drugName": "Drug X",
                "reportedIssue": "Skin Rash",
                "severityTrend": "Increasing",
                "regionsAffected": 3,
                "confidenceScore": 75.5,
                "createdAt": datetime.now().isoformat()
            },
            {
                "id": "signal_002",
                "drugName": "Drug Y",
                "reportedIssue": "Fever",
                "severityTrend": "Stable",
                "regionsAffected": 2,
                "confidenceScore": 68.2,
                "createdAt": datetime.now().isoformat()
            }
        ]
    }

@router.post("/validations", response_model=ValidationResponse)
async def submit_validation(request: ValidationRequest):
    """
    Submit a doctor validation for a signal
    This will update the validations table and trigger signal confidence recalculation
    """
    # TODO: Get doctor ID from auth context
    # TODO: Validate signal exists
    # TODO: Save validation to database
    # TODO: Trigger validation engine to recompute signal confidence
    # TODO: Update signal status if threshold met
    
    validation_id = f"validation_{datetime.now().timestamp()}"
    
    # Example: Trigger validation engine
    # from app.services.validation_engine import process_validation
    # await process_validation(validation_id, request.dict())
    
    return ValidationResponse(
        validationId=validation_id,
        signalId=request.signalId,
        status="submitted",
        message="Validation submitted successfully",
        createdAt=datetime.now()
    )


"""
User Report Routes - Citizen reporting endpoints
"""
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

router = APIRouter()

# Pydantic Models
class DraftReportRequest(BaseModel):
    medicineId: Optional[str] = None
    medicineName: Optional[str] = None
    whyTaken: Optional[str] = None
    duration: Optional[str] = None
    durationUnit: Optional[str] = Field(None, pattern="^(days|weeks|months)$")
    stillTaking: Optional[bool] = True
    problemDescription: Optional[str] = None
    problemStartDate: Optional[str] = None
    severity: Optional[str] = Field(None, pattern="^(mild|moderate|severe)$")
    ageGroup: Optional[str] = None
    gender: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None

class DraftReportResponse(BaseModel):
    draftId: str
    createdAt: datetime
    updatedAt: datetime
    status: str

class SubmitReportRequest(BaseModel):
    medicineId: str = Field(..., description="Medicine ID")
    medicineName: str = Field(..., description="Medicine name")
    whyTaken: Optional[str] = None
    duration: str = Field(..., description="Duration value")
    durationUnit: str = Field(..., pattern="^(days|weeks|months)$")
    stillTaking: bool = True
    problemDescription: str = Field(..., description="Problem description")
    problemStartDate: str = Field(..., description="Problem start date (ISO format)")
    severity: str = Field(..., pattern="^(mild|moderate|severe)$")
    ageGroup: Optional[str] = None
    gender: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None

class SubmitReportResponse(BaseModel):
    reportId: str
    status: str
    message: str
    createdAt: datetime

@router.post("/reports/draft", response_model=DraftReportResponse)
async def create_draft_report(request: DraftReportRequest):
    """
    Create a draft report
    Allows users to save their progress before final submission
    """
    # TODO: Implement database save
    # TODO: Get user ID from auth context
    
    draft_id = f"draft_{datetime.now().timestamp()}"
    
    return DraftReportResponse(
        draftId=draft_id,
        createdAt=datetime.now(),
        updatedAt=datetime.now(),
        status="draft"
    )

@router.put("/reports/draft/{draftId}", response_model=DraftReportResponse)
async def update_draft_report(draftId: str, request: DraftReportRequest):
    """
    Update an existing draft report
    """
    # TODO: Implement database update
    # TODO: Validate draft ownership
    
    return DraftReportResponse(
        draftId=draftId,
        createdAt=datetime.now(),
        updatedAt=datetime.now(),
        status="draft"
    )

@router.post("/reports/submit", response_model=SubmitReportResponse)
async def submit_report(request: SubmitReportRequest):
    """
    Submit a final report
    This will trigger the ML processing pipeline
    """
    # TODO: Validate request
    # TODO: Save to database
    # TODO: Publish to Kafka topic: user.reports.raw
    # TODO: Get user ID from auth context
    
    report_id = f"report_{datetime.now().timestamp()}"
    
    # Example: Publish to Kafka
    # from app.events.producer import kafka_producer
    # await kafka_producer.publish("user.reports.raw", {
    #     "reportId": report_id,
    #     "data": request.dict(),
    #     "timestamp": datetime.now().isoformat()
    # })
    
    return SubmitReportResponse(
        reportId=report_id,
        status="submitted",
        message="Report submitted successfully",
        createdAt=datetime.now()
    )


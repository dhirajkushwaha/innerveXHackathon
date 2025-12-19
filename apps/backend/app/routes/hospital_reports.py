"""
Hospital ADR Report Routes
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

router = APIRouter()

class HospitalADRRequest(BaseModel):
    patientId: str = Field(..., description="Hospital patient ID")
    patientAge: Optional[str] = None
    patientGender: Optional[str] = None
    medicineId: str = Field(..., description="Medicine ID")
    medicineName: str = Field(..., description="Medicine name")
    dosage: Optional[str] = None
    frequency: Optional[str] = None
    route: Optional[str] = None
    indication: Optional[str] = None
    adverseEvent: str = Field(..., description="Adverse event type")
    eventStartDate: str = Field(..., description="Event start date (ISO format)")
    eventEndDate: Optional[str] = None
    severity: str = Field(..., pattern="^(mild|moderate|severe|life_threatening)$")
    outcome: Optional[str] = None
    causality: Optional[str] = None
    reporterName: str = Field(..., description="Reporter name")
    reporterDesignation: Optional[str] = None
    hospitalId: Optional[str] = None

class HospitalADRResponse(BaseModel):
    adrId: str
    status: str
    message: str
    createdAt: datetime

@router.post("/hospital/adr", response_model=HospitalADRResponse)
async def submit_hospital_adr(request: HospitalADRRequest):
    """
    Submit a hospital ADR report
    This will be processed and published to hospital.adrs Kafka topic
    """
    # TODO: Validate request
    # TODO: Save to database (hospital_reports table)
    # TODO: Publish to Kafka topic: hospital.adrs
    # TODO: Get hospital ID from auth context
    
    adr_id = f"adr_{datetime.now().timestamp()}"
    
    # Example: Publish to Kafka
    # from app.events.producer import kafka_producer
    # await kafka_producer.publish("hospital.adrs", {
    #     "adrId": adr_id,
    #     "data": request.dict(),
    #     "timestamp": datetime.now().isoformat()
    # })
    
    return HospitalADRResponse(
        adrId=adr_id,
        status="submitted",
        message="Hospital ADR report submitted successfully",
        createdAt=datetime.now()
    )


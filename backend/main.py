from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
from pydantic import BaseModel, EmailStr, Field
from datetime import datetime

from database import engine, get_db, Base
from models import Lead, Interaction, StageEnum, InteractionTypeEnum

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Sales Lead Tracker API", version="1.0.0")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Pydantic schemas for request/response
class LeadBase(BaseModel):
    company_name: str = Field(..., min_length=1, max_length=200)
    contact_name: str = Field(..., min_length=1, max_length=200)
    email: EmailStr
    phone: str | None = None
    stage: StageEnum = StageEnum.LEAD
    value: float = Field(default=0.0, ge=0)
    probability: int = Field(default=0, ge=0, le=100)


class LeadCreate(LeadBase):
    pass


class LeadUpdate(BaseModel):
    company_name: str | None = None
    contact_name: str | None = None
    email: EmailStr | None = None
    phone: str | None = None
    stage: StageEnum | None = None
    value: float | None = Field(default=None, ge=0)
    probability: int | None = Field(default=None, ge=0, le=100)


class LeadResponse(LeadBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class InteractionBase(BaseModel):
    interaction_type: InteractionTypeEnum
    notes: str = Field(..., min_length=1, max_length=1000)


class InteractionCreate(InteractionBase):
    pass


class InteractionResponse(InteractionBase):
    id: int
    lead_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class LeadWithInteractions(LeadResponse):
    interactions: List[InteractionResponse] = []

    class Config:
        from_attributes = True


class StageStats(BaseModel):
    count: int
    value: float


class PipelineStats(BaseModel):
    total_leads: int
    total_value: float
    weighted_value: float
    average_deal_size: float
    pipeline_by_stage: dict[str, StageStats]

    class Config:
        from_attributes = True


# API Endpoints

@app.get("/")
def read_root():
    return {"message": "Sales Lead Tracker API", "version": "1.0.0"}


@app.get("/api/leads", response_model=List[LeadResponse])
def get_leads(
    stage: StageEnum | None = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Get all leads with optional filtering by stage"""
    query = db.query(Lead)
    if stage:
        query = query.filter(Lead.stage == stage)
    leads = query.offset(skip).limit(limit).all()
    return leads


@app.post("/api/leads", response_model=LeadResponse, status_code=201)
def create_lead(lead: LeadCreate, db: Session = Depends(get_db)):
    """Create a new lead"""
    # Check if email already exists
    existing_lead = db.query(Lead).filter(Lead.email == lead.email).first()
    if existing_lead:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    db_lead = Lead(**lead.model_dump())
    db.add(db_lead)
    db.commit()
    db.refresh(db_lead)
    return db_lead


@app.get("/api/leads/{lead_id}", response_model=LeadWithInteractions)
def get_lead(lead_id: int, db: Session = Depends(get_db)):
    """Get a specific lead by ID with all interactions"""
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    return lead


@app.put("/api/leads/{lead_id}", response_model=LeadResponse)
def update_lead(lead_id: int, lead_update: LeadUpdate, db: Session = Depends(get_db)):
    """Update an existing lead"""
    db_lead = db.query(Lead).filter(Lead.id == lead_id).first()
    if not db_lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    # Update only provided fields
    update_data = lead_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_lead, field, value)
    
    db_lead.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(db_lead)
    return db_lead


@app.delete("/api/leads/{lead_id}", status_code=204)
def delete_lead(lead_id: int, db: Session = Depends(get_db)):
    """Delete a lead"""
    db_lead = db.query(Lead).filter(Lead.id == lead_id).first()
    if not db_lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    db.delete(db_lead)
    db.commit()
    return None


@app.post("/api/leads/{lead_id}/interactions", response_model=InteractionResponse, status_code=201)
def create_interaction(
    lead_id: int,
    interaction: InteractionCreate,
    db: Session = Depends(get_db)
):
    """Create a new interaction for a lead"""
    # Verify lead exists
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    db_interaction = Interaction(lead_id=lead_id, **interaction.model_dump())
    db.add(db_interaction)
    db.commit()
    db.refresh(db_interaction)
    return db_interaction


@app.get("/api/leads/{lead_id}/interactions", response_model=List[InteractionResponse])
def get_lead_interactions(lead_id: int, db: Session = Depends(get_db)):
    """Get all interactions for a specific lead"""
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    interactions = db.query(Interaction).filter(
        Interaction.lead_id == lead_id
    ).order_by(Interaction.created_at.desc()).all()
    return interactions


@app.get("/api/stats", response_model=PipelineStats)
def get_stats(db: Session = Depends(get_db)):
    """Get pipeline statistics including count by stage and total value"""
    try:
        leads = db.query(Lead).all()
        
        total_leads = len(leads)
        total_value = sum(lead.value for lead in leads)
        weighted_value = sum(lead.value * (lead.probability / 100) for lead in leads)
        
        # Pipeline by stage
        pipeline_by_stage = {}
        for stage in StageEnum:
            stage_leads = [lead for lead in leads if lead.stage == stage]
            pipeline_by_stage[stage.value] = StageStats(
                count=len(stage_leads),
                value=round(sum(lead.value for lead in stage_leads), 2)
            )
        
        return PipelineStats(
            total_leads=total_leads,
            total_value=round(total_value, 2),
            weighted_value=round(weighted_value, 2),
            average_deal_size=round(total_value / total_leads, 2) if total_leads > 0 else 0.0,
            pipeline_by_stage=pipeline_by_stage
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error calculating statistics: {str(e)}")


@app.get("/api/analytics/summary", response_model=PipelineStats)
def get_analytics_summary(db: Session = Depends(get_db)):
    """Get analytics summary for dashboard (alias for /api/stats)"""
    return get_stats(db)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

# Made with Bob

"""Meeting API endpoints."""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_, func, String
from typing import List, Optional
from uuid import UUID
from .. import models, schemas
from ..database import get_db
from ..ai_service import get_ai_service

router = APIRouter()


@router.post("/meetings", response_model=schemas.MeetingResponse, status_code=201)
async def create_meeting(meeting: schemas.MeetingCreate, db: Session = Depends(get_db)):
    """Create a new meeting entry and process with AI."""
    try:
        # Get AI service and generate summary
        ai_service = get_ai_service()
        ai_result = ai_service.summarize_meeting(meeting.raw_notes)
        
        # Create meeting with AI-generated content
        db_meeting = models.Meeting(
            title=meeting.title,
            raw_notes=meeting.raw_notes,
            summary=ai_result["summary"],
            action_items=ai_result["action_items"],
            key_decisions=ai_result["key_decisions"]
        )
        db.add(db_meeting)
        db.commit()
        db.refresh(db_meeting)
        return db_meeting
    except ValueError as e:
        # AI service not configured
        raise HTTPException(status_code=500, detail=f"AI service error: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing meeting: {str(e)}")


@router.get("/meetings", response_model=List[schemas.MeetingListResponse])
async def list_meetings(
    skip: int = 0, 
    limit: int = 100, 
    search: Optional[str] = Query(None, description="Search query to filter meetings by content"),
    db: Session = Depends(get_db)
):
    """List all meetings with pagination and optional search."""
    query = db.query(models.Meeting)
    
    # Apply search filter if provided
    if search:
        search_pattern = f"%{search}%"
        # Search across title, raw_notes, and summary fields
        # For JSON fields (action_items, key_decisions), convert to text for searching
        query = query.filter(
            or_(
                models.Meeting.title.ilike(search_pattern),
                models.Meeting.raw_notes.ilike(search_pattern),
                models.Meeting.summary.ilike(search_pattern),
                func.cast(models.Meeting.action_items, String).ilike(search_pattern),
                func.cast(models.Meeting.key_decisions, String).ilike(search_pattern)
            )
        )
    
    # Apply pagination
    meetings = query.order_by(models.Meeting.created_at.desc()).offset(skip).limit(limit).all()
    
    result = []
    for meeting in meetings:
        summary_preview = None
        if meeting.summary:
            summary_preview = meeting.summary[:150] + "..." if len(meeting.summary) > 150 else meeting.summary
        result.append(schemas.MeetingListResponse(
            id=meeting.id,
            title=meeting.title,
            created_at=meeting.created_at,
            summary_preview=summary_preview
        ))
    return result


@router.get("/meetings/{meeting_id}", response_model=schemas.MeetingResponse)
async def get_meeting(meeting_id: UUID, db: Session = Depends(get_db)):
    """Get a single meeting by ID."""
    meeting = db.query(models.Meeting).filter(models.Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    return meeting


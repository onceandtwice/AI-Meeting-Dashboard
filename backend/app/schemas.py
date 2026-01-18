"""Pydantic schemas for request/response validation."""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID


class MeetingCreate(BaseModel):
    """Schema for creating a new meeting."""
    raw_notes: str = Field(..., description="Raw meeting notes to be summarized")
    title: Optional[str] = Field(None, description="Optional title for the meeting")


class MeetingResponse(BaseModel):
    """Schema for full meeting response with all details."""
    id: UUID
    title: Optional[str]
    raw_notes: str
    summary: Optional[str]
    action_items: Optional[List[str]] = []
    key_decisions: Optional[List[str]] = []
    created_at: datetime

    class Config:
        from_attributes = True


class MeetingListResponse(BaseModel):
    """Schema for meeting list item with preview."""
    id: UUID
    title: Optional[str]
    created_at: datetime
    summary_preview: Optional[str] = Field(None, description="First 150 characters of summary")

    class Config:
        from_attributes = True


"""SQLAlchemy database models."""
from sqlalchemy import Column, String, Text, JSON, DateTime
from sqlalchemy.dialects.postgresql import UUID
import uuid
from datetime import datetime
from .database import Base


class Meeting(Base):
    """Meeting model for storing meeting notes and AI-generated summaries."""
    __tablename__ = "meetings"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    title = Column(String(255), nullable=True)
    raw_notes = Column(Text, nullable=False)
    summary = Column(Text, nullable=True)
    action_items = Column(JSON, nullable=True, default=None)
    key_decisions = Column(JSON, nullable=True, default=None)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)


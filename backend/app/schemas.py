from datetime import datetime, timezone
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, field_serializer

Category = Literal["garbage", "pothole", "streetlight", "water_leakage", "other"]
Language = Literal["en", "hi", "kn", "te", "mixed", "unknown"]


class ComplaintCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    category: Category
    description: str = Field(min_length=8, max_length=1000)
    location: str = Field(min_length=3, max_length=240)
    language: Language = "en"
    confirmed: Literal[True]

    @field_validator("description", "location")
    @classmethod
    def strip_required_text(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("This field cannot be blank.")
        return value


class ComplaintRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    tracking_id: str
    category: str
    description: str
    location: str
    language: str
    status: str = "recorded"
    created_at: datetime

    @field_validator("created_at")
    @classmethod
    def created_at_utc(cls, value: datetime) -> datetime:
        if value.tzinfo is None:
            value = value.replace(tzinfo=timezone.utc)
        return value.astimezone(timezone.utc)

    @field_serializer("created_at")
    def serialize_created_at(self, value: datetime) -> str:
        return value.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")


class ReminderCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    title: str = Field(min_length=2, max_length=120)
    due_at: datetime

    @field_validator("title")
    @classmethod
    def strip_title(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Reminder title cannot be blank.")
        return value

    @field_validator("due_at")
    @classmethod
    def require_timezone_future(cls, value: datetime) -> datetime:
        if value.tzinfo is None or value.utcoffset() is None:
            raise ValueError("due_at must include a timezone.")
        utc_value = value.astimezone(timezone.utc)
        if utc_value <= datetime.now(timezone.utc):
            raise ValueError("due_at must be in the future.")
        return utc_value


class ReminderRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    due_at: datetime
    created_at: datetime

    @field_validator("due_at", "created_at")
    @classmethod
    def utc_timestamps(cls, value: datetime) -> datetime:
        if value.tzinfo is None:
            value = value.replace(tzinfo=timezone.utc)
        return value.astimezone(timezone.utc)

    @field_serializer("due_at", "created_at")
    def serialize_utc(self, value: datetime) -> str:
        return value.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")


class VoiceAnalyzeRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    text: str = Field(min_length=1, max_length=1000)
    recognition_language: str = "en-IN"


class VoiceAnalyzeResponse(BaseModel):
    language: Language
    language_name: str
    language_source: str
    category: Category | None
    intent: str

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Complaint
from app.schemas import ComplaintCreate, ComplaintRead

router = APIRouter(prefix="/api/complaints", tags=["complaints"])


@router.post("", response_model=ComplaintRead, status_code=status.HTTP_201_CREATED)
def create_complaint(payload: ComplaintCreate, db: Session = Depends(get_db)) -> Complaint:
    record = Complaint(**payload.model_dump(exclude={"confirmed"}))
    db.add(record)
    try:
        db.commit()
    except IntegrityError as error:
        db.rollback()
        raise HTTPException(status_code=409, detail="Could not save this complaint. Please retry.") from error
    db.refresh(record)
    return record


@router.get("", response_model=list[ComplaintRead])
def list_complaints(limit: int = Query(default=50, ge=1, le=100), db: Session = Depends(get_db)) -> list[Complaint]:
    return list(db.scalars(select(Complaint).order_by(Complaint.created_at.desc()).limit(limit)))


@router.get("/{tracking_id}", response_model=ComplaintRead)
def lookup_complaint(tracking_id: str, db: Session = Depends(get_db)) -> Complaint:
    complaint = db.scalar(select(Complaint).where(Complaint.tracking_id == tracking_id.strip().upper()))
    if complaint is None:
        raise HTTPException(status_code=404, detail="Complaint tracking ID not found.")
    return complaint

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app import crud, schemas
from app.auth import get_current_user
from app.database import get_db

router = APIRouter(prefix="/api/terms", tags=["terms"], dependencies=[Depends(get_current_user)])


@router.get("", response_model=schemas.TermsResponse)
def read_terms(db: Session = Depends(get_db)):
    return {"terms": crud.list_terms(db)}

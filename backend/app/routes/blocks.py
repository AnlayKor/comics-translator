from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import crud, schemas
from app.auth import get_current_user
from app.database import get_db

router = APIRouter(prefix="/api", tags=["blocks"], dependencies=[Depends(get_current_user)])


@router.patch("/blocks/{block_id}", response_model=schemas.ProjectsResponse)
def change_block(
    block_id: int,
    data: schemas.BlockUpdate,
    db: Session = Depends(get_db),
):
    block = crud.get_block(db, block_id)
    if block is None:
        raise HTTPException(status_code=404, detail="Блок не найден")
    crud.update_block(db, block, data)
    return {"projects": crud.list_projects(db)}

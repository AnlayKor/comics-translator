from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import crud, schemas
from app.auth import get_current_user
from app.database import get_db

router = APIRouter(prefix="/api/projects", tags=["projects"], dependencies=[Depends(get_current_user)])


@router.get("", response_model=schemas.ProjectsResponse)
def read_projects(db: Session = Depends(get_db)):
    return {"projects": crud.list_projects(db)}


@router.post("", response_model=schemas.ProjectsResponse)
def add_project(db: Session = Depends(get_db)):
    crud.create_project(db)
    return {"projects": crud.list_projects(db)}


@router.delete("/{project_id}", response_model=schemas.ProjectsResponse)
def remove_project(project_id: int, db: Session = Depends(get_db)):
    project = crud.get_project(db, project_id)
    if project is None:
        raise HTTPException(status_code=404, detail="Произведение не найдено")
    crud.delete_project(db, project)
    return {"projects": crud.list_projects(db)}


@router.patch("/{project_id}", response_model=schemas.ProjectsResponse)
def change_project(
    project_id: int,
    data: schemas.ProjectUpdate,
    db: Session = Depends(get_db),
):
    project = crud.get_project(db, project_id)
    if project is None:
        raise HTTPException(status_code=404, detail="Произведение не найдено")
    crud.update_project(db, project, data)
    return {"projects": crud.list_projects(db)}

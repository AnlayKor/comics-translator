from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import crud, schemas
from app.database import get_db

router = APIRouter(prefix="/api", tags=["chapters"])


@router.post(
    "/projects/{project_id}/chapters", response_model=schemas.ProjectsResponse
)
def add_chapter(project_id: int, db: Session = Depends(get_db)):
    project = crud.get_project(db, project_id)
    if project is None:
        raise HTTPException(status_code=404, detail="Произведение не найдено")
    crud.create_chapter(db, project)
    return {"projects": crud.list_projects(db)}


@router.delete("/chapters/{chapter_id}", response_model=schemas.ProjectsResponse)
def remove_chapter(chapter_id: int, db: Session = Depends(get_db)):
    chapter = crud.get_chapter(db, chapter_id)
    if chapter is None:
        raise HTTPException(status_code=404, detail="Глава не найдена")
    crud.delete_chapter(db, chapter)
    return {"projects": crud.list_projects(db)}


@router.patch("/chapters/{chapter_id}", response_model=schemas.ProjectsResponse)
def change_chapter(
    chapter_id: int,
    data: schemas.ChapterUpdate,
    db: Session = Depends(get_db),
):
    chapter = crud.get_chapter(db, chapter_id)
    if chapter is None:
        raise HTTPException(status_code=404, detail="Глава не найдена")
    crud.update_chapter(db, chapter, data.status)
    return {"projects": crud.list_projects(db)}

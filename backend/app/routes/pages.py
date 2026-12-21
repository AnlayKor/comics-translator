from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import crud, schemas
from app.auth import get_current_user
from app.database import get_db

router = APIRouter(prefix="/api", tags=["pages"], dependencies=[Depends(get_current_user)])


@router.post(
    "/chapters/{chapter_id}/pages", response_model=schemas.ProjectsResponse
)
def add_page(chapter_id: int, db: Session = Depends(get_db)):
    chapter = crud.get_chapter(db, chapter_id)
    if chapter is None:
        raise HTTPException(status_code=404, detail="Глава не найдена")
    crud.create_page(db, chapter)
    return {"projects": crud.list_projects(db)}


@router.delete("/pages/{page_id}", response_model=schemas.ProjectsResponse)
def remove_page(page_id: int, db: Session = Depends(get_db)):
    page = crud.get_page(db, page_id)
    if page is None:
        raise HTTPException(status_code=404, detail="Страница не найдена")
    if not crud.delete_page(db, page):
        raise HTTPException(
            status_code=400, detail="Нельзя удалить последнюю страницу главы"
        )
    return {"projects": crud.list_projects(db)}


@router.patch("/pages/{page_id}", response_model=schemas.ProjectsResponse)
def change_page(
    page_id: int,
    data: schemas.PageUpdate,
    db: Session = Depends(get_db),
):
    page = crud.get_page(db, page_id)
    if page is None:
        raise HTTPException(status_code=404, detail="Страница не найдена")
    if data.image is not None:
        crud.update_page(db, page, data.image)
    return {"projects": crud.list_projects(db)}


@router.post("/pages/{page_id}/blocks", response_model=schemas.ProjectsResponse)
def add_block(page_id: int, db: Session = Depends(get_db)):
    page = crud.get_page(db, page_id)
    if page is None:
        raise HTTPException(status_code=404, detail="Страница не найдена")
    crud.create_block(db, page)
    return {"projects": crud.list_projects(db)}


@router.delete(
    "/pages/{page_id}/blocks", response_model=schemas.ProjectsResponse
)
def remove_last_block(page_id: int, db: Session = Depends(get_db)):
    page = crud.get_page(db, page_id)
    if page is None:
        raise HTTPException(status_code=404, detail="Страница не найдена")
    if not crud.remove_last_block(db, page):
        raise HTTPException(status_code=400, detail="На странице нет блоков")
    return {"projects": crud.list_projects(db)}

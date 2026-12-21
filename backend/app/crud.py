from sqlalchemy import select
from sqlalchemy.orm import Session

from app import models, schemas
from app.auth import hash_password


def list_projects(db: Session) -> list[models.Project]:
    return list(db.scalars(select(models.Project).order_by(models.Project.id)))


def list_terms(db: Session) -> list[models.Term]:
    return list(db.scalars(select(models.Term).order_by(models.Term.id)))


def get_project(db: Session, project_id: int) -> models.Project | None:
    return db.get(models.Project, project_id)


def get_chapter(db: Session, chapter_id: int) -> models.Chapter | None:
    return db.get(models.Chapter, chapter_id)


def get_page(db: Session, page_id: int) -> models.Page | None:
    return db.get(models.Page, page_id)


def get_block(db: Session, block_id: int) -> models.Block | None:
    return db.get(models.Block, block_id)


def get_user_by_email(db: Session, email: str) -> models.User | None:
    return db.scalar(select(models.User).where(models.User.email == email))


def create_user(db: Session, data: schemas.RegisterRequest) -> models.User:
    user = models.User(
        name=data.name.strip(),
        email=data.email.strip().lower(),
        password_hash=hash_password(data.password),
        role=data.role,
        team=data.team.strip(),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def create_project(db: Session) -> models.Project:
    project = models.Project()
    db.add(project)
    db.commit()
    db.refresh(project)
    return project


def delete_project(db: Session, project: models.Project) -> None:
    db.delete(project)
    db.commit()


def update_project(
    db: Session, project: models.Project, data: schemas.ProjectUpdate
) -> None:
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(project, field, value)
    db.commit()
    db.refresh(project)


def create_chapter(db: Session, project: models.Project) -> models.Chapter:
    chapter = models.Chapter(
        number=len(project.chapters) + 1,
        pages=[models.Page(number=1)],
    )
    project.chapters.append(chapter)
    db.commit()
    db.refresh(chapter)
    return chapter


def delete_chapter(db: Session, chapter: models.Chapter) -> None:
    project = chapter.project
    project.chapters.remove(chapter)
    for index, item in enumerate(project.chapters, start=1):
        item.number = index
    db.commit()


def update_chapter(
    db: Session, chapter: models.Chapter, status: str
) -> None:
    chapter.status = status
    db.commit()
    db.refresh(chapter)


def create_page(db: Session, chapter: models.Chapter) -> models.Page:
    page = models.Page(number=len(chapter.pages) + 1)
    chapter.pages.append(page)
    db.commit()
    db.refresh(page)
    return page


def delete_page(db: Session, page: models.Page) -> bool:
    chapter = page.chapter
    if len(chapter.pages) <= 1:
        return False
    chapter.pages.remove(page)
    for index, item in enumerate(chapter.pages, start=1):
        item.number = index
    db.commit()
    return True


def update_page(db: Session, page: models.Page, image: str) -> None:
    page.image = image
    db.commit()
    db.refresh(page)


def create_block(db: Session, page: models.Page) -> models.Block:
    block = models.Block(original="", translation="")
    page.blocks.append(block)
    db.commit()
    db.refresh(block)
    return block


def remove_last_block(db: Session, page: models.Page) -> bool:
    if not page.blocks:
        return False
    page.blocks.pop()
    db.commit()
    return True


def update_block(
    db: Session, block: models.Block, data: schemas.BlockUpdate
) -> None:
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(block, field, value)
    db.commit()
    db.refresh(block)

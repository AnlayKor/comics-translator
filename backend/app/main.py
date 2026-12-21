from contextlib import asynccontextmanager

from fastapi import FastAPI
from sqlalchemy.orm import Session

from app import models
from app.auth import hash_password
from app.database import Base, SessionLocal, engine
from app.routes import auth, blocks, chapters, pages, projects, terms


def seed(db: Session):
    if db.query(models.Project).count() == 0:
        project = models.Project()
        chapter = models.Chapter(number=1, pages=[models.Page(number=1, blocks=[
            models.Block(original="Оригинал", translation="Перевод", comment="Комментарий"),
            models.Block(original="Оригинал", translation=""),
            models.Block(original="Оригинал", translation=""),
        ])])
        project.chapters.append(chapter)
        db.add(project)
    if db.query(models.Term).count() == 0:
        for _ in range(3):
            db.add(models.Term(source="Термин", target="Перевод"))
    if db.query(models.User).count() == 0:
        db.add(models.User(name="Имя переводчика", email="translator@example.com", password_hash=hash_password("password"), role="translator", team="Моя команда"))
        db.add(models.User(name="Имя редактора", email="editor@example.com", password_hash=hash_password("password"), role="editor", team="Моя команда"))
    db.commit()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        seed(db)
    yield


app = FastAPI(title="Кабинет переводчика зарубежных комиксов", lifespan=lifespan)

app.include_router(auth.router)
app.include_router(projects.router)
app.include_router(chapters.router)
app.include_router(pages.router)
app.include_router(blocks.router)
app.include_router(terms.router)

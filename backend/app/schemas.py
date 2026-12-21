from typing import Literal

from pydantic import BaseModel, ConfigDict


class BlockRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    original: str
    translation: str
    comment: str | None


class BlockUpdate(BaseModel):
    original: str | None = None
    translation: str | None = None
    comment: str | None = None


class PageRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    number: int
    image: str | None
    blocks: list[BlockRead]


class PageUpdate(BaseModel):
    image: str | None = None


class ChapterRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    number: int
    title: str
    status: str
    pages: list[PageRead]


class ChapterUpdate(BaseModel):
    status: Literal["in-progress", "review", "done"]


class ProjectRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    status: str
    cover: str | None
    chapters: list[ChapterRead]


class ProjectUpdate(BaseModel):
    description: str | None = None
    status: Literal["in-progress", "done"] | None = None
    cover: str | None = None


class TermRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    source: str
    target: str


class ProjectsResponse(BaseModel):
    projects: list[ProjectRead]


class TermsResponse(BaseModel):
    terms: list[TermRead]


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    role: Literal["translator", "editor"]
    team: str


class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    role: Literal["translator", "editor"]
    team: str = ""


class LoginRequest(BaseModel):
    email: str
    password: str


class AuthResponse(BaseModel):
    token: str
    user: UserRead

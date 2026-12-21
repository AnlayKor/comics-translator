from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app import crud, schemas
from app.auth import create_token, get_current_user, verify_password
from app.database import get_db

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=schemas.AuthResponse)
def register(data: schemas.RegisterRequest, db: Session = Depends(get_db)):
    if len(data.name.strip()) == 0 or len(data.password) < 4:
        raise HTTPException(status_code=400, detail="Заполните имя и пароль (не менее 4 символов)")
    if crud.get_user_by_email(db, data.email.strip().lower()):
        raise HTTPException(status_code=400, detail="Пользователь с таким email уже существует")
    user = crud.create_user(db, data)
    return {"token": create_token(user.id), "user": user}


@router.post("/login", response_model=schemas.AuthResponse)
def login(data: schemas.LoginRequest, db: Session = Depends(get_db)):
    user = crud.get_user_by_email(db, data.email.strip().lower())
    if user is None or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Неверный email или пароль")
    return {"token": create_token(user.id), "user": user}


@router.get("/me", response_model=schemas.UserRead)
def me(current_user=Depends(get_current_user)):
    return current_user

from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from bson import ObjectId

from app.db.mongodb import get_db
from app.models.schemas import UserCreate, UserPublic, Token
from app.core.security import hash_password, verify_password, create_access_token


router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/signup", response_model=UserPublic, status_code=status.HTTP_201_CREATED)
@router.post("/register", response_model=UserPublic, status_code=status.HTTP_201_CREATED)
async def signup(user_in: UserCreate):
  db = get_db()
  existing = await db["users"].find_one({"email": user_in.email})
  if existing:
    raise HTTPException(status_code=400, detail="Email already registered.")

  doc = {
    "username": user_in.username,
    "email": user_in.email,
    "password_hash": hash_password(user_in.password),
    "created_at": datetime.utcnow(),
  }
  result = await db["users"].insert_one(doc)

  return UserPublic(
    id=str(result.inserted_id),
    username=user_in.username,
    email=user_in.email,
    created_at=doc["created_at"],
  )


@router.post("/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
  """
  Standard username/password login using email as username.
  """
  db = get_db()
  user = await db["users"].find_one({"email": form_data.username})
  if not user:
    raise HTTPException(status_code=400, detail="Incorrect email or password.")

  if not verify_password(form_data.password, user["password_hash"]):
    raise HTTPException(status_code=400, detail="Incorrect email or password.")

  access_token = create_access_token(str(user["_id"]))
  return Token(access_token=access_token)


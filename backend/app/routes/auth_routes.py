
from datetime import datetime, timezone

from bson import ObjectId
from fastapi import APIRouter, HTTPException, Request, Depends
from pymongo.errors import DuplicateKeyError

from app.models.user import UserRegister, UserLogin
from app.services.auth_service import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user
)

router = APIRouter()


@router.post("/register", status_code=201)
async def register(user: UserRegister, request: Request):
    database = request.app.state.database

    existing_user = await database.users.find_one(
        {"email": user.email}
    )

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists"
        )

    user_data = {
        "email": user.email,
        "password_hash": hash_password(user.password),
        "created_at": datetime.now(timezone.utc)
    }

    try:
        result = await database.users.insert_one(user_data)
    except DuplicateKeyError:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists"
        )

    token = create_access_token(user.email)

    return {
        "message": "Registration successful",
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": str(result.inserted_id),
            "email": user.email
        }
    }


@router.post("/login")
async def login(user: UserLogin, request: Request):
    database = request.app.state.database

    existing_user = await database.users.find_one(
        {"email": user.email}
    )

    if not existing_user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not verify_password(
        user.password,
        existing_user["password_hash"]
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    token = create_access_token(user.email)

    return {
        "message": "Login successful",
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": str(existing_user["_id"]),
            "email": existing_user["email"]
        }
    }


@router.get("/me")
async def get_me(
    request: Request,
    email: str = Depends(get_current_user)
):
    database = request.app.state.database

    user = await database.users.find_one(
        {"email": email},
        {"password_hash": 0}
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return {
        "id": str(user["_id"]),
        "email": user["email"],
        "created_at": user.get("created_at")
    }

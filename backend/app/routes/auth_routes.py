
from datetime import datetime, timezone

from bson import ObjectId
from fastapi import APIRouter, HTTPException, Request, Depends
from pymongo.errors import DuplicateKeyError

from app.models.user import (
    UserRegister,
    UserLogin,
    UserProfileUpdate,
    UserPasswordUpdate,
    UserPreferencesUpdate
)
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
    "user": {
        "id": str(user["_id"]),
        "full_name": user.get("full_name", ""),
        "email": user["email"],
        "created_at": user.get("created_at")
    }
}

@router.put("/profile")
async def update_profile(
    profile: UserProfileUpdate,
    request: Request,
    email: str = Depends(get_current_user)
):
    database = request.app.state.database

    result = await database.users.update_one(
        {"email": email},
        {
            "$set": {
                "full_name": profile.full_name
            }
        }
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    user = await database.users.find_one(
        {"email": email},
        {"password_hash": 0}
    )

    return {
        "message": "Profile updated successfully",
        "user": {
            "id": str(user["_id"]),
            "full_name": user.get("full_name", ""),
            "email": user["email"],
            "created_at": user.get("created_at")
        }
    }

@router.put("/change-password")
async def change_password(
    password_data: UserPasswordUpdate,
    request: Request,
    email: str = Depends(get_current_user)
):
    database = request.app.state.database

    # Find the logged-in user
    user = await database.users.find_one(
        {"email": email}
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    # Verify the current password
    if not verify_password(
        password_data.current_password,
        user["password_hash"]
    ):
        raise HTTPException(
            status_code=400,
            detail="Current password is incorrect"
        )

    # Prevent using the same password again
    if password_data.current_password == password_data.new_password:
        raise HTTPException(
            status_code=400,
            detail="New password must be different from current password"
        )

    # Hash and save the new password
    new_password_hash = hash_password(
        password_data.new_password
    )

    await database.users.update_one(
        {"email": email},
        {
            "$set": {
                "password_hash": new_password_hash
            }
        }
    )

    return {
        "message": "Password changed successfully"
    }

@router.get("/preferences")
async def get_preferences(
    request: Request,
    email: str = Depends(get_current_user)
):
    database = request.app.state.database

    user = await database.users.find_one(
        {"email": email},
        {"preferences": 1}
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    preferences = user.get("preferences", {})

    return {
        "preferences": {
            "email_notifications": preferences.get(
                "email_notifications", True
            ),
            "job_match_updates": preferences.get(
                "job_match_updates", True
            ),
            "skill_reminders": preferences.get(
                "skill_reminders", True
            )
        }
    }


@router.put("/preferences")
async def update_preferences(
    preferences: UserPreferencesUpdate,
    request: Request,
    email: str = Depends(get_current_user)
):
    database = request.app.state.database

    result = await database.users.update_one(
        {"email": email},
        {
            "$set": {
                "preferences": preferences.model_dump()
            }
        }
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return {
        "message": "Preferences updated successfully",
        "preferences": preferences.model_dump()
    }


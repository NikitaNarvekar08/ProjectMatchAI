
from datetime import datetime, timezone

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Request

from app.services.auth_service import get_current_user


router = APIRouter()


def serialize_notification(notification):
    return {
        "id": str(notification["_id"]),
        "title": notification["title"],
        "message": notification["message"],
        "type": notification["type"],
        "is_read": notification["is_read"],
        "created_at": notification["created_at"].isoformat()
    }


# Get all notifications for the logged-in user
@router.get("/")
async def get_notifications(
    request: Request,
    current_user: str = Depends(get_current_user)
):
    database = request.app.state.database

    cursor = database.notifications.find(
        {"owner_email": current_user}
    ).sort("created_at", -1)

    notifications = await cursor.to_list(length=100)

    unread_count = await database.notifications.count_documents({
        "owner_email": current_user,
        "is_read": False
    })

    return {
        "total_notifications": len(notifications),
        "unread_count": unread_count,
        "notifications": [
            serialize_notification(item)
            for item in notifications
        ]
    }


# Create a notification
@router.post("/")
async def create_notification(
    request: Request,
    current_user: str = Depends(get_current_user)
):
    database = request.app.state.database

    data = await request.json()

    title = str(data.get("title", "")).strip()
    message = str(data.get("message", "")).strip()
    notification_type = str(data.get("type", "general")).strip()

    if not title or not message:
        raise HTTPException(
            status_code=400,
            detail="Title and message are required"
        )

    if len(title) > 100 or len(message) > 500:
        raise HTTPException(
            status_code=400,
            detail="Title or message is too long"
        )

    if notification_type not in [
        "general",
        "job_analysis",
        "skill_gap",
        "project"
    ]:
        raise HTTPException(
            status_code=400,
            detail="Invalid notification type"
        )

    notification = {
        "owner_email": current_user,
        "title": title,
        "message": message,
        "type": notification_type,
        "is_read": False,
        "created_at": datetime.now(timezone.utc)
    }

    result = await database.notifications.insert_one(notification)

    notification["_id"] = result.inserted_id

    return {
        "message": "Notification created successfully",
        "notification": serialize_notification(notification)
    }


# Mark a notification as read
@router.put("/{notification_id}/read")
async def mark_notification_as_read(
    notification_id: str,
    request: Request,
    current_user: str = Depends(get_current_user)
):
    if not ObjectId.is_valid(notification_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid notification ID"
        )

    database = request.app.state.database

    result = await database.notifications.update_one(
        {
            "_id": ObjectId(notification_id),
            "owner_email": current_user
        },
        {
            "$set": {
                "is_read": True
            }
        }
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Notification not found"
        )

    return {
        "message": "Notification marked as read"
    }


# Delete a notification
@router.delete("/{notification_id}")
async def delete_notification(
    notification_id: str,
    request: Request,
    current_user: str = Depends(get_current_user)
):
    if not ObjectId.is_valid(notification_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid notification ID"
        )

    database = request.app.state.database

    result = await database.notifications.delete_one(
        {
            "_id": ObjectId(notification_id),
            "owner_email": current_user
        }
    )

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Notification not found"
        )

    return {
        "message": "Notification deleted successfully"
    }

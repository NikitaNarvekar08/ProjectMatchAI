
from datetime import datetime, timezone

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Request

from app.models.project import ProjectCreate, ProjectUpdate
from app.services.auth_service import get_current_user


router = APIRouter()


def serialize_project(project):
    return {
        "id": str(project["_id"]),
        "name": project["name"],
        "description": project["description"],
        "category": project["category"],
        "technologies": project["technologies"],
        "github_url": project.get("github_url"),
        "live_demo_url": project.get("live_demo_url"),
        "owner_email": project["owner_email"],
        "created_at": project["created_at"],
        "updated_at": project["updated_at"],
    }


@router.post("/", status_code=201)
async def create_project(
    project: ProjectCreate,
    request: Request,
    current_user: str = Depends(get_current_user)
):
    database = request.app.state.database

    project_data = project.model_dump()

    # Clean project details
    project_data["name"] = project_data["name"].strip()
    project_data["description"] = project_data["description"].strip()
    project_data["category"] = project_data["category"].strip()

    project_data["technologies"] = [
        technology.strip()
        for technology in project_data["technologies"]
        if technology.strip()
    ]

    if not project_data["technologies"]:
        raise HTTPException(
            status_code=400,
            detail="At least one technology is required"
        )

    project_data["owner_email"] = current_user

    project_data["created_at"] = datetime.now(timezone.utc)
    project_data["updated_at"] = datetime.now(timezone.utc)

    result = await database.projects.insert_one(project_data)

    saved_project = await database.projects.find_one(
        {"_id": result.inserted_id}
    )

    return {
        "message": "Project created successfully",
        "project": serialize_project(saved_project)
    }


@router.get("/")
async def get_projects(
    request: Request,
    current_user: str = Depends(get_current_user)
):
    database = request.app.state.database

    projects = await database.projects.find(
        {"owner_email": current_user}
    ).sort("created_at", -1).to_list(length=1000)

    return {
        "total": len(projects),
        "projects": [
            serialize_project(project)
            for project in projects
        ]
    }


@router.get("/{project_id}")
async def get_project(
    project_id: str,
    request: Request,
    current_user: str = Depends(get_current_user)
):
    if not ObjectId.is_valid(project_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid project ID"
        )

    database = request.app.state.database

    project = await database.projects.find_one({
        "_id": ObjectId(project_id),
        "owner_email": current_user
    })

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    return {
        "project": serialize_project(project)
    }


@router.put("/{project_id}")
async def update_project(
    project_id: str,
    project: ProjectUpdate,
    request: Request,
    current_user: str = Depends(get_current_user)
):
    if not ObjectId.is_valid(project_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid project ID"
        )

    database = request.app.state.database

    update_data = project.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No project details provided for update"
        )

    # Clean text fields when supplied
    for field in ["name", "description", "category"]:
        if field in update_data and update_data[field] is not None:
            update_data[field] = update_data[field].strip()

    if "technologies" in update_data and update_data["technologies"] is not None:
        update_data["technologies"] = [
            technology.strip()
            for technology in update_data["technologies"]
            if technology.strip()
        ]

        if not update_data["technologies"]:
            raise HTTPException(
                status_code=400,
                detail="At least one technology is required"
            )

    update_data["updated_at"] = datetime.now(timezone.utc)

    result = await database.projects.update_one(
        {
            "_id": ObjectId(project_id),
            "owner_email": current_user
        },
        {
            "$set": update_data
        }
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    updated_project = await database.projects.find_one({
        "_id": ObjectId(project_id),
        "owner_email": current_user
    })

    return {
        "message": "Project updated successfully",
        "project": serialize_project(updated_project)
    }


@router.delete("/{project_id}")
async def delete_project(
    project_id: str,
    request: Request,
    current_user: str = Depends(get_current_user)
):
    if not ObjectId.is_valid(project_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid project ID"
        )

    database = request.app.state.database

    result = await database.projects.delete_one({
        "_id": ObjectId(project_id),
        "owner_email": current_user
    })

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    return {
        "message": "Project deleted successfully"
    }

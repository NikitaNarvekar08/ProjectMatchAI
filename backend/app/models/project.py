
from typing import Optional

from pydantic import BaseModel, Field


class ProjectCreate(BaseModel):
    name: str = Field(
        min_length=2,
        max_length=100
    )

    description: str = Field(
        min_length=10,
        max_length=1000
    )

    category: str = Field(
        min_length=2,
        max_length=50
    )

    technologies: list[str] = Field(
        min_length=1,
        max_length=20
    )

    github_url: Optional[str] = None
    live_demo_url: Optional[str] = None


class ProjectUpdate(BaseModel):
    name: Optional[str] = Field(
        default=None,
        min_length=2,
        max_length=100
    )

    description: Optional[str] = Field(
        default=None,
        min_length=10,
        max_length=1000
    )

    category: Optional[str] = Field(
        default=None,
        min_length=2,
        max_length=50
    )

    technologies: Optional[list[str]] = Field(
        default=None,
        min_length=1,
        max_length=20
    )

    github_url: Optional[str] = None
    live_demo_url: Optional[str] = None

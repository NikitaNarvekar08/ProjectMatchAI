
from typing import Optional

from pydantic import BaseModel, Field, field_validator


class ProjectCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    description: str = Field(min_length=10, max_length=1000)
    category: str = Field(min_length=2, max_length=50)

    technologies: list[str] = Field(
        min_length=1,
        max_length=20
    )

    github_url: Optional[str] = None
    live_demo_url: Optional[str] = None

    @field_validator("name", "description", "category", mode="before")
    @classmethod
    def strip_text_fields(cls, value):
        if isinstance(value, str):
            return value.strip()
        return value

    @field_validator("technologies", mode="before")
    @classmethod
    def clean_technologies(cls, value):
        if isinstance(value, list):
            cleaned = [
                item.strip() if isinstance(item, str) else item
                for item in value
            ]

            if any(
                isinstance(item, str) and not item
                for item in cleaned
            ):
                raise ValueError("Technology entries cannot be empty")

            return cleaned

        return value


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

    @field_validator("name", "description", "category", mode="before")
    @classmethod
    def strip_text_fields(cls, value):
        if isinstance(value, str):
            return value.strip()
        return value

    @field_validator("technologies", mode="before")
    @classmethod
    def clean_technologies(cls, value):
        if isinstance(value, list):
            cleaned = [
                item.strip() if isinstance(item, str) else item
                for item in value
            ]

            if any(
                isinstance(item, str) and not item
                for item in cleaned
            ):
                raise ValueError("Technology entries cannot be empty")

            return cleaned

        return value

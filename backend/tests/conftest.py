
from contextlib import asynccontextmanager

import pytest
from fastapi.testclient import TestClient
from pymongo import AsyncMongoClient

from app.main import app
from app.database.connection import MONGODB_URL


TEST_DATABASE_NAME = "projectmatch_ai_test"


@pytest.fixture
def client():
    """
    Create a FastAPI test client connected to an isolated
    MongoDB test database.
    """

    original_lifespan = app.router.lifespan_context

    @asynccontextmanager
    async def test_lifespan(test_app):
        mongo_client = AsyncMongoClient(
            MONGODB_URL,
            serverSelectionTimeoutMS=5000
        )

        try:
            # Verify MongoDB connection
            await mongo_client.admin.command("ping")

            # Use only the separate test database
            await mongo_client.drop_database(TEST_DATABASE_NAME)

            test_app.state.database = mongo_client[TEST_DATABASE_NAME]

            # Create the same unique email index as the application
            await test_app.state.database.users.create_index(
                "email",
                unique=True
            )

            yield

        finally:
            # Remove test data only
            await mongo_client.drop_database(TEST_DATABASE_NAME)
            await mongo_client.close()

    try:
        # Replace normal application startup for testing
        app.router.lifespan_context = test_lifespan

        with TestClient(app) as test_client:
            yield test_client

    finally:
        # Restore original application lifespan
        app.router.lifespan_context = original_lifespan


import os
from pathlib import Path

from dotenv import load_dotenv
from pymongo import AsyncMongoClient

# Load environment variables from backend/.env
BACKEND_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BACKEND_DIR / ".env")

# MongoDB configuration
MONGODB_URL = os.getenv(
    "MONGODB_URL",
    "mongodb://127.0.0.1:27017"
)

DATABASE_NAME = os.getenv(
    "DATABASE_NAME",
    "projectmatch_ai"
)

# MongoDB client and database references
client = AsyncMongoClient(
    MONGODB_URL,
    serverSelectionTimeoutMS=5000
)

database = client[DATABASE_NAME]


async def connect_to_mongodb():
    """Connect to MongoDB and verify the connection."""
    try:
        await client.admin.command("ping")

        print("MongoDB connection successful!")
        print(f"Database: {DATABASE_NAME}")

    except Exception as error:
        print(f"MongoDB connection failed: {error}")
        raise


async def close_mongodb_connection():
    """Close the MongoDB connection."""
    await client.close()
    print("MongoDB connection closed.")


def get_database():
    """Return the application database."""
    return database

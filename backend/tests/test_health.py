class UnhealthyDatabase:
    async def command(self, operation):
        raise ConnectionError("MongoDB is unavailable")


def test_health_check_success(client):
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json() == {
        "status": "healthy",
        "database": "connected",
        "database_name": "projectmatch_ai",
    }


def test_health_check_database_unavailable(client):
    client.app.state.database = UnhealthyDatabase()

    response = client.get("/api/health")

    assert response.status_code == 503
    assert response.json() == {
        "status": "unhealthy",
        "database": "disconnected",
    }

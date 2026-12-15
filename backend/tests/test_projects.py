
def register_and_get_token(client):
    """Register a test user and return the JWT token."""

    response = client.post(
        "/api/auth/register",
        json={
            "email": "projecttester@example.com",
            "password": "Password123"
        }
    )

    assert response.status_code == 201

    return response.json()["access_token"]


def get_auth_headers(token):
    return {
        "Authorization": f"Bearer {token}"
    }


def sample_project():
    return {
        "name": "Portfolio Website",
        "description": "A personal portfolio website built using React and Python.",
        "category": "Web Development",
        "technologies": ["React", "Python", "FastAPI"],
        "github_url": "https://github.com/example/portfolio",
        "live_demo_url": "https://example.com"
    }


def test_create_project(client):
    token = register_and_get_token(client)

    response = client.post(
        "/api/projects/",
        json=sample_project(),
        headers=get_auth_headers(token)
    )

    assert response.status_code == 201

    data = response.json()["project"]

    assert data["name"] == "Portfolio Website"
    assert data["category"] == "Web Development"
    assert data["technologies"] == ["React", "Python", "FastAPI"]
    assert data["owner_email"] == "projecttester@example.com"


def test_get_all_projects(client):
    token = register_and_get_token(client)

    headers = get_auth_headers(token)

    client.post(
        "/api/projects/",
        json=sample_project(),
        headers=headers
    )

    response = client.get(
        "/api/projects/",
        headers=headers
    )

    assert response.status_code == 200

    data = response.json()

    assert data["total"] == 1
    assert len(data["projects"]) == 1
    assert data["projects"][0]["name"] == "Portfolio Website"


def test_get_project_by_id(client):
    token = register_and_get_token(client)

    headers = get_auth_headers(token)

    create_response = client.post(
        "/api/projects/",
        json=sample_project(),
        headers=headers
    )

    project_id = create_response.json()["project"]["id"]

    response = client.get(
        f"/api/projects/{project_id}",
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["project"]["id"] == project_id


def test_update_project(client):
    token = register_and_get_token(client)

    headers = get_auth_headers(token)

    create_response = client.post(
        "/api/projects/",
        json=sample_project(),
        headers=headers
    )

    project_id = create_response.json()["project"]["id"]

    response = client.put(
        f"/api/projects/{project_id}",
        json={
            "name": "Updated Portfolio Website",
            "category": "Full Stack Development"
        },
        headers=headers
    )

    assert response.status_code == 200

    updated_project = response.json()["project"]

    assert updated_project["name"] == "Updated Portfolio Website"
    assert updated_project["category"] == "Full Stack Development"


def test_delete_project(client):
    token = register_and_get_token(client)

    headers = get_auth_headers(token)

    create_response = client.post(
        "/api/projects/",
        json=sample_project(),
        headers=headers
    )

    project_id = create_response.json()["project"]["id"]

    delete_response = client.delete(
        f"/api/projects/{project_id}",
        headers=headers
    )

    assert delete_response.status_code == 200
    assert delete_response.json()["message"] == "Project deleted successfully"

    get_response = client.get(
        f"/api/projects/{project_id}",
        headers=headers
    )

    assert get_response.status_code == 404


def test_create_project_without_token(client):
    response = client.post(
        "/api/projects/",
        json=sample_project()
    )

    assert response.status_code == 401


def test_get_project_with_invalid_id(client):
    token = register_and_get_token(client)

    response = client.get(
        "/api/projects/invalid-id",
        headers=get_auth_headers(token)
    )

    assert response.status_code == 400


def test_create_project_with_invalid_data(client):
    token = register_and_get_token(client)

    response = client.post(
        "/api/projects/",
        json={
            "name": "A",
            "description": "Short",
            "category": "X",
            "technologies": []
        },
        headers=get_auth_headers(token)
    )

    assert response.status_code == 422

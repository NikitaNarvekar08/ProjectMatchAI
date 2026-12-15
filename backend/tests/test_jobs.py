
def register_and_get_token(client):
    response = client.post(
        "/api/auth/register",
        json={
            "email": "jobtester@example.com",
            "password": "Password123"
        }
    )

    assert response.status_code == 201

    return response.json()["access_token"]


def get_auth_headers(token):
    return {
        "Authorization": f"Bearer {token}"
    }


def create_test_project(client, headers):
    response = client.post(
        "/api/projects/",
        json={
            "name": "AI Portfolio Platform",
            "description": (
                "An AI powered portfolio platform "
                "developed using Python React FastAPI and MongoDB."
            ),
            "category": "AI Development",
            "technologies": [
                "Python",
                "React",
                "FastAPI",
                "MongoDB"
            ]
        },
        headers=headers
    )

    assert response.status_code == 201

    return response.json()["project"]["id"]


def sample_job_description():
    return """
    We are looking for a Full Stack Developer.

    Required skills include Python, React, FastAPI,
    MongoDB, SQL, JavaScript, Git and REST API development.

    The candidate should have knowledge of software
    development, problem solving and web application development.
    """


def create_test_analysis(client, headers):
    response = client.post(
        "/api/jobs/analyze",
        json={
            "job_description": sample_job_description()
        },
        headers=headers
    )

    assert response.status_code == 200

    return response.json()


def test_analyze_job_success(client):
    token = register_and_get_token(client)
    headers = get_auth_headers(token)

    create_test_project(client, headers)

    response = client.post(
        "/api/jobs/analyze",
        json={
            "job_description": sample_job_description()
        },
        headers=headers
    )

    assert response.status_code == 200

    data = response.json()

    assert data["message"] == "Job analysis completed successfully"
    assert data["total_projects_analyzed"] == 1
    assert data["total_job_skills"] > 0
    assert data["analysis_id"]
    assert len(data["project_results"]) == 1


def test_analysis_is_saved_in_history(client):
    token = register_and_get_token(client)
    headers = get_auth_headers(token)

    create_test_project(client, headers)

    create_test_analysis(client, headers)

    response = client.get(
        "/api/jobs/history",
        headers=headers
    )

    assert response.status_code == 200

    data = response.json()

    assert data["total_analyses"] == 1
    assert len(data["analyses"]) == 1


def test_get_analysis_details(client):
    token = register_and_get_token(client)
    headers = get_auth_headers(token)

    create_test_project(client, headers)

    analysis = create_test_analysis(client, headers)

    analysis_id = analysis["analysis_id"]

    response = client.get(
        f"/api/jobs/history/{analysis_id}",
        headers=headers
    )

    assert response.status_code == 200

    data = response.json()

    assert data["analysis_id"] == analysis_id
    assert data["job_description"] == sample_job_description().strip()
    assert "owner_email" not in data


def test_delete_analysis(client):
    token = register_and_get_token(client)
    headers = get_auth_headers(token)

    create_test_project(client, headers)

    analysis = create_test_analysis(client, headers)

    analysis_id = analysis["analysis_id"]

    response = client.delete(
        f"/api/jobs/history/{analysis_id}",
        headers=headers
    )

    assert response.status_code == 200

    assert response.json()["message"] == (
        "Job analysis deleted successfully."
    )

    history_response = client.get(
        "/api/jobs/history",
        headers=headers
    )

    assert history_response.status_code == 200
    assert history_response.json()["total_analyses"] == 0


def test_analyze_job_without_project(client):
    token = register_and_get_token(client)

    response = client.post(
        "/api/jobs/analyze",
        json={
            "job_description": sample_job_description()
        },
        headers=get_auth_headers(token)
    )

    assert response.status_code == 400

    assert response.json()["detail"] == (
        "Please add at least one project before analyzing a job."
    )


def test_analyze_job_with_short_description(client):
    token = register_and_get_token(client)
    headers = get_auth_headers(token)

    response = client.post(
        "/api/jobs/analyze",
        json={
            "job_description": "Python developer"
        },
        headers=headers
    )

    assert response.status_code == 422


def test_get_analysis_with_invalid_id(client):
    token = register_and_get_token(client)

    response = client.get(
        "/api/jobs/history/invalid-id",
        headers=get_auth_headers(token)
    )

    assert response.status_code == 400


def test_analyze_job_without_token(client):
    response = client.post(
        "/api/jobs/analyze",
        json={
            "job_description": sample_job_description()
        }
    )

    assert response.status_code == 401


def test_get_analysis_history_without_token(client):
    response = client.get("/api/jobs/history")

    assert response.status_code == 401

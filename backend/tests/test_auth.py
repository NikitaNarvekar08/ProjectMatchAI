
def test_register_success(client):
    response = client.post(
        "/api/auth/register",
        json={
            "email": "testuser@example.com",
            "password": "Password123"
        }
    )

    assert response.status_code == 201

    data = response.json()

    assert data["message"] == "Registration successful"
    assert data["user"]["email"] == "testuser@example.com"
    assert data["access_token"]
    assert data["token_type"] == "bearer"


def test_register_duplicate_email(client):
    user_data = {
        "email": "duplicate@example.com",
        "password": "Password123"
    }

    first_response = client.post(
        "/api/auth/register",
        json=user_data
    )

    second_response = client.post(
        "/api/auth/register",
        json=user_data
    )

    assert first_response.status_code == 201
    assert second_response.status_code == 409


def test_register_invalid_email(client):
    response = client.post(
        "/api/auth/register",
        json={
            "email": "invalid-email",
            "password": "Password123"
        }
    )

    assert response.status_code == 422


def test_register_short_password(client):
    response = client.post(
        "/api/auth/register",
        json={
            "email": "short@example.com",
            "password": "123"
        }
    )

    assert response.status_code == 422


def test_login_success(client):
    client.post(
        "/api/auth/register",
        json={
            "email": "login@example.com",
            "password": "Password123"
        }
    )

    response = client.post(
        "/api/auth/login",
        json={
            "email": "login@example.com",
            "password": "Password123"
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["message"] == "Login successful"
    assert data["user"]["email"] == "login@example.com"
    assert data["access_token"]


def test_login_wrong_password(client):
    client.post(
        "/api/auth/register",
        json={
            "email": "wrongpass@example.com",
            "password": "Password123"
        }
    )

    response = client.post(
        "/api/auth/login",
        json={
            "email": "wrongpass@example.com",
            "password": "WrongPassword123"
        }
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid email or password"


def test_get_profile_with_token(client):
    register_response = client.post(
        "/api/auth/register",
        json={
            "email": "profile@example.com",
            "password": "Password123"
        }
    )

    token = register_response.json()["access_token"]

    response = client.get(
        "/api/auth/me",
        headers={
            "Authorization": f"Bearer {token}"
        }
    )

    assert response.status_code == 200

    data = response.json()["user"]

    assert data["email"] == "profile@example.com"
    assert "id" in data

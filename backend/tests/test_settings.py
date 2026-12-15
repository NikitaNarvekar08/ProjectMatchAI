
# --------------------------------------------------
# Helper functions
# --------------------------------------------------

def register_and_get_token(client):
    """Register a test user and return the JWT token."""

    response = client.post(
        "/api/auth/register",
        json={
            "email": "settingstester@example.com",
            "password": "Password123"
        }
    )

    assert response.status_code == 201

    return response.json()["access_token"]


def get_auth_headers(token):
    return {
        "Authorization": f"Bearer {token}"
    }


# --------------------------------------------------
# TEST 1: Get user profile
# --------------------------------------------------

def test_get_profile(client):

    token = register_and_get_token(client)
    headers = get_auth_headers(token)

    response = client.get(
        "/api/auth/me",
        headers=headers
    )

    assert response.status_code == 200

    user = response.json()["user"]

    assert user["email"] == "settingstester@example.com"
    assert user["full_name"] == ""


# --------------------------------------------------
# TEST 2: Update profile successfully
# --------------------------------------------------

def test_update_profile(client):

    token = register_and_get_token(client)
    headers = get_auth_headers(token)

    response = client.put(
        "/api/auth/profile",
        headers=headers,
        json={
            "full_name": "Test Developer"
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["message"] == "Profile updated successfully"
    assert data["user"]["full_name"] == "Test Developer"


# --------------------------------------------------
# TEST 3: Profile name is trimmed
# --------------------------------------------------

def test_update_profile_with_spaces(client):

    token = register_and_get_token(client)
    headers = get_auth_headers(token)

    response = client.put(
        "/api/auth/profile",
        headers=headers,
        json={
            "full_name": "  Test Developer  "
        }
    )

    assert response.status_code == 200

    assert response.json()["user"]["full_name"] == "Test Developer"


# --------------------------------------------------
# TEST 4: Reject short profile name
# --------------------------------------------------

def test_update_profile_with_short_name(client):

    token = register_and_get_token(client)
    headers = get_auth_headers(token)

    response = client.put(
        "/api/auth/profile",
        headers=headers,
        json={
            "full_name": "A"
        }
    )

    assert response.status_code == 422


# --------------------------------------------------
# TEST 5: Change password successfully
# --------------------------------------------------

def test_change_password_success(client):

    token = register_and_get_token(client)
    headers = get_auth_headers(token)

    response = client.put(
        "/api/auth/change-password",
        headers=headers,
        json={
            "current_password": "Password123",
            "new_password": "NewPassword123"
        }
    )

    assert response.status_code == 200

    assert response.json()["message"] == (
        "Password changed successfully"
    )

    # Verify login using the new password
    login_response = client.post(
        "/api/auth/login",
        json={
            "email": "settingstester@example.com",
            "password": "NewPassword123"
        }
    )

    assert login_response.status_code == 200


# --------------------------------------------------
# TEST 6: Reject incorrect current password
# --------------------------------------------------

def test_change_password_wrong_current_password(client):

    token = register_and_get_token(client)
    headers = get_auth_headers(token)

    response = client.put(
        "/api/auth/change-password",
        headers=headers,
        json={
            "current_password": "WrongPassword123",
            "new_password": "NewPassword123"
        }
    )

    assert response.status_code == 400

    assert response.json()["detail"] == (
        "Current password is incorrect"
    )


# --------------------------------------------------
# TEST 7: Reject same current and new password
# --------------------------------------------------

def test_change_password_same_password(client):

    token = register_and_get_token(client)
    headers = get_auth_headers(token)

    response = client.put(
        "/api/auth/change-password",
        headers=headers,
        json={
            "current_password": "Password123",
            "new_password": "Password123"
        }
    )

    assert response.status_code == 400


# --------------------------------------------------
# TEST 8: Reject short new password
# --------------------------------------------------

def test_change_password_short_new_password(client):

    token = register_and_get_token(client)
    headers = get_auth_headers(token)

    response = client.put(
        "/api/auth/change-password",
        headers=headers,
        json={
            "current_password": "Password123",
            "new_password": "short"
        }
    )

    assert response.status_code == 422


# --------------------------------------------------
# TEST 9: Get default preferences
# --------------------------------------------------

def test_get_default_preferences(client):

    token = register_and_get_token(client)
    headers = get_auth_headers(token)

    response = client.get(
        "/api/auth/preferences",
        headers=headers
    )

    assert response.status_code == 200

    preferences = response.json()["preferences"]

    assert preferences["email_notifications"] is True
    assert preferences["job_match_updates"] is True
    assert preferences["skill_reminders"] is True


# --------------------------------------------------
# TEST 10: Update preferences successfully
# --------------------------------------------------

def test_update_preferences(client):

    token = register_and_get_token(client)
    headers = get_auth_headers(token)

    response = client.put(
        "/api/auth/preferences",
        headers=headers,
        json={
            "email_notifications": False,
            "job_match_updates": True,
            "skill_reminders": False
        }
    )

    assert response.status_code == 200

    preferences = response.json()["preferences"]

    assert preferences["email_notifications"] is False
    assert preferences["job_match_updates"] is True
    assert preferences["skill_reminders"] is False


# --------------------------------------------------
# TEST 11: Verify preferences are saved
# --------------------------------------------------

def test_preferences_persistence(client):

    token = register_and_get_token(client)
    headers = get_auth_headers(token)

    client.put(
        "/api/auth/preferences",
        headers=headers,
        json={
            "email_notifications": False,
            "job_match_updates": False,
            "skill_reminders": True
        }
    )

    response = client.get(
        "/api/auth/preferences",
        headers=headers
    )

    assert response.status_code == 200

    preferences = response.json()["preferences"]

    assert preferences["email_notifications"] is False
    assert preferences["job_match_updates"] is False
    assert preferences["skill_reminders"] is True


# --------------------------------------------------
# TEST 12: Reject unauthenticated profile access
# --------------------------------------------------

def test_get_profile_without_token(client):

    response = client.get("/api/auth/me")

    assert response.status_code == 401


# --------------------------------------------------
# TEST 13: Reject unauthenticated preferences access
# --------------------------------------------------

def test_get_preferences_without_token(client):

    response = client.get("/api/auth/preferences")

    assert response.status_code == 401

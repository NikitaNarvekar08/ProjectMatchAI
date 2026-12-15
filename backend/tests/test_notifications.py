
def register_and_get_token(client):
    """Register a test user and return the JWT token."""

    response = client.post(
        "/api/auth/register",
        json={
            "full_name": "Notification Tester",
            "email": "notificationtester@example.com",
            "password": "Password123"
        }
    )

    assert response.status_code == 201

    return response.json()["access_token"]


def get_auth_headers(token):
    return {
        "Authorization": f"Bearer {token}"
    }


def create_sample_notification(client, headers):
    """Create a sample notification for testing."""

    response = client.post(
        "/api/notifications/",
        headers=headers,
        json={
            "title": "Job Analysis Completed",
            "message": "Your job analysis has been completed successfully.",
            "type": "job_analysis"
        }
    )

    assert response.status_code == 200

    return response.json()["notification"]


# --------------------------------------------------
# TEST 1: Create notification successfully
# --------------------------------------------------

def test_create_notification(client):

    token = register_and_get_token(client)
    headers = get_auth_headers(token)

    response = client.post(
        "/api/notifications/",
        headers=headers,
        json={
            "title": "Job Analysis Completed",
            "message": "Your job analysis is ready.",
            "type": "job_analysis"
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["message"] == "Notification created successfully"
    assert data["notification"]["title"] == "Job Analysis Completed"
    assert data["notification"]["type"] == "job_analysis"
    assert data["notification"]["is_read"] is False


# --------------------------------------------------
# TEST 2: Get all notifications
# --------------------------------------------------

def test_get_notifications(client):

    token = register_and_get_token(client)
    headers = get_auth_headers(token)

    create_sample_notification(client, headers)

    response = client.get(
        "/api/notifications/",
        headers=headers
    )

    assert response.status_code == 200

    data = response.json()

    assert data["total_notifications"] == 1
    assert data["unread_count"] == 1
    assert len(data["notifications"]) == 1


# --------------------------------------------------
# TEST 3: Mark notification as read
# --------------------------------------------------

def test_mark_notification_as_read(client):

    token = register_and_get_token(client)
    headers = get_auth_headers(token)

    notification = create_sample_notification(client, headers)

    notification_id = notification["id"]

    response = client.put(
        f"/api/notifications/{notification_id}/read",
        headers=headers
    )

    assert response.status_code == 200

    assert response.json()["message"] == (
        "Notification marked as read"
    )

    # Verify unread count becomes zero
    history_response = client.get(
        "/api/notifications/",
        headers=headers
    )

    assert history_response.json()["unread_count"] == 0


# --------------------------------------------------
# TEST 4: Delete notification
# --------------------------------------------------

def test_delete_notification(client):

    token = register_and_get_token(client)
    headers = get_auth_headers(token)

    notification = create_sample_notification(client, headers)

    notification_id = notification["id"]

    response = client.delete(
        f"/api/notifications/{notification_id}",
        headers=headers
    )

    assert response.status_code == 200

    assert response.json()["message"] == (
        "Notification deleted successfully"
    )

    # Verify notification is deleted
    history_response = client.get(
        "/api/notifications/",
        headers=headers
    )

    assert history_response.json()["total_notifications"] == 0


# --------------------------------------------------
# TEST 5: Create notification without title
# --------------------------------------------------

def test_create_notification_without_title(client):

    token = register_and_get_token(client)
    headers = get_auth_headers(token)

    response = client.post(
        "/api/notifications/",
        headers=headers,
        json={
            "title": "",
            "message": "Test notification",
            "type": "general"
        }
    )

    assert response.status_code == 400


# --------------------------------------------------
# TEST 6: Create notification with invalid type
# --------------------------------------------------

def test_create_notification_with_invalid_type(client):

    token = register_and_get_token(client)
    headers = get_auth_headers(token)

    response = client.post(
        "/api/notifications/",
        headers=headers,
        json={
            "title": "Test Notification",
            "message": "Testing invalid notification type.",
            "type": "invalid_type"
        }
    )

    assert response.status_code == 400


# --------------------------------------------------
# TEST 7: Mark notification with invalid ID
# --------------------------------------------------

def test_mark_notification_with_invalid_id(client):

    token = register_and_get_token(client)
    headers = get_auth_headers(token)

    response = client.put(
        "/api/notifications/invalid-id/read",
        headers=headers
    )

    assert response.status_code == 400


# --------------------------------------------------
# TEST 8: Delete notification with invalid ID
# --------------------------------------------------

def test_delete_notification_with_invalid_id(client):

    token = register_and_get_token(client)
    headers = get_auth_headers(token)

    response = client.delete(
        "/api/notifications/invalid-id",
        headers=headers
    )

    assert response.status_code == 400


# --------------------------------------------------
# TEST 9: Get notifications without token
# --------------------------------------------------

def test_get_notifications_without_token(client):

    response = client.get("/api/notifications/")

    assert response.status_code == 401


# --------------------------------------------------
# TEST 10: Create notification without token
# --------------------------------------------------

def test_create_notification_without_token(client):

    response = client.post(
        "/api/notifications/",
        json={
            "title": "Test Notification",
            "message": "Testing unauthorized access.",
            "type": "general"
        }
    )

    assert response.status_code == 401

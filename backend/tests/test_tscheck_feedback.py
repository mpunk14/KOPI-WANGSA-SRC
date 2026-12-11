import uuid


def test_feedback_accepts_rating_and_message(client):
    message = f"tscheck-feedback-{uuid.uuid4().hex}"
    response = client.post(
        "/feedback",
        json={"category": "review", "message": message, "rating": 4},
    )
    assert response.status_code == 200, response.text
    body = response.json()
    assert body["status"] == "received"
    assert body["id"]
    assert "Feedback kamu sudah diterima" in body["message"]

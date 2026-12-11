import uuid


def test_referral_returns_shared_status(client):
    # Unique marker documents this isolated check invocation; the endpoint is stateless.
    marker = f"tscheck-referral-{uuid.uuid4().hex}"
    response = client.post("/referrals", headers={"X-TSCheck-Marker": marker})
    assert response.status_code == 200, response.text
    body = response.json()
    assert body["status"] == "shared"
    assert body["id"]
    assert "referral" in body["message"].lower()

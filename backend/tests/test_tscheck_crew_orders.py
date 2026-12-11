import httpx


def test_crew_orders_expose_sla_fields():
    response = httpx.get("http://localhost:8001/api/crew/orders", timeout=10)
    assert response.status_code == 200
    payload = response.json()
    assert payload["orders"]
    order = payload["orders"][0]
    for key in ("elapsed_minutes", "is_overdue", "priority"):
        assert key in order
    assert order["priority"] in ("normal", "prioritas")

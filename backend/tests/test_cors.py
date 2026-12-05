import pytest


ALLOWED_ORIGINS = [
    "https://rx-resolve-ai.vercel.app",
    "https://rx-resolve-gkfi13357-bhoomika0910s-projects.vercel.app",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

DISALLOWED_ORIGINS = [
    "https://evil.example.com",
    "https://rx-resolve-gkfi13357-otheruser-projects.vercel.app",
    "https://rx-resolve-ai.vercel.app.evil.com",
]


@pytest.mark.parametrize("origin", ALLOWED_ORIGINS)
def test_cors_preflight_allows_configured_origins(client, origin):
    res = client.options(
        "/api/login",
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "Authorization, Content-Type, Accept",
        },
    )
    assert res.status_code == 200
    assert res.headers.get("access-control-allow-origin") == origin
    assert res.headers.get("access-control-allow-credentials") == "true"

    allowed_methods = res.headers.get("access-control-allow-methods", "")
    for method in ("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"):
        assert method in allowed_methods

    allowed_headers = res.headers.get("access-control-allow-headers", "").lower()
    assert "authorization" in allowed_headers
    assert "content-type" in allowed_headers
    assert "accept" in allowed_headers


@pytest.mark.parametrize("origin", DISALLOWED_ORIGINS)
def test_cors_preflight_rejects_untrusted_origins(client, origin):
    res = client.options(
        "/api/login",
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "Content-Type",
        },
    )
    assert res.status_code == 400
    assert "access-control-allow-origin" not in res.headers


def test_login_post_with_preview_origin_succeeds(client):
    preview_origin = "https://rx-resolve-gkfi13357-bhoomika0910s-projects.vercel.app"
    res = client.post(
        "/api/login",
        json={"username": "admin", "password": "admin123"},
        headers={"Origin": preview_origin},
    )
    assert res.status_code == 200
    assert res.headers.get("access-control-allow-origin") == preview_origin
    assert res.headers.get("access-control-allow-credentials") == "true"
    assert "token" in res.json()

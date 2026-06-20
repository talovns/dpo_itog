from datetime import datetime, timedelta, timezone
from hashlib import sha256
from re import fullmatch
from secrets import token_urlsafe
from urllib.parse import urlparse

from fastapi import Header, HTTPException

from app.schemas import AuthResponse, AuthUser


USERS: list[dict[str, str | int]] = [
    {
        "id": 1,
        "email": "player@demo.ru",
        "password_hash": sha256("demo123".encode("utf-8")).hexdigest(),
        "nickname": "Kiro",
        "faceit_url": "https://www.faceit.com/en/players/Kiro",
        "role": "player",
    },
]

ACCESS_TOKEN_EXPIRE_MINUTES = 15
REFRESH_TOKEN_EXPIRE_DAYS = 7
ACCESS_SESSIONS: dict[str, dict[str, datetime | int]] = {}
REFRESH_SESSIONS: dict[str, dict[str, datetime | int]] = {}


def to_auth_user(user: dict[str, str | int]) -> AuthUser:
    return AuthUser(
        id=int(user["id"]),
        email=str(user["email"]),
        nickname=str(user["nickname"]),
        faceit_url=str(user["faceit_url"]),
        role=str(user["role"]),  # type: ignore[arg-type]
    )


def find_user_by_email(email: str) -> dict[str, str | int] | None:
    normalized = email.strip().lower()
    for user in USERS:
        if str(user["email"]).lower() == normalized:
            return user
    return None


def find_user_by_faceit_url(faceit_url: str) -> dict[str, str | int] | None:
    normalized = normalize_faceit_url(faceit_url)
    for user in USERS:
        if normalize_faceit_url(str(user.get("faceit_url", ""))) == normalized:
            return user
    return None


def find_user_by_id(user_id: int) -> dict[str, str | int] | None:
    for user in USERS:
        if user["id"] == user_id:
            return user
    return None


def normalize_faceit_url(faceit_url: str) -> str:
    return faceit_url.strip().rstrip("/")


def nickname_from_faceit_url(faceit_url: str) -> str:
    normalized = normalize_faceit_url(faceit_url)
    parsed = urlparse(normalized)
    if parsed.scheme not in {"http", "https"} or parsed.netloc.lower() not in {"faceit.com", "www.faceit.com"}:
        raise HTTPException(status_code=400, detail="Faceit profile URL is required")

    parts = [part for part in parsed.path.split("/") if part]
    if len(parts) < 3 or parts[-2].lower() != "players":
        raise HTTPException(status_code=400, detail="Faceit profile URL must look like https://www.faceit.com/en/players/nickname")

    nickname = parts[-1].strip()
    if not fullmatch(r"[A-Za-z0-9_-]{2,32}", nickname):
        raise HTTPException(status_code=400, detail="Faceit nickname has invalid format")
    return nickname


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def create_access_token(user_id: int) -> str:
    token = token_urlsafe(32)
    ACCESS_SESSIONS[token] = {
        "user_id": user_id,
        "expires_at": utc_now() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
    }
    return token


def create_refresh_token(user_id: int) -> str:
    token = token_urlsafe(48)
    REFRESH_SESSIONS[token] = {
        "user_id": user_id,
        "expires_at": utc_now() + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS),
    }
    return token


def create_auth_response(user: dict[str, str | int]) -> AuthResponse:
    user_id = int(user["id"])
    return AuthResponse(
        access_token=create_access_token(user_id),
        refresh_token=create_refresh_token(user_id),
        expires_in=ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        user=to_auth_user(user),
    )


def get_current_user(authorization: str | None = Header(default=None)) -> AuthUser:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Authorization required")

    token = authorization.removeprefix("Bearer ").strip()
    session = ACCESS_SESSIONS.get(token)
    if not session:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    if session["expires_at"] <= utc_now():
        ACCESS_SESSIONS.pop(token, None)
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    user = find_user_by_id(int(session["user_id"]))
    if user:
        return to_auth_user(user)
    raise HTTPException(status_code=401, detail="User not found")

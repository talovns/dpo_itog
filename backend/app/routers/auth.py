from hashlib import sha256

from fastapi import APIRouter, Body, Depends, Header, HTTPException

from app.auth import (
    ACCESS_SESSIONS,
    REFRESH_SESSIONS,
    USERS,
    create_auth_response,
    find_user_by_email,
    find_user_by_faceit_url,
    find_user_by_id,
    get_current_user,
    nickname_from_faceit_url,
    normalize_faceit_url,
    utc_now,
)
from app.schemas import AuthResponse, AuthUser, LoginRequest, LogoutRequest, RefreshRequest, RegisterRequest


router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=AuthResponse)
def register(payload: RegisterRequest) -> AuthResponse:
    faceit_url = normalize_faceit_url(payload.faceit_url)
    nickname = nickname_from_faceit_url(faceit_url)
    existing_user = find_user_by_faceit_url(faceit_url)
    if existing_user:
        return create_auth_response(existing_user)

    user = {
        "id": len(USERS) + 1,
        "email": f"{nickname.lower()}@faceit.local",
        "password_hash": "",
        "nickname": nickname,
        "faceit_url": faceit_url,
        "role": "player",
    }
    USERS.append(user)
    return create_auth_response(user)


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest) -> AuthResponse:
    user = find_user_by_email(payload.email)
    password_hash = sha256(payload.password.encode("utf-8")).hexdigest()
    if not user or user["password_hash"] != password_hash:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    return create_auth_response(user)


@router.post("/refresh", response_model=AuthResponse)
def refresh(payload: RefreshRequest) -> AuthResponse:
    session = REFRESH_SESSIONS.pop(payload.refresh_token, None)
    if not session:
        raise HTTPException(status_code=401, detail="Invalid or expired refresh token")

    if session["expires_at"] <= utc_now():
        raise HTTPException(status_code=401, detail="Invalid or expired refresh token")

    user = find_user_by_id(int(session["user_id"]))
    if not user:
        raise HTTPException(status_code=401, detail="User not found")

    return create_auth_response(user)


@router.get("/me", response_model=AuthUser)
def me(current_user: AuthUser = Depends(get_current_user)) -> AuthUser:
    return current_user


@router.post("/logout")
def logout(
    payload: LogoutRequest = Body(default=LogoutRequest()),
    authorization: str | None = Header(default=None),
) -> dict[str, str]:
    if authorization and authorization.startswith("Bearer "):
        ACCESS_SESSIONS.pop(authorization.removeprefix("Bearer ").strip(), None)
    if payload.refresh_token:
        REFRESH_SESSIONS.pop(payload.refresh_token, None)
    return {"status": "ok"}

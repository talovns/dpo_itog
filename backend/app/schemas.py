from typing import Literal

from pydantic import BaseModel, HttpUrl


MatchMode = Literal["ranked", "unranked", "any"]
UserRole = Literal["player"]


class RegisterRequest(BaseModel):
    faceit_url: str


class LoginRequest(BaseModel):
    email: str
    password: str


class RefreshRequest(BaseModel):
    refresh_token: str


class LogoutRequest(BaseModel):
    refresh_token: str | None = None


class AuthUser(BaseModel):
    id: int
    email: str
    nickname: str
    faceit_url: str
    role: UserRole


class AuthResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int
    user: AuthUser


class Event(BaseModel):
    id: int
    title: str
    location: str
    dates: str
    prize_pool: str
    vrs_points: str
    access: str
    format: str
    warning: str
    tags: list[str]


class Player(BaseModel):
    id: int
    nickname: str
    real_name: str
    role: str
    country: str
    age: int
    elo: int
    faceit_level: int
    hltv_rating: float
    avg_kills: float
    adr: float
    kast: float
    maps_played: int
    kd: float
    invite_min_elo: int
    mode: MatchMode
    preferred_event: str
    achievements: list[str]
    hltv_url: HttpUrl
    faceit_url: HttpUrl
    photo: str


class Team(BaseModel):
    id: int
    name: str
    region: str
    average_elo: int
    min_elo: int
    mode: MatchMode
    languages: list[str]
    needed_roles: list[str]
    event: str
    prize_pool: str
    description: str
    requirements: list[str]
    roster: list[Player]


class Profile(BaseModel):
    nickname: str
    real_name: str
    country: str
    current_team: str
    role: str
    elo: int
    faceit_level: int
    hltv_rating: float
    avg_kills: float
    adr: float
    kast: float
    kd: float
    invite_min_elo: int
    mode: MatchMode
    preferred_event: str
    hltv_url: str
    faceit_url: str
    photo: str
    about: str
    achievements: list[str]
    team_goals: list[str]


class Notification(BaseModel):
    id: int
    title: str
    message: str
    team_name: str
    event: str
    target_type: Literal["invite", "team_application"] = "invite"
    target_id: int = 1
    is_read: bool = False


class Invite(BaseModel):
    id: int
    team_name: str
    event: str
    role: str
    message: str
    languages: list[str]
    prize_pool: str
    status: Literal["new", "accepted", "declined"] = "new"


class TeamApplication(BaseModel):
    id: int
    team_name: str
    event: str
    player_nickname: str
    player_elo: int
    role: str
    message: str
    status: Literal["new", "viewed", "accepted", "declined"] = "new"


class CreateTeamRequest(BaseModel):
    name: str
    event: str
    min_elo: int
    mode: MatchMode = "any"
    languages: list[str]
    needed_roles: list[str]
    requirements: list[str]
    description: str

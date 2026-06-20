from re import fullmatch

from fastapi import APIRouter, Depends, HTTPException

from app.auth import get_current_user
from app.mock_data import APPLICATIONS, EVENTS, INVITES, NOTIFICATIONS, PLAYERS, PROFILE, TEAMS
from app.schemas import AuthUser, CreateTeamRequest, Event, Invite, Notification, Player, Profile, Team, TeamApplication


router = APIRouter(prefix="/api", tags=["mock-data"])


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/events", response_model=list[Event])
def list_events(_: AuthUser = Depends(get_current_user)) -> list[Event]:
    return EVENTS


@router.get("/teams", response_model=list[Team])
def list_teams(_: AuthUser = Depends(get_current_user)) -> list[Team]:
    return TEAMS


@router.post("/teams", response_model=Team)
def create_team(payload: CreateTeamRequest, _: AuthUser = Depends(get_current_user)) -> Team:
    team_name = payload.name.strip()
    if not fullmatch(r"[A-Za-z0-9 ]+", team_name):
        raise HTTPException(status_code=400, detail="Team name must use English letters, numbers, and spaces")
    if any(team.name.lower() == team_name.lower() for team in TEAMS):
        raise HTTPException(status_code=409, detail="Team name is already taken")

    team = Team(
        id=max((team.id for team in TEAMS), default=0) + 1,
        name=team_name,
        region="User Team",
        average_elo=payload.min_elo,
        min_elo=payload.min_elo,
        mode=payload.mode,
        languages=payload.languages,
        needed_roles=payload.needed_roles,
        event=payload.event,
        prize_pool="TBD",
        description=payload.description,
        requirements=payload.requirements,
        roster=[],
    )
    TEAMS.append(team)
    return team


@router.get("/teams/{team_id}", response_model=Team)
def get_team(team_id: int, _: AuthUser = Depends(get_current_user)) -> Team:
    for team in TEAMS:
        if team.id == team_id:
            return team
    raise HTTPException(status_code=404, detail="Team not found")


@router.get("/players", response_model=list[Player])
def list_players(_: AuthUser = Depends(get_current_user)) -> list[Player]:
    return PLAYERS


@router.get("/players/{player_id}", response_model=Player)
def get_player(player_id: int, _: AuthUser = Depends(get_current_user)) -> Player:
    for player in PLAYERS:
        if player.id == player_id:
            return player
    raise HTTPException(status_code=404, detail="Player not found")


@router.get("/profile", response_model=Profile)
def get_profile(current_user: AuthUser = Depends(get_current_user)) -> Profile:
    return PROFILE.model_copy(
        update={
            "nickname": current_user.nickname,
            "real_name": current_user.nickname,
            "faceit_url": current_user.faceit_url,
            "photo": current_user.nickname[:2].upper(),
            "current_team": PROFILE.current_team if current_user.nickname.lower() == "kiro" else "",
        },
    )


@router.get("/notifications", response_model=list[Notification])
def list_notifications(_: AuthUser = Depends(get_current_user)) -> list[Notification]:
    return NOTIFICATIONS


@router.get("/invites", response_model=list[Invite])
def list_invites(_: AuthUser = Depends(get_current_user)) -> list[Invite]:
    return INVITES


@router.get("/applications", response_model=list[TeamApplication])
def list_applications(_: AuthUser = Depends(get_current_user)) -> list[TeamApplication]:
    return APPLICATIONS


@router.post("/notifications/{notification_id}/read", response_model=Notification)
def mark_notification_read(
    notification_id: int,
    _: AuthUser = Depends(get_current_user),
) -> Notification:
    for notification in NOTIFICATIONS:
        if notification.id == notification_id:
            notification.is_read = True
            return notification
    raise HTTPException(status_code=404, detail="Notification not found")

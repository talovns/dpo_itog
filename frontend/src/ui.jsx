import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  CalendarDays,
  ExternalLink,
  Flag,
  Gamepad2,
  Bell,
  CheckCircle2,
  Languages,
  LogOut,
  Medal,
  Send,
  Shield,
  Trash2,
  Trophy,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import { request } from "./api.js";

const ACCESS_TOKEN_KEY = "cs_team_finder_access_token";
const REFRESH_TOKEN_KEY = "cs_team_finder_refresh_token";
const LANGUAGE_KEY = "cs_team_finder_language";
const SUPPORTED_LANGUAGES = ["ru", "en", "es", "zh", "pt"];
const ROLE_OPTIONS = ["Rifler", "AWP", "IGL", "Entry", "Support", "Anchor", "Lurker"];

function getTabs(t) {
  return [
    { id: "events", label: t("events"), icon: Trophy },
    { id: "teams", label: t("teams"), icon: Shield },
    { id: "players", label: t("players"), icon: UsersRound },
    { id: "profile", label: t("profile"), icon: UserRound },
  ];
}
function modeLabel(mode, t) {
  const labels = {
    ranked: "Ranked",
    unranked: "Unranked",
    any: t("any"),
  };
  return labels[mode] ?? mode;
}

function fallbackLanguages(player) {
  const byCountry = {
    RU: ["RU"],
    KZ: ["RU", "EN"],
    DE: ["DE", "EN"],
    UA: ["UA", "EN"],
    PL: ["PL", "EN"],
    ES: ["ES", "EN"],
    JP: ["JP", "EN"],
  };
  return player.languages?.length ? player.languages : byCountry[player.country] ?? ["EN"];
}

function statusLabel(status, t) {
  const labels = {
    new: t("newStatus"),
    sent: t("sentStatus"),
    viewed: t("viewedStatus"),
    accepted: t("acceptedStatus"),
    declined: t("declinedStatus"),
  };
  return labels[status] ?? status;
}

function averageRosterElo(roster, fallbackElo) {
  const safeRoster = Array.isArray(roster) ? roster : [];

  if (safeRoster.length === 0) {
    return fallbackElo;
  }

  return Math.round(safeRoster.reduce((sum, player) => sum + Number(player.elo ?? 0), 0) / safeRoster.length);
}

export function playNotificationSound() {
  try {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) {
      return;
    }

    const context = new AudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(880, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(1320, context.currentTime + 0.08);
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.12, context.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.18);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.2);
  } catch {
    // Browsers can block sound before the first user gesture.
  }
}

function detailUrl(kind, id) {
  const url = new URL(window.location.href);
  url.search = "";
  url.searchParams.set(kind, id);
  return url.toString();
}

function openDetailWindow(kind, id) {
  window.open(detailUrl(kind, id), "_blank", "noopener,noreferrer");
}

function LanguageSwitcher({ language, setLanguage }) {
  function chooseLanguage(nextLanguage) {
    localStorage.setItem(LANGUAGE_KEY, nextLanguage);
    setLanguage(nextLanguage);
  }

  return (
    <label className="language-select" aria-label="Language">
      <Languages size={16} />
      <select onChange={(event) => chooseLanguage(event.target.value)} value={language}>
        {SUPPORTED_LANGUAGES.map((option) => (
          <option key={option} value={option}>
            {option.toUpperCase()}
          </option>
        ))}
      </select>
    </label>
  );
}

function Avatar({ value }) {
  return <div className="avatar">{value}</div>;
}

function Stat({ label, value }) {
  return (
    <div className="stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export function AuthScreen({ onAuth, language, setLanguage, t }) {
  const [form, setForm] = useState({
    faceit_url: "https://www.faceit.com/en/players/Kiro",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const auth = await request("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ faceit_url: form.faceit_url }),
      });
      localStorage.setItem(ACCESS_TOKEN_KEY, auth.access_token);
      localStorage.setItem(REFRESH_TOKEN_KEY, auth.refresh_token);
      onAuth(auth.user, auth.access_token, auth.refresh_token);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-copy">
        <div className="brand large">
          <div className="brand-mark">
            <Gamepad2 size={24} />
          </div>
          <div>
            <p>CS Team Finder</p>
            <span>{t("authSubtitle")}</span>
          </div>
        </div>
        <h1>{t("authTitle")}</h1>
        <p>
          {t("authCopy")}
        </p>
        <LanguageSwitcher language={language} setLanguage={setLanguage} />
      </section>

      <form className="auth-card" onSubmit={submit}>
        <label>
          {t("faceitProfile")}
          <input
            name="faceit_url"
            onChange={updateField}
            placeholder="https://www.faceit.com/en/players/Kiro"
            required
            type="url"
            value={form.faceit_url}
          />
        </label>

        {error && <div className="api-error">{error}</div>}

        <button className="primary-action wide" disabled={isSubmitting} type="submit">
          {isSubmitting ? t("checking") : t("continueWithFaceit")}
        </button>
      </form>
    </main>
  );
}

export function ShellHeader({
  activeTab,
  setActiveTab,
  user,
  notifications,
  language,
  setLanguage,
  onReadNotification,
  onOpenNotification,
  onLogout,
  t,
}) {
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const unreadCount = notifications.filter((notification) => !notification.is_read).length;
  const tabs = getTabs(t);

  return (
    <header className="app-header">
      <div className="brand">
        <div className="brand-mark">
          <Gamepad2 size={22} />
          </div>
          <div>
            <p>CS Team Finder</p>
          <span>{t("brandSubtitle")}</span>
          </div>
        </div>

      <nav className="tab-bar" aria-label={t("appSections")}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              className={activeTab === tab.id ? "tab active" : "tab"}
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              type="button"
              title={tab.label}
            >
              <Icon size={17} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="user-chip">
        <div className={isNotificationsOpen ? "notification-box open" : "notification-box"}>
          <button
            className="notification-title"
            onClick={() => setIsNotificationsOpen((value) => !value)}
            type="button"
          >
            <Bell size={17} />
            <span>{unreadCount}</span>
          </button>
          <div className="notification-menu">
            {notifications.length === 0 && <p>{t("noNotifications")}</p>}
            {notifications.map((notification) => (
              <button
                className={notification.is_read ? "notification-item read" : "notification-item"}
                key={notification.id}
                onClick={() => {
                  setIsNotificationsOpen(false);
                  onOpenNotification(notification);
                }}
                type="button"
              >
                <strong>{notification.title}</strong>
                <span>{notification.message}</span>
              </button>
            ))}
          </div>
        </div>
        <LanguageSwitcher language={language} setLanguage={setLanguage} />
        <span>{user.nickname}</span>
        <button className="icon-button" onClick={onLogout} title={t("logout")} type="button">
          <LogOut size={17} />
        </button>
      </div>
    </header>
  );
}

export function EventsView({ events, onApplyEvent, t }) {
  return (
    <main className="view">
      <section className="headline">
        <div>
          <span className="eyebrow">{t("openEvents")}</span>
          <h1>{t("eventsTitle")}</h1>
        </div>
        <div className="headline-panel">
          <AlertTriangle size={21} />
          <p>{t("vrsWarning")}</p>
        </div>
      </section>

      <section className="event-grid">
        {events.map((event) => (
          <article className="event-card" key={event.id}>
            <div className="event-top">
              <div>
                <h2>{event.title}</h2>
                <p>{event.location}</p>
              </div>
              <Trophy size={24} />
            </div>
            <div className="meta-row">
              <span>
                <CalendarDays size={15} />
                {event.dates}
              </span>
              <span>
                <Medal size={15} />
                {event.prize_pool}
              </span>
            </div>
            <div className="vrs-box">
              <strong>VRS</strong>
              <p>{event.vrs_points}</p>
            </div>
            <p className="muted">{event.access}</p>
            <p className="muted">{event.format}</p>
            <div className="warning">
              <AlertTriangle size={16} />
              <span>{event.warning}</span>
            </div>
            <div className="tag-row">
              {event.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
            <button className="primary-action wide" onClick={() => onApplyEvent(event)} type="button">
              <Send size={16} />
              {t("applyTournament")}
            </button>
          </article>
        ))}
      </section>
    </main>
  );
}

export function currentUserPlayer(user, profile) {
  return {
    id: `user-${user.id}`,
    nickname: user.nickname,
    real_name: profile?.real_name ?? user.nickname,
    role: profile?.role ?? "Player",
    country: profile?.country ?? "RU",
    age: 0,
    elo: profile?.elo ?? 2500,
    faceit_level: profile?.faceit_level ?? 10,
    hltv_rating: profile?.hltv_rating ?? 1.0,
    avg_kills: profile?.avg_kills ?? 16.0,
    adr: profile?.adr ?? 75.0,
    kast: profile?.kast ?? 72.0,
    maps_played: 0,
    kd: profile?.kd ?? 1.0,
    invite_min_elo: profile?.invite_min_elo ?? profile?.elo ?? 2500,
    mode: profile?.mode ?? "ranked",
    preferred_event: profile?.preferred_event ?? profile?.team_goals?.[0] ?? "Open qualifier",
    achievements: profile?.achievements ?? [],
    hltv_url: profile?.hltv_url ?? "#",
    faceit_url: profile?.faceit_url ?? user.faceit_url,
    photo: profile?.photo ?? user.nickname.slice(0, 2).toUpperCase(),
    is_current_user: true,
  };
}

function teamWithCurrentUser(team, user, profile) {
  if (!team || team.name !== profile?.current_team) {
    return team;
  }

  const userPlayer = currentUserPlayer(user, profile);
  const roster = team.roster.some((player) => player.nickname === user.nickname)
    ? team.roster
    : [userPlayer, ...team.roster];

  return {
    ...team,
    roster,
    average_elo: averageRosterElo(roster, team.min_elo),
  };
}

function TeamDetail({
  team,
  t,
  showOpenButton = false,
  isMyTeam = false,
  hasApplied = false,
  hasOwnTeam = false,
  onRespondTeam,
}) {
  const isRespondDisabled = hasApplied || hasOwnTeam;
  const respondLabel = hasApplied
    ? t("alreadyApplied")
    : hasOwnTeam
      ? t("alreadyHasTeamButton")
      : t("respond");

  return (
    <section className="detail-pane">
      <div className="detail-header">
        <div>
          <span className="eyebrow">{team.region}</span>
          {isMyTeam && <span className="team-badge">{t("myTeamBadge")}</span>}
          <h1>{team.name}</h1>
          <p>{team.description}</p>
        </div>
        <div className="detail-actions">
          {showOpenButton && (
            <button className="primary-action secondary" onClick={() => openDetailWindow("team", team.id)} type="button">
              <ExternalLink size={16} />
              {t("viewDetails")}
            </button>
          )}
          {!isMyTeam && (
            <button
              className={isRespondDisabled ? "primary-action secondary" : "primary-action"}
              disabled={isRespondDisabled}
              onClick={() => onRespondTeam?.(team)}
              type="button"
            >
              {isRespondDisabled ? <CheckCircle2 size={16} /> : <Send size={16} />}
              {respondLabel}
            </button>
          )}
        </div>
      </div>

      <div className="stats-grid">
        <Stat label={t("averageElo")} value={team.average_elo} />
        <Stat label={t("minimum")} value={team.min_elo} />
        <Stat label={t("matches")} value={modeLabel(team.mode, t)} />
        <Stat label={t("languages")} value={team.languages.join(", ")} />
        <Stat label={t("prizePool")} value={team.prize_pool} />
      </div>

      <div className="split">
        <div>
          <h3>{t("neededRoles")}</h3>
          <div className="tag-row">
            {team.needed_roles.map((role) => (
              <span key={role}>{role}</span>
            ))}
          </div>
        </div>
        <div>
          <h3>{t("requirements")}</h3>
          <ul className="clean-list">
            {team.requirements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <h3>{t("rosterStats")}</h3>
      <div className="roster-grid">
        {team.roster.map((player) => (
          <article className="player-card roster-player-card" key={player.id}>
            <div className="player-head">
              <Avatar value={player.photo} />
              <div>
                <h2>{player.nickname}</h2>
                <p>{player.real_name} · {player.role}</p>
              </div>
            </div>
            <div className="stats-grid tight">
              <Stat label="ELO" value={player.elo} />
              <Stat label={t("minInvite")} value={player.invite_min_elo} />
              <Stat label="HLTV" value={player.hltv_rating} />
              <Stat label="Avg kills" value={player.avg_kills} />
              <Stat label="ADR" value={player.adr} />
              <Stat label="KAST" value={`${player.kast}%`} />
              <Stat label="K/D" value={player.kd} />
            </div>
            <div className="player-meta">
              <span>
                <Flag size={15} />
                {player.country}
              </span>
              <span>
                <BarChart3 size={15} />
                {modeLabel(player.mode, t)}
              </span>
              <span>
                <Languages size={15} />
                {fallbackLanguages(player).join(", ")}
              </span>
            </div>
            <p className="muted">{t("preference")}: {player.preferred_event}</p>
            <ul className="clean-list">
              {player.achievements.slice(0, 2).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="link-row">
              <a href={player.hltv_url} target="_blank" rel="noreferrer">
                HLTV <ExternalLink size={14} />
              </a>
              <a href={player.faceit_url} target="_blank" rel="noreferrer">
                Faceit <ExternalLink size={14} />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function TeamsView({ applications, onRespondTeam, profile, teams, user, t }) {
  const [selectedId, setSelectedId] = useState(null);
  const [filters, setFilters] = useState({
    query: "",
    minAvg: "",
    maxAvg: "",
    mode: "all",
    applicationStatus: "all",
  });
  const augmentedTeams = useMemo(
    () => teams.map((team) => teamWithCurrentUser(team, user, profile)),
    [teams, user, profile],
  );
  const openTeams = useMemo(
    () => {
      const myTeamName = profile?.current_team;
      const myTeam = augmentedTeams.find((team) => team.name === myTeamName);
      const filteredTeams = augmentedTeams.filter((team) => {
        const isMyTeam = team.name === myTeamName;
        const query = filters.query.trim().toLowerCase();

        if (query && !team.name.toLowerCase().includes(query)) {
          return false;
        }

        if (!isMyTeam && team.roster.length >= 5) {
          return false;
        }

        if (!isMyTeam && filters.minAvg && team.average_elo < Number(filters.minAvg)) {
          return false;
        }

        if (!isMyTeam && filters.maxAvg && team.average_elo > Number(filters.maxAvg)) {
          return false;
        }

        if (!isMyTeam && filters.mode !== "all" && team.mode !== filters.mode) {
          return false;
        }

        const hasApplied = applications.some(
          (application) => application.team_name === team.name && application.status !== "declined",
        );

        if (!isMyTeam && filters.applicationStatus === "applied" && !hasApplied) {
          return false;
        }

        if (!isMyTeam && filters.applicationStatus === "not_applied" && hasApplied) {
          return false;
        }

        return true;
      });

      return myTeam
        ? [myTeam, ...filteredTeams.filter((team) => team.id !== myTeam.id)]
        : filteredTeams;
    },
    [augmentedTeams, applications, filters, profile],
  );
  const selectedTeam = useMemo(
    () => openTeams.find((team) => team.id === selectedId) ?? openTeams[0],
    [openTeams, selectedId],
  );

  useEffect(() => {
    if (!selectedTeam && openTeams[0]) {
      setSelectedId(openTeams[0].id);
    }
  }, [selectedTeam, openTeams]);

  function updateFilter(event) {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  }

  return (
    <main className="view two-column">
      <section className="list-pane">
        <div className="section-title">
          <span className="eyebrow">{t("teamListings")}</span>
          <h1>{t("teamsTitle")}</h1>
        </div>
        <div className="team-filters">
          <label className="wide-filter">
            {t("teamNameSearch")}
            <input name="query" onChange={updateFilter} placeholder="Metro Five" value={filters.query} />
          </label>
          <label>
            {t("minAvgElo")}
            <input min="0" name="minAvg" onChange={updateFilter} type="number" value={filters.minAvg} />
          </label>
          <label>
            {t("maxAvgElo")}
            <input min="0" name="maxAvg" onChange={updateFilter} type="number" value={filters.maxAvg} />
          </label>
          <label>
            {t("matchModeFilter")}
            <select name="mode" onChange={updateFilter} value={filters.mode}>
              <option value="all">{t("allModes")}</option>
              <option value="ranked">Ranked</option>
              <option value="unranked">Unranked</option>
            </select>
          </label>
          <label>
            {t("applicationFilter")}
            <select name="applicationStatus" onChange={updateFilter} value={filters.applicationStatus}>
              <option value="all">{t("allApplicationsFilter")}</option>
              <option value="applied">{t("appliedFilter")}</option>
              <option value="not_applied">{t("notAppliedFilter")}</option>
            </select>
          </label>
        </div>
        <div className="stack">
          {openTeams.length === 0 && <p className="muted">{t("noTeamsFound")}</p>}
          {openTeams.map((team) => {
            const isMyTeam = team.name === profile?.current_team;

            return (
            <button
              className={selectedTeam?.id === team.id ? "team-row active" : "team-row"}
              key={team.id}
              onClick={() => setSelectedId(team.id)}
              type="button"
            >
              <div>
                <h2>
                  {team.name}
                  {isMyTeam && <span className="team-badge compact">{t("myTeamBadge")}</span>}
                </h2>
                <p>{team.event}</p>
              </div>
              <div className="row-stats">
                <span>{team.average_elo} avg</span>
                <span>{modeLabel(team.mode, t)}</span>
              </div>
            </button>
            );
          })}
        </div>
      </section>

      {selectedTeam && (
        <TeamDetail
          hasApplied={applications.some((application) => application.team_name === selectedTeam.name && application.status !== "declined")}
          hasOwnTeam={Boolean(profile?.current_team)}
          isMyTeam={selectedTeam.name === profile?.current_team}
          onRespondTeam={onRespondTeam}
          showOpenButton
          team={selectedTeam}
          t={t}
        />
      )}
    </main>
  );
}

export function PlayersView({ players, profile, sentInvites, teams, onCreateTeamRequest, onSendInvite, t }) {
  const [showNoTeamNotice, setShowNoTeamNotice] = useState(false);
  const initialPlayerFilters = {
    query: "",
    minElo: "",
    maxElo: "",
    minHltv: "",
    maxHltv: "",
    minKills: "",
    maxKills: "",
    minAdr: "",
    maxAdr: "",
    minKast: "",
    maxKast: "",
    minKd: "",
    maxKd: "",
    mode: "all",
    language: "all",
    inviteStatus: "all",
  };
  const [draftFilters, setDraftFilters] = useState(initialPlayerFilters);
  const [appliedFilters, setAppliedFilters] = useState(initialPlayerFilters);
  const myTeam = teams.find((team) => team.name === profile?.current_team);
  const languageOptions = useMemo(
    () => Array.from(new Set(players.flatMap((player) => fallbackLanguages(player)))).sort(),
    [players],
  );
  const filteredPlayers = useMemo(
    () =>
      players.filter((player) => {
        const sentInvite = sentInvites.some((invite) => invite.player_id === player.id && invite.status === "sent");
        const query = appliedFilters.query.trim().toLowerCase();
        const checks = [
          [appliedFilters.minElo, player.elo, ">="],
          [appliedFilters.maxElo, player.elo, "<="],
          [appliedFilters.minHltv, player.hltv_rating, ">="],
          [appliedFilters.maxHltv, player.hltv_rating, "<="],
          [appliedFilters.minKills, player.avg_kills, ">="],
          [appliedFilters.maxKills, player.avg_kills, "<="],
          [appliedFilters.minAdr, player.adr, ">="],
          [appliedFilters.maxAdr, player.adr, "<="],
          [appliedFilters.minKast, player.kast, ">="],
          [appliedFilters.maxKast, player.kast, "<="],
          [appliedFilters.minKd, player.kd, ">="],
          [appliedFilters.maxKd, player.kd, "<="],
        ];

        if (
          query
          && ![player.nickname, player.real_name, player.role].some((value) => value.toLowerCase().includes(query))
        ) {
          return false;
        }

        if (appliedFilters.mode !== "all" && player.mode !== appliedFilters.mode) {
          return false;
        }

        if (appliedFilters.language !== "all" && !fallbackLanguages(player).includes(appliedFilters.language)) {
          return false;
        }

        if (appliedFilters.inviteStatus === "sent" && !sentInvite) {
          return false;
        }

        if (appliedFilters.inviteStatus === "not_sent" && sentInvite) {
          return false;
        }

        return checks.every(([filterValue, playerValue, operator]) => {
          if (filterValue === "") {
            return true;
          }

          return operator === ">=" ? playerValue >= Number(filterValue) : playerValue <= Number(filterValue);
        });
      }),
    [players, sentInvites, appliedFilters],
  );

  function clickInvite(player) {
    if (!myTeam) {
      setShowNoTeamNotice(true);
      return;
    }

    onSendInvite(player, myTeam);
  }

  function updatePlayerFilter(event) {
    const { name, value } = event.target;
    setDraftFilters((current) => ({ ...current, [name]: value }));
  }

  const availablePlayers = filteredPlayers.filter(
    (player) => !sentInvites.some((invite) => invite.player_id === player.id && invite.status === "sent"),
  );
  const invitedPlayers = filteredPlayers.filter((player) =>
    sentInvites.some((invite) => invite.player_id === player.id && invite.status === "sent"),
  );

  function renderPlayerCard(player) {
    const sentInvite = sentInvites.find((invite) => invite.player_id === player.id && invite.status === "sent");

    return (
      <article className={sentInvite ? "player-card invited-player-card" : "player-card"} key={player.id}>
        <div className="player-head">
          <Avatar value={player.photo} />
          <div>
            <h2>{player.nickname}</h2>
            <p>{player.real_name} · {player.role}</p>
          </div>
          <button
            className={sentInvite ? "icon-button sent" : "icon-button"}
            disabled={Boolean(sentInvite)}
            onClick={() => clickInvite(player)}
            type="button"
            title={sentInvite ? t("inviteSent") : t("sendInvite")}
          >
            {sentInvite ? <CheckCircle2 size={18} /> : <Send size={18} />}
          </button>
        </div>
        {sentInvite && <p className="invite-sent-label">{t("inviteSent")}: {sentInvite.team_name}</p>}
        <div className="stats-grid tight">
          <Stat label="ELO" value={player.elo} />
          <Stat label={t("minInvite")} value={player.invite_min_elo} />
          <Stat label="HLTV" value={player.hltv_rating} />
          <Stat label="Avg kills" value={player.avg_kills} />
          <Stat label="ADR" value={player.adr} />
          <Stat label="KAST" value={`${player.kast}%`} />
          <Stat label="K/D" value={player.kd} />
        </div>
        <div className="player-meta">
          <span>
            <Flag size={15} />
            {player.country}
          </span>
          <span>
            <BarChart3 size={15} />
            {modeLabel(player.mode, t)}
          </span>
          <span>
            <Languages size={15} />
            {fallbackLanguages(player).join(", ")}
          </span>
        </div>
        <p className="muted">{t("preference")}: {player.preferred_event}</p>
        <ul className="clean-list">
          {player.achievements.slice(0, 2).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div className="link-row">
          <a href={player.hltv_url} target="_blank" rel="noreferrer">
            HLTV <ExternalLink size={14} />
          </a>
          <a href={player.faceit_url} target="_blank" rel="noreferrer">
            Faceit <ExternalLink size={14} />
          </a>
        </div>
      </article>
    );
  }

  return (
    <main className="view">
      {showNoTeamNotice && (
        <div className="modal-backdrop" role="presentation">
          <section className="notice-modal" aria-modal="true" role="dialog">
            <div className="detail-header">
              <div>
                <span className="eyebrow">{t("sendInvite")}</span>
                <h1>{t("noTeamInviteTitle")}</h1>
                <p>{t("noTeamInviteText")}</p>
              </div>
              <button className="icon-button" onClick={() => setShowNoTeamNotice(false)} type="button" title={t("close")}>
                <X size={18} />
              </button>
            </div>
            <button
              className="primary-action wide"
              onClick={() => {
                setShowNoTeamNotice(false);
                onCreateTeamRequest();
              }}
              type="button"
            >
              <Shield size={16} />
              {t("goCreateTeam")}
            </button>
          </section>
        </div>
      )}

      <section className="headline compact">
        <div>
          <span className="eyebrow">{t("candidates")}</span>
          <h1>{t("playersTitle")}</h1>
        </div>
      </section>

      <div className="players-browser">
        <aside className="player-filter-panel">
          <label>
            {t("playerNameSearch")}
            <input name="query" onChange={updatePlayerFilter} placeholder="donk" value={draftFilters.query} />
          </label>
          <div className="filter-group">
            <span>ELO</span>
            <div className="range-row">
              <input min="0" name="minElo" onChange={updatePlayerFilter} placeholder="от 2500" type="number" value={draftFilters.minElo} />
              <input min="0" name="maxElo" onChange={updatePlayerFilter} placeholder="до 3200" type="number" value={draftFilters.maxElo} />
            </div>
          </div>
          <div className="filter-group">
            <span>HLTV</span>
            <div className="range-row">
              <input min="0" name="minHltv" onChange={updatePlayerFilter} placeholder="от 1.00" step="0.01" type="number" value={draftFilters.minHltv} />
              <input min="0" name="maxHltv" onChange={updatePlayerFilter} placeholder="до 1.50" step="0.01" type="number" value={draftFilters.maxHltv} />
            </div>
          </div>
          <div className="filter-group">
            <span>Avg kills</span>
            <div className="range-row">
              <input min="0" name="minKills" onChange={updatePlayerFilter} placeholder="от 16" step="0.1" type="number" value={draftFilters.minKills} />
              <input min="0" name="maxKills" onChange={updatePlayerFilter} placeholder="до 23" step="0.1" type="number" value={draftFilters.maxKills} />
            </div>
          </div>
          <div className="filter-group">
            <span>ADR</span>
            <div className="range-row">
              <input min="0" name="minAdr" onChange={updatePlayerFilter} placeholder="от 70" step="0.1" type="number" value={draftFilters.minAdr} />
              <input min="0" name="maxAdr" onChange={updatePlayerFilter} placeholder="до 105" step="0.1" type="number" value={draftFilters.maxAdr} />
            </div>
          </div>
          <div className="filter-group">
            <span>KAST</span>
            <div className="range-row">
              <input min="0" name="minKast" onChange={updatePlayerFilter} placeholder="от 70" step="0.1" type="number" value={draftFilters.minKast} />
              <input min="0" name="maxKast" onChange={updatePlayerFilter} placeholder="до 80" step="0.1" type="number" value={draftFilters.maxKast} />
            </div>
          </div>
          <div className="filter-group">
            <span>K/D</span>
            <div className="range-row">
              <input min="0" name="minKd" onChange={updatePlayerFilter} placeholder="от 1.00" step="0.01" type="number" value={draftFilters.minKd} />
              <input min="0" name="maxKd" onChange={updatePlayerFilter} placeholder="до 1.50" step="0.01" type="number" value={draftFilters.maxKd} />
            </div>
          </div>
          <label>
            {t("matchModeFilter")}
            <select name="mode" onChange={updatePlayerFilter} value={draftFilters.mode}>
              <option value="all">{t("allModes")}</option>
              <option value="ranked">Ranked</option>
              <option value="unranked">Unranked</option>
            </select>
          </label>
          <label>
            {t("playerLanguageFilter")}
            <select name="language" onChange={updatePlayerFilter} value={draftFilters.language}>
              <option value="all">{t("allModes")}</option>
              {languageOptions.map((language) => (
                <option key={language} value={language}>{language}</option>
              ))}
            </select>
          </label>
          <label>
            {t("inviteFilter")}
            <select name="inviteStatus" onChange={updatePlayerFilter} value={draftFilters.inviteStatus}>
              <option value="all">{t("allInvitesFilter")}</option>
              <option value="sent">{t("invitedFilter")}</option>
              <option value="not_sent">{t("notInvitedFilter")}</option>
            </select>
          </label>
          <button className="primary-action player-search-action" onClick={() => setAppliedFilters(draftFilters)} type="button">
            {t("search")}
          </button>
        </aside>

        <section className="player-results">
          {filteredPlayers.length === 0 && <p className="muted">{t("noPlayersFound")}</p>}
          {availablePlayers.length > 0 && (
            <div className="player-result-section">
              <h3>{t("availablePlayers")}</h3>
              <div className="players-grid">{availablePlayers.map(renderPlayerCard)}</div>
            </div>
          )}
          {invitedPlayers.length > 0 && (
            <div className="player-result-section">
              <h3>{t("invitedPlayers")}</h3>
              <div className="players-grid invited-grid">{invitedPlayers.map(renderPlayerCard)}</div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function PlayerStatsModal({ application, player, onClose, t }) {
  if (!application) {
    return null;
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="stats-modal" aria-modal="true" role="dialog">
        <div className="detail-header">
          <div>
            <span className="eyebrow">{t("playerStats")}</span>
            <h1>{application.player_nickname}</h1>
            <p>{application.team_name} · {application.event}</p>
          </div>
          <button className="icon-button" onClick={onClose} type="button" title={t("close")}>
            <X size={18} />
          </button>
        </div>

        {player ? (
          <>
            <div className="stats-grid">
              <Stat label="ELO" value={player.elo} />
              <Stat label={t("role")} value={player.role} />
              <Stat label="HLTV" value={player.hltv_rating} />
              <Stat label="Avg kills" value={player.avg_kills} />
              <Stat label="ADR" value={player.adr} />
              <Stat label="KAST" value={`${player.kast}%`} />
              <Stat label="K/D" value={player.kd} />
              <Stat label={t("matches")} value={modeLabel(player.mode, t)} />
            </div>
            <div className="player-meta modal-meta">
              <span>
                <Flag size={15} />
                {player.country}
              </span>
              <span>{t("preference")}: {player.preferred_event}</span>
            </div>
            <ul className="clean-list">
              {player.achievements.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="link-row">
              <a href={player.hltv_url} target="_blank" rel="noreferrer">
                HLTV <ExternalLink size={14} />
              </a>
              <a href={player.faceit_url} target="_blank" rel="noreferrer">
                Faceit <ExternalLink size={14} />
              </a>
            </div>
          </>
        ) : (
          <p className="muted">{t("notFound")}</p>
        )}

        <p className="muted">{application.message}</p>
      </section>
    </div>
  );
}

function TeamManagementModal({ team, teams, onClose, onDisbandTeam, onKickPlayer, onSaveTeam, t }) {
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!team) {
      setForm(null);
      return;
    }

    setForm({
      name: team.name,
      event: team.event,
      min_elo: team.min_elo,
      mode: team.mode,
      languages: team.languages.join(", "),
      needed_roles: team.needed_roles.join(", "),
      requirements: team.requirements.join(", "),
      description: team.description,
    });
  }, [team]);

  if (!team || !form) {
    return null;
  }

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function submit(event) {
    event.preventDefault();
    const teamName = form.name.trim();

    if (!/^[A-Za-z0-9 ]+$/.test(teamName)) {
      setError(t("teamNameEnglish"));
      return;
    }

    if (teams.some((item) => item.id !== team.id && item.name.toLowerCase() === teamName.toLowerCase())) {
      setError(t("teamNameTaken"));
      return;
    }

    setError("");
    onSaveTeam(team.id, {
      ...form,
      name: teamName,
      min_elo: Number(form.min_elo),
      average_elo: Number(form.min_elo),
      languages: form.languages.split(",").map((item) => item.trim()).filter(Boolean),
      needed_roles: form.needed_roles.split(",").map((item) => item.trim()).filter(Boolean),
      requirements: form.requirements.split(",").map((item) => item.trim()).filter(Boolean),
    });
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="stats-modal" aria-modal="true" role="dialog">
        <div className="detail-header">
          <div>
            <span className="eyebrow">{t("myTeam")}</span>
            <h1>{team.name}</h1>
            <p>{t("editTeamHint")}</p>
          </div>
          <button className="icon-button" onClick={onClose} type="button" title={t("close")}>
            <X size={18} />
          </button>
        </div>

        <form className="team-form" onSubmit={submit}>
          <label>
            {t("teamName")}
            <input name="name" onChange={updateField} required value={form.name} />
          </label>
          <label>
            {t("eventName")}
            <input name="event" onChange={updateField} required value={form.event} />
          </label>
          <label>
            {t("minElo")}
            <input min="0" name="min_elo" onChange={updateField} required type="number" value={form.min_elo} />
          </label>
          <label>
            {t("matches")}
            <select name="mode" onChange={updateField} value={form.mode}>
              <option value="any">{t("any")}</option>
              <option value="ranked">Ranked</option>
              <option value="unranked">Unranked</option>
            </select>
          </label>
          <label>
            {t("languagesInput")}
            <input name="languages" onChange={updateField} value={form.languages} />
          </label>
          <label>
            {t("neededRolesInput")}
            <input name="needed_roles" onChange={updateField} value={form.needed_roles} />
          </label>
          <label className="wide-field">
            {t("requirementsInput")}
            <textarea name="requirements" onChange={updateField} rows="3" value={form.requirements} />
          </label>
          <label className="wide-field">
            {t("description")}
            <textarea name="description" onChange={updateField} rows="3" value={form.description} />
          </label>
          <button className="primary-action wide" type="submit">
            {t("saveTeam")}
          </button>
          {error && <div className="api-error wide-field">{error}</div>}
        </form>

        <div>
          <h3>{t("rosterStats")}</h3>
          <div className="roster-grid">
            {team.roster.map((player) => (
              <article className="player-mini managed-player" key={player.id}>
                <Avatar value={player.photo} />
                <div>
                  <h4>{player.nickname}</h4>
                  <p>{player.role} · {player.country}</p>
                </div>
                {player.is_current_user ? (
                  <span className="team-badge compact">{t("myTeamBadge")}</span>
                ) : (
                  <button className="primary-action danger" onClick={() => onKickPlayer(team.id, player.id)} type="button">
                    <Trash2 size={16} />
                    {t("kickPlayer")}
                  </button>
                )}
                <span>{player.hltv_rating} HLTV · {player.adr} ADR · {player.kast}% KAST</span>
              </article>
            ))}
          </div>
        </div>

        <button
          className="primary-action danger wide"
          onClick={() => {
            onDisbandTeam(team.id);
            onClose();
          }}
          type="button"
        >
          <Trash2 size={16} />
          {t("disbandTeam")}
        </button>
      </section>
    </div>
  );
}

export function ProfileView({
  profile,
  user,
  invites,
  applications,
  players,
  teams,
  activeTarget,
  onApproveApplication,
  onCreateTeam,
  onDeclineApplication,
  onDeclineInvite,
  onDisbandTeam,
  onKickPlayer,
  onRespondInvite,
  onSaveTeam,
  onStartLookingForTeam,
  onStopLookingForTeam,
  onUpdateProfile,
  onViewApplication,
  createTeamEvent,
  createTeamRequest,
  onCreateTeamEventConsumed,
  onCreateTeamRequestConsumed,
  t,
}) {
  const [showCreateTeam, setShowCreateTeam] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [isTeamManagementOpen, setIsTeamManagementOpen] = useState(false);
  const [createTeamError, setCreateTeamError] = useState("");
  const [applicationStatusFilter, setApplicationStatusFilter] = useState("active");
  const [teamForm, setTeamForm] = useState({
    name: "",
    event: "",
    min_elo: 2500,
    mode: "any",
    languages: "RU, EN",
    needed_roles: "Rifler, Support",
    requirements: "Faceit level 10, праки 4 раза в неделю",
    description: "",
  });

  useEffect(() => {
    if (!createTeamEvent) {
      return;
    }

    setShowCreateTeam(true);
    setTeamForm((current) => ({ ...current, event: createTeamEvent.title }));
    onCreateTeamEventConsumed();
  }, [createTeamEvent, onCreateTeamEventConsumed]);

  useEffect(() => {
    if (!createTeamRequest) {
      return;
    }

    setShowCreateTeam(true);
    onCreateTeamRequestConsumed();
  }, [createTeamRequest, onCreateTeamRequestConsumed]);

  if (!profile) {
    return null;
  }

  function updateTeamForm(event) {
    const { name, value } = event.target;
    setTeamForm((current) => ({ ...current, [name]: value }));
  }

  async function submitTeamForm(event) {
    event.preventDefault();
    const teamName = teamForm.name.trim();

    if (!/^[A-Za-z0-9 ]+$/.test(teamName)) {
      setCreateTeamError(t("teamNameEnglish"));
      return;
    }

    if (teams.some((team) => team.name.toLowerCase() === teamName.toLowerCase())) {
      setCreateTeamError(t("teamNameTaken"));
      return;
    }

    try {
      setCreateTeamError("");
      await onCreateTeam({
        ...teamForm,
        name: teamName,
        min_elo: Number(teamForm.min_elo),
        languages: teamForm.languages.split(",").map((item) => item.trim()).filter(Boolean),
        needed_roles: teamForm.needed_roles.split(",").map((item) => item.trim()).filter(Boolean),
        requirements: teamForm.requirements.split(",").map((item) => item.trim()).filter(Boolean),
      });
      setShowCreateTeam(false);
    } catch (err) {
      setCreateTeamError(err.message);
    }
  }

  const selectedApplicationPlayer = selectedApplication
    ? players.find((player) => player.nickname === selectedApplication.player_nickname)
    : null;
  const myTeam = teams.find((team) => team.name === profile.current_team);
  const hasTeam = Boolean(myTeam);
  const currentPlayer = currentUserPlayer(user, profile);
  const activeInvites = invites.filter((invite) => invite.status !== "declined");
  const visibleApplications = applications.filter((application) => {
    if (applicationStatusFilter === "active") {
      return !["accepted", "declined"].includes(application.status);
    }
    if (applicationStatusFilter === "all") {
      return true;
    }
    return application.status === applicationStatusFilter;
  });
  const acceptedApplications = applications.filter((application) => application.status === "accepted");
  const myTeamForDisplay = myTeam ? teamWithCurrentUser(myTeam, user, profile) : null;

  function openApplicationStats(application) {
    onViewApplication(application);
    setSelectedApplication({ ...application, status: application.status === "new" ? "viewed" : application.status });
  }

  function updateRole(event) {
    onUpdateProfile({ role: event.target.value });
  }

  return (
    <main className="view profile-layout">
      <PlayerStatsModal
        application={selectedApplication}
        onClose={() => setSelectedApplication(null)}
        player={selectedApplicationPlayer}
        t={t}
      />
      <TeamManagementModal
        onClose={() => setIsTeamManagementOpen(false)}
        onDisbandTeam={onDisbandTeam}
        onKickPlayer={onKickPlayer}
        onSaveTeam={onSaveTeam}
        team={isTeamManagementOpen ? myTeamForDisplay : null}
        teams={teams}
        t={t}
      />

      <section className="profile-hero">
        <Avatar value={user.nickname.slice(0, 2).toUpperCase()} />
        <div>
          <span className="eyebrow">{t("myProfile")}</span>
          <h1>{user.nickname}</h1>
          <p>{profile.about}</p>
        </div>
        {!hasTeam && (
          <button className="primary-action" onClick={() => setShowCreateTeam((value) => !value)} type="button">
            <Shield size={16} />
            {t("createTeam")}
          </button>
        )}
      </section>

      {!hasTeam && showCreateTeam && (
        <section className="profile-content">
          <div className="section-title">
            <span className="eyebrow">{t("createTeam")}</span>
            <h1>{t("createTeamHint")}</h1>
          </div>
          <form className="team-form" onSubmit={submitTeamForm}>
            <label>
              {t("teamName")}
              <input name="name" onChange={updateTeamForm} required value={teamForm.name} />
            </label>
            <label>
              {t("eventName")}
              <input name="event" onChange={updateTeamForm} required value={teamForm.event} />
            </label>
            <label>
              {t("minElo")}
              <input min="0" name="min_elo" onChange={updateTeamForm} required type="number" value={teamForm.min_elo} />
            </label>
            <label>
              {t("matches")}
              <select name="mode" onChange={updateTeamForm} value={teamForm.mode}>
                <option value="any">{t("any")}</option>
                <option value="ranked">Ranked</option>
                <option value="unranked">Unranked</option>
              </select>
            </label>
            <label>
              {t("languagesInput")}
              <input name="languages" onChange={updateTeamForm} value={teamForm.languages} />
            </label>
            <label>
              {t("neededRolesInput")}
              <input name="needed_roles" onChange={updateTeamForm} value={teamForm.needed_roles} />
            </label>
            <label className="wide-field">
              {t("requirementsInput")}
              <textarea name="requirements" onChange={updateTeamForm} rows="3" value={teamForm.requirements} />
            </label>
            <label className="wide-field">
              {t("description")}
              <textarea name="description" onChange={updateTeamForm} rows="3" value={teamForm.description} />
            </label>
            <button className="primary-action wide" type="submit">
              {t("saveTeam")}
            </button>
            {createTeamError && <div className="api-error wide-field">{createTeamError}</div>}
          </form>
        </section>
      )}

      <section className="profile-content">
        <div className="stats-grid">
          <Stat label={t("accountRole")} value={t("player")} />
          <Stat label={t("team")} value={profile.current_team} />
          <Stat label="ELO" value={profile.elo} />
        </div>
        <div className="profile-controls">
          <label>
            {t("preferredRole")}
            <select onChange={updateRole} value={profile.role}>
              {ROLE_OPTIONS.map((role) => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
          </label>
          <button className="primary-action secondary" disabled={hasTeam} onClick={onStartLookingForTeam} type="button">
            <Send size={16} />
            {t("startLookingTeam")}
          </button>
          {!hasTeam && profile.is_looking_for_team && (
            <button className="primary-action danger" onClick={onStopLookingForTeam} type="button">
              <X size={16} />
              {t("stopLookingTeam")}
            </button>
          )}
          <span className={hasTeam ? "search-state blocked" : "search-state"}>
            {hasTeam ? t("alreadyHasTeamSearch") : profile.is_looking_for_team ? t("lookingForTeam") : t("startSearchTitle")}
          </span>
        </div>
        {hasTeam && (
          <button className="primary-action secondary profile-team-action" onClick={() => setIsTeamManagementOpen(true)} type="button">
            <Shield size={16} />
            {t("myTeam")}
          </button>
        )}

        <div className="split">
          <div>
            <h3>{t("achievements")}</h3>
            <ul className="clean-list">
              {profile.achievements.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3>{t("goals")}</h3>
            <ul className="clean-list">
              {profile.team_goals.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="profile-content">
        <div className="section-title">
          <span className="eyebrow">{t("faceitStatsSource")}</span>
          <h1>{t("currentPlayerStats")}</h1>
        </div>
        <article className="player-card profile-player-card">
          <div className="player-head">
            <Avatar value={currentPlayer.photo} />
            <div>
              <h2>{currentPlayer.nickname}</h2>
              <p>{currentPlayer.real_name} · {currentPlayer.role}</p>
            </div>
          </div>
          <div className="stats-grid tight">
            <Stat label="ELO" value={currentPlayer.elo} />
            <Stat label={t("minInvite")} value={currentPlayer.invite_min_elo} />
            <Stat label="HLTV" value={currentPlayer.hltv_rating} />
            <Stat label="Avg kills" value={currentPlayer.avg_kills} />
            <Stat label="ADR" value={currentPlayer.adr} />
            <Stat label="KAST" value={`${currentPlayer.kast}%`} />
            <Stat label="K/D" value={currentPlayer.kd} />
          </div>
          <div className="player-meta">
            <span>
              <Flag size={15} />
              {currentPlayer.country}
            </span>
            <span>
              <BarChart3 size={15} />
              {modeLabel(currentPlayer.mode, t)}
            </span>
          </div>
          <p className="muted">{t("preference")}: {currentPlayer.preferred_event}</p>
          <ul className="clean-list">
            {currentPlayer.achievements.slice(0, 2).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="link-row">
            <a href={currentPlayer.hltv_url} target="_blank" rel="noreferrer">
              HLTV <ExternalLink size={14} />
            </a>
            <a href={currentPlayer.faceit_url} target="_blank" rel="noreferrer">
              Faceit <ExternalLink size={14} />
            </a>
          </div>
        </article>
      </section>

      <section className="profile-content">
        <div className="section-title">
          <span className="eyebrow">{t("incomingInvites")}</span>
          <h1>{t("inviteHint")}</h1>
        </div>
        <div className="application-grid">
          {activeInvites.map((invite) => (
            <article
              className={activeTarget?.type === "invite" && activeTarget.id === invite.id ? "application-card highlighted" : "application-card"}
              key={invite.id}
            >
              <div>
                <h2>{invite.team_name}</h2>
                <p>{invite.event}</p>
              </div>
              <div className="tag-row">
                <span>{invite.role}</span>
                <span>{invite.languages.join(", ")}</span>
                <span>{statusLabel(invite.status, t)}</span>
              </div>
              <p className="muted">{invite.message}</p>
              <div className="card-actions">
                <button className="primary-action secondary" onClick={() => openDetailWindow("invite", invite.id)} type="button">
                  <ExternalLink size={16} />
                  {t("openInvite")}
                </button>
                <button className="primary-action" disabled={invite.status === "accepted"} onClick={() => onRespondInvite(invite)} type="button">
                  <Send size={16} />
                  {invite.status === "accepted" ? t("acceptedStatus") : t("respond")}
                </button>
                <button className="primary-action danger" onClick={() => onDeclineInvite(invite)} type="button">
                  <X size={16} />
                  {t("declineInvite")}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="profile-content">
        <div className="section-title">
          <span className="eyebrow">{t("applications")}</span>
          <h1>{t("applicationHint")}</h1>
        </div>
        <div className="inline-filter">
          <label>
            {t("applicationStatusFilter")}
            <select onChange={(event) => setApplicationStatusFilter(event.target.value)} value={applicationStatusFilter}>
              <option value="active">{t("activeApplicationsFilter")}</option>
              <option value="all">{t("allModes")}</option>
              <option value="new">{t("newStatus")}</option>
              <option value="viewed">{t("viewedStatus")}</option>
              <option value="accepted">{t("acceptedStatus")}</option>
              <option value="declined">{t("declinedStatus")}</option>
            </select>
          </label>
        </div>
        <div className="application-grid">
          {visibleApplications.map((application) => (
            <article
              className={activeTarget?.type === "team_application" && activeTarget.id === application.id ? "application-card highlighted" : "application-card"}
              key={application.id}
            >
              <div>
                <h2>{application.player_nickname}</h2>
                <p>{application.team_name} · {application.event}</p>
              </div>
              <div className="tag-row">
                <span>{application.role}</span>
                <span>ELO {application.player_elo}</span>
                <span>{statusLabel(application.status, t)}</span>
              </div>
              <p className="muted">{application.message}</p>
              <div className="card-actions">
                <button className="primary-action secondary" onClick={() => openApplicationStats(application)} type="button">
                  <BarChart3 size={16} />
                  {t("playerStats")}
                </button>
                <button
                  className="primary-action"
                  disabled={["accepted", "declined"].includes(application.status)}
                  onClick={() => onApproveApplication(application)}
                  type="button"
                >
                  <Send size={16} />
                  {t("approveApplication")}
                </button>
                <button className="primary-action danger" disabled={["accepted", "declined"].includes(application.status)} onClick={() => onDeclineApplication(application)} type="button">
                  <X size={16} />
                  {t("declineApplication")}
                </button>
              </div>
            </article>
          ))}
        </div>

        {acceptedApplications.length > 0 && (
          <div className="accepted-applications">
            <h3>{t("acceptedApplications")}</h3>
            <div className="accepted-list">
              {acceptedApplications.map((application) => (
                <article className="accepted-player" key={application.id}>
                  <CheckCircle2 size={20} />
                  <div>
                    <h4>{application.player_nickname}</h4>
                    <p>{application.team_name} · {application.role} · ELO {application.player_elo}</p>
                  </div>
                  <span>{statusLabel(application.status, t)}</span>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

export function TeamDetailPage({ applications, onRespondTeam, profile, team, user, t }) {
  if (!team) {
    return (
      <main className="view">
        <section className="profile-content">
          <span className="eyebrow">{t("team")}</span>
          <h1>{t("notFound")}</h1>
        </section>
      </main>
    );
  }

  return (
    <main className="view detail-page">
      <TeamDetail
        hasApplied={applications.some((application) => application.team_name === team.name && application.status !== "declined")}
        hasOwnTeam={Boolean(profile?.current_team)}
        isMyTeam={team.name === profile?.current_team}
        onRespondTeam={onRespondTeam}
        team={teamWithCurrentUser(team, user, profile)}
        t={t}
      />
    </main>
  );
}

export function InviteDetailPage({ invite, team, onDeclineInvite, onRespondInvite, t }) {
  if (!invite) {
    return (
      <main className="view">
        <section className="profile-content">
          <span className="eyebrow">{t("incomingInvites")}</span>
          <h1>{t("notFound")}</h1>
        </section>
      </main>
    );
  }

  return (
    <main className="view detail-page">
      <section className="profile-content invite-detail">
        <div className="detail-header">
          <div>
            <span className="eyebrow">{t("incomingInvites")}</span>
            <h1>{invite.team_name}</h1>
            <p>{invite.event}</p>
          </div>
          <div className="detail-actions">
            <button
              className="primary-action"
              disabled={invite.status === "accepted"}
              onClick={() => onRespondInvite?.(invite)}
              type="button"
            >
              <Send size={16} />
              {invite.status === "accepted" ? t("acceptedStatus") : t("respond")}
            </button>
            <button
              className="primary-action danger"
              disabled={invite.status === "declined"}
              onClick={() => onDeclineInvite?.(invite)}
              type="button"
            >
              <X size={16} />
              {t("declineInvite")}
            </button>
          </div>
        </div>
        <div className="stats-grid">
          <Stat label={t("role")} value={invite.role} />
          <Stat label={t("languages")} value={invite.languages.join(", ")} />
          <Stat label={t("prizePool")} value={invite.prize_pool} />
          <Stat label={t("status")} value={statusLabel(invite.status, t)} />
        </div>
        <p className="muted">{invite.message}</p>
      </section>

      {team && <TeamDetail team={team} t={t} />}
    </main>
  );
}



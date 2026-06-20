import { useEffect, useState } from "react";
import {
  AuthScreen,
  EventsView,
  InviteDetailPage,
  PlayersView,
  ProfileView,
  ShellHeader,
  TeamDetailPage,
  TeamsView,
  currentUserPlayer,
  playNotificationSound,
} from "./ui.jsx";
import { refreshSession, request } from "./api.js";

const ACCESS_TOKEN_KEY = "cs_team_finder_access_token";
const REFRESH_TOKEN_KEY = "cs_team_finder_refresh_token";
const LANGUAGE_KEY = "cs_team_finder_language";
const SAVED_DATA_KEY = "cs_team_finder_mock_data";
const SUPPORTED_LANGUAGES = ["ru", "en", "es", "zh", "pt"];

const translations = {
  ru: {
    any: "Любой",
    requestError: "Ошибка запроса",
    events: "Ивенты",
    teams: "Команды",
    players: "Игроки",
    profile: "Профиль",
    brandSubtitle: "Команды, игроки и open qualifiers",
    authSubtitle: "Open qualifiers без лишних посредников",
    authTitle: "Зайди как игрок",
    authCopy: "Вход и регистрация идут через Faceit-профиль. Ник и игровая статистика должны подтягиваться из Faceit, ручной ввод ника больше не используется.",
    authMode: "Режим авторизации",
    login: "Вход",
    register: "Регистрация",
    password: "Пароль",
    faceitProfile: "Ссылка на Faceit профиль",
    checking: "Проверяем...",
    signIn: "Войти",
    createProfile: "Создать профиль",
    continueWithFaceit: "Продолжить через Faceit",
    appSections: "Разделы платформы",
    logout: "Выйти",
    noNotifications: "Уведомлений нет",
    openEvents: "Открытые турниры",
    eventsTitle: "Куда можно залететь без организации и инвайта",
    vrsWarning: "VRS-очки зависят от статуса турнира, матчей и правил организатора. Перед регистрацией проверяй ranked/unranked.",
    applyTournament: "Заявиться на турнир",
    tournamentSelected: "Турнир выбран",
    tournamentSelectedMessage: "Команда теперь готовится к турниру",
    teamListings: "Объявления команд",
    teamsTitle: "Куда можно вступить",
    myTeamBadge: "Ваша команда",
    minAvgElo: "Мин. avg ELO",
    maxAvgElo: "Макс. avg ELO",
    teamNameSearch: "Поиск команды",
    matchModeFilter: "Режим",
    allModes: "Все",
    noTeamsFound: "Под такие фильтры открытых команд нет",
    respond: "Откликнуться",
    averageElo: "Средний ELO",
    minimum: "Минимум",
    matches: "Матчи",
    languages: "Языки",
    prizePool: "Призовые",
    neededRoles: "Нужны роли",
    requirements: "Требования",
    rosterStats: "Состав и статистика",
    candidates: "Кандидаты",
    playersTitle: "Игроки, которым можно кинуть инвайт",
    startSearchTitle: "Поиск команды",
    startLookingTeam: "Начать поиск команды",
    stopLookingTeam: "Отменить поиск команды",
    lookingForTeam: "Ты размещен в списке игроков для инвайтов.",
    alreadyHasTeamSearch: "У тебя уже есть команда, поэтому размещать себя в поиске нельзя.",
    alreadyHasTeamButton: "Уже есть команда",
    currentPlayerStats: "Статистика игрока",
    faceitStatsSource: "Источник статистики: Faceit",
    preferredRole: "Игровая роль",
    saveRole: "Сохранить роль",
    sendInvite: "Отправить инвайт",
    inviteSent: "Инвайт отправлен",
    noTeamInviteTitle: "Сначала нужна команда",
    noTeamInviteText: "Чтобы отправлять инвайты игрокам, создай свою команду и задай требования.",
    goCreateTeam: "Перейти к созданию команды",
    minEloFilter: "Мин. ELO",
    maxEloFilter: "Макс. ELO",
    minInviteFilter: "Мин. инвайт от",
    maxInviteFilter: "Мин. инвайт до",
    minHltvFilter: "Мин. HLTV",
    maxHltvFilter: "Макс. HLTV",
    minKillsFilter: "Мин. avg kills",
    maxKillsFilter: "Макс. avg kills",
    minAdrFilter: "Мин. ADR",
    maxAdrFilter: "Макс. ADR",
    minKastFilter: "Мин. KAST",
    maxKastFilter: "Макс. KAST",
    minKdFilter: "Мин. K/D",
    maxKdFilter: "Макс. K/D",
    playerLanguageFilter: "Язык игрока",
    inviteFilter: "Инвайт",
    allInvitesFilter: "Все игроки",
    invitedFilter: "Инвайт отправлен",
    notInvitedFilter: "Без инвайта",
    availablePlayers: "Без инвайта",
    invitedPlayers: "Инвайт отправлен",
    applicationFilter: "Отклик",
    allApplicationsFilter: "Все команды",
    appliedFilter: "Откликнулся",
    notAppliedFilter: "Без отклика",
    alreadyApplied: "Отклик отправлен",
    applicationStatusFilter: "Статус отклика",
    activeApplicationsFilter: "Активные",
    noPlayersFound: "Под такие фильтры игроков нет",
    playerNameSearch: "Поиск игрока",
    search: "Поиск",
    teamNameEnglish: "Название команды должно быть на английском: буквы A-Z, цифры и пробелы.",
    teamNameTaken: "Команда с таким названием уже есть.",
    minInvite: "Мин. инвайт",
    preference: "Предпочтение",
    myProfile: "Мой профиль",
    accountRole: "Роль аккаунта",
    player: "Игрок",
    team: "Команда",
    achievements: "Достижения",
    goals: "Цели",
    incomingInvites: "Инвайты в команду",
    inviteHint: "Все команды, которые позвали тебя на тест или турнир.",
    applications: "Отклики в мою команду",
    applicationHint: "Игроки, которые откликнулись на объявления твоей команды.",
    createTeam: "Создать команду",
    createTeamHint: "Задай требования, с которыми игроки смогут откликаться в команду.",
    viewDetails: "Подробная статистика",
    openInvite: "Открыть инвайт",
    playerStats: "Статистика игрока",
    close: "Закрыть",
    notFound: "Не найдено",
    teamName: "Название команды",
    eventName: "Турнир",
    minElo: "Минимальный ELO",
    neededRolesInput: "Нужные роли",
    languagesInput: "Языки",
    requirementsInput: "Требования",
    description: "Описание",
    saveTeam: "Сохранить команду",
    myTeam: "Моя команда",
    manageTeam: "Управление командой",
    editTeamHint: "Редактируй объявление команды и состав.",
    kickPlayer: "Кикнуть",
    disbandTeam: "Расформировать команду",
    approveApplication: "Одобрить",
    declineApplication: "Отклонить",
    declineInvite: "Отклонить инвайт",
    acceptedApplications: "Принятые игроки",
    teamIsFull: "В команде уже 5 игроков. Сначала кикни кого-то из состава.",
    status: "Статус",
    role: "Роль",
    newStatus: "Новый",
    sentStatus: "Отправлен",
    viewedStatus: "Просмотрен",
    acceptedStatus: "Принят",
    declinedStatus: "Отклонен",
    sessionExpired: "Сессия истекла. Войди заново.",
  },
  en: {
    any: "Any",
    requestError: "Request error",
    events: "Events",
    teams: "Teams",
    players: "Players",
    profile: "Profile",
    brandSubtitle: "Teams, players, and open qualifiers",
    authSubtitle: "Open qualifiers without middlemen",
    authTitle: "Sign in as a player",
    authCopy: "Auth is mocked for now: use the demo account `player@demo.ru` / `demo123` or register a new user.",
    authMode: "Authorization mode",
    login: "Login",
    register: "Register",
    password: "Password",
    faceitProfile: "Faceit profile URL",
    checking: "Checking...",
    signIn: "Sign in",
    createProfile: "Create profile",
    appSections: "Platform sections",
    logout: "Log out",
    noNotifications: "No notifications",
    openEvents: "Open tournaments",
    eventsTitle: "Where you can join without an organization or invite",
    vrsWarning: "VRS points depend on tournament status, matches, and organizer rules. Check ranked/unranked before registering.",
    applyTournament: "Apply to tournament",
    tournamentSelected: "Tournament selected",
    tournamentSelectedMessage: "Team is now preparing for",
    teamListings: "Team listings",
    teamsTitle: "Teams you can join",
    myTeamBadge: "Mine",
    minAvgElo: "Min avg ELO",
    maxAvgElo: "Max avg ELO",
    matchModeFilter: "Mode",
    allModes: "All",
    noTeamsFound: "No open teams match these filters",
    respond: "Respond",
    averageElo: "Average ELO",
    minimum: "Minimum",
    matches: "Matches",
    languages: "Languages",
    prizePool: "Prize pool",
    neededRoles: "Needed roles",
    requirements: "Requirements",
    rosterStats: "Roster and stats",
    candidates: "Candidates",
    playersTitle: "Players you can invite",
    sendInvite: "Send invite",
    inviteSent: "Invite sent",
    noTeamInviteTitle: "Create a team first",
    noTeamInviteText: "To invite players, create your team and set the requirements.",
    goCreateTeam: "Go to team creation",
    minEloFilter: "Min ELO",
    maxEloFilter: "Max ELO",
    minInviteFilter: "Min invite from",
    maxInviteFilter: "Min invite to",
    minHltvFilter: "Min HLTV",
    maxHltvFilter: "Max HLTV",
    minKillsFilter: "Min avg kills",
    maxKillsFilter: "Max avg kills",
    minAdrFilter: "Min ADR",
    maxAdrFilter: "Max ADR",
    minKastFilter: "Min KAST",
    maxKastFilter: "Max KAST",
    minKdFilter: "Min K/D",
    maxKdFilter: "Max K/D",
    playerLanguageFilter: "Player language",
    noPlayersFound: "No players match these filters",
    search: "Search",
    teamNameEnglish: "Team name must be in English: A-Z letters, numbers, and spaces.",
    teamNameTaken: "A team with this name already exists.",
    minInvite: "Min. invite",
    preference: "Preference",
    myProfile: "My profile",
    accountRole: "Account role",
    player: "Player",
    team: "Team",
    achievements: "Achievements",
    goals: "Goals",
    incomingInvites: "Team invites",
    inviteHint: "Every team that invited you to a tryout or tournament.",
    applications: "Applications to my team",
    applicationHint: "Players who responded to your team listings.",
    createTeam: "Create team",
    createTeamHint: "Set the requirements players need before applying.",
    viewDetails: "Detailed stats",
    openInvite: "Open invite",
    playerStats: "Player stats",
    close: "Close",
    notFound: "Not found",
    teamName: "Team name",
    eventName: "Tournament",
    minElo: "Minimum ELO",
    neededRolesInput: "Needed roles",
    languagesInput: "Languages",
    requirementsInput: "Requirements",
    description: "Description",
    saveTeam: "Save team",
    myTeam: "My team",
    manageTeam: "Team management",
    editTeamHint: "Edit the team listing and roster.",
    kickPlayer: "Kick",
    disbandTeam: "Disband team",
    approveApplication: "Approve",
    acceptedApplications: "Accepted players",
    teamIsFull: "The team already has 5 players. Kick someone first.",
    status: "Status",
    role: "Role",
    newStatus: "New",
    sentStatus: "Sent",
    viewedStatus: "Viewed",
    acceptedStatus: "Accepted",
    declinedStatus: "Declined",
    sessionExpired: "Session expired. Sign in again.",
  },
  es: {
    any: "Cualquiera",
    requestError: "Error de solicitud",
    events: "Eventos",
    teams: "Equipos",
    players: "Jugadores",
    profile: "Perfil",
    brandSubtitle: "Equipos, jugadores y clasificatorios abiertos",
    authSubtitle: "Clasificatorios abiertos sin intermediarios",
    authTitle: "Inicia sesión como jugador",
    authCopy: "La autorización es simulada por ahora: usa `player@demo.ru` / `demo123` o registra un usuario nuevo.",
    authMode: "Modo de autorización",
    login: "Entrar",
    register: "Registro",
    password: "Contraseña",
    faceitProfile: "URL del perfil de Faceit",
    checking: "Comprobando...",
    signIn: "Entrar",
    createProfile: "Crear perfil",
    appSections: "Secciones",
    logout: "Salir",
    noNotifications: "No hay notificaciones",
    openEvents: "Torneos abiertos",
    eventsTitle: "Dónde puedes entrar sin organización ni invitación",
    vrsWarning: "Los puntos VRS dependen del estado del torneo, los partidos y las reglas del organizador. Comprueba ranked/unranked antes de registrarte.",
    teamListings: "Anuncios de equipos",
    teamsTitle: "Equipos a los que puedes unirte",
    myTeamBadge: "Mi equipo",
    minAvgElo: "ELO avg mín.",
    maxAvgElo: "ELO avg máx.",
    matchModeFilter: "Modo",
    allModes: "Todos",
    noTeamsFound: "No hay equipos abiertos con esos filtros",
    respond: "Responder",
    averageElo: "ELO medio",
    minimum: "Mínimo",
    matches: "Partidos",
    languages: "Idiomas",
    prizePool: "Premio",
    neededRoles: "Roles necesarios",
    requirements: "Requisitos",
    rosterStats: "Plantilla y estadísticas",
    candidates: "Candidatos",
    playersTitle: "Jugadores a los que puedes invitar",
    sendInvite: "Enviar invitación",
    inviteSent: "Invitación enviada",
    noTeamInviteTitle: "Primero crea un equipo",
    noTeamInviteText: "Para invitar jugadores, crea tu equipo y define los requisitos.",
    goCreateTeam: "Ir a crear equipo",
    minInvite: "Invitación mín.",
    preference: "Preferencia",
    myProfile: "Mi perfil",
    accountRole: "Rol de cuenta",
    player: "Jugador",
    team: "Equipo",
    achievements: "Logros",
    goals: "Objetivos",
    incomingInvites: "Invitaciones a equipos",
    inviteHint: "Todos los equipos que te invitaron a una prueba o torneo.",
    applications: "Solicitudes a mi equipo",
    applicationHint: "Jugadores que respondieron a los anuncios de tu equipo.",
    createTeam: "Crear equipo",
    createTeamHint: "Define los requisitos para que los jugadores puedan aplicar.",
    viewDetails: "Estadísticas detalladas",
    openInvite: "Abrir invitación",
    playerStats: "Estadísticas del jugador",
    close: "Cerrar",
    notFound: "No encontrado",
    teamName: "Nombre del equipo",
    eventName: "Torneo",
    minElo: "ELO mínimo",
    neededRolesInput: "Roles necesarios",
    languagesInput: "Idiomas",
    requirementsInput: "Requisitos",
    description: "Descripción",
    saveTeam: "Guardar equipo",
    myTeam: "Mi equipo",
    manageTeam: "Gestión del equipo",
    editTeamHint: "Edita el anuncio del equipo y la plantilla.",
    kickPlayer: "Expulsar",
    disbandTeam: "Disolver equipo",
    approveApplication: "Aprobar",
    acceptedApplications: "Jugadores aceptados",
    teamIsFull: "El equipo ya tiene 5 jugadores. Expulsa a alguien primero.",
    status: "Estado",
    role: "Rol",
    newStatus: "Nueva",
    sentStatus: "Enviada",
    viewedStatus: "Vista",
    acceptedStatus: "Aceptada",
    declinedStatus: "Rechazada",
    sessionExpired: "La sesión expiró. Inicia sesión de nuevo.",
  },
  zh: {
    any: "任意",
    requestError: "请求错误",
    events: "赛事",
    teams: "队伍",
    players: "选手",
    profile: "个人资料",
    brandSubtitle: "队伍、选手和公开预选赛",
    authSubtitle: "没有中间人的公开预选赛",
    authTitle: "以选手身份登录",
    authCopy: "当前为模拟登录：可使用 `player@demo.ru` / `demo123`，也可以注册新用户。",
    authMode: "授权模式",
    login: "登录",
    register: "注册",
    password: "密码",
    faceitProfile: "Faceit 个人资料链接",
    checking: "检查中...",
    signIn: "登录",
    createProfile: "创建资料",
    appSections: "平台分区",
    logout: "退出",
    noNotifications: "暂无通知",
    openEvents: "公开赛事",
    eventsTitle: "无需组织或邀请也能参加的赛事",
    vrsWarning: "VRS 积分取决于赛事状态、比赛和主办方规则。报名前请检查 ranked/unranked。",
    teamListings: "队伍招募",
    teamsTitle: "可加入的队伍",
    myTeamBadge: "我的",
    minAvgElo: "最低平均 ELO",
    maxAvgElo: "最高平均 ELO",
    matchModeFilter: "模式",
    allModes: "全部",
    noTeamsFound: "没有符合筛选的开放队伍",
    respond: "回应",
    averageElo: "平均 ELO",
    minimum: "最低",
    matches: "比赛",
    languages: "语言",
    prizePool: "奖金池",
    neededRoles: "需要的位置",
    requirements: "要求",
    rosterStats: "阵容与数据",
    candidates: "候选人",
    playersTitle: "可以邀请的选手",
    sendInvite: "发送邀请",
    inviteSent: "邀请已发送",
    noTeamInviteTitle: "请先创建队伍",
    noTeamInviteText: "要邀请选手，请先创建队伍并设置要求。",
    goCreateTeam: "前往创建队伍",
    minInvite: "最低邀请",
    preference: "偏好",
    myProfile: "我的资料",
    accountRole: "账号角色",
    player: "选手",
    team: "队伍",
    achievements: "成就",
    goals: "目标",
    incomingInvites: "队伍邀请",
    inviteHint: "所有邀请你试训或参赛的队伍。",
    applications: "申请加入我的队伍",
    applicationHint: "回应你队伍招募的选手。",
    createTeam: "创建队伍",
    createTeamHint: "设置选手申请队伍所需的条件。",
    viewDetails: "详细数据",
    openInvite: "打开邀请",
    playerStats: "选手数据",
    close: "关闭",
    notFound: "未找到",
    teamName: "队伍名称",
    eventName: "赛事",
    minElo: "最低 ELO",
    neededRolesInput: "需要的位置",
    languagesInput: "语言",
    requirementsInput: "要求",
    description: "描述",
    saveTeam: "保存队伍",
    myTeam: "我的队伍",
    manageTeam: "队伍管理",
    editTeamHint: "编辑队伍公告和阵容。",
    kickPlayer: "移出",
    disbandTeam: "解散队伍",
    approveApplication: "批准",
    acceptedApplications: "已批准选手",
    teamIsFull: "队伍已有 5 名选手。请先移出一名选手。",
    status: "状态",
    role: "位置",
    newStatus: "新",
    sentStatus: "已发送",
    viewedStatus: "已查看",
    acceptedStatus: "已接受",
    declinedStatus: "已拒绝",
    sessionExpired: "会话已过期，请重新登录。",
  },
  pt: {
    any: "Qualquer",
    requestError: "Erro na requisição",
    events: "Eventos",
    teams: "Times",
    players: "Jogadores",
    profile: "Perfil",
    brandSubtitle: "Times, jogadores e open qualifiers",
    authSubtitle: "Open qualifiers sem intermediários",
    authTitle: "Entrar como jogador",
    authCopy: "A autorização é mockada por enquanto: use `player@demo.ru` / `demo123` ou registre um novo usuário.",
    authMode: "Modo de autorização",
    login: "Entrar",
    register: "Registrar",
    password: "Senha",
    faceitProfile: "URL do perfil Faceit",
    checking: "Verificando...",
    signIn: "Entrar",
    createProfile: "Criar perfil",
    appSections: "Seções da plataforma",
    logout: "Sair",
    noNotifications: "Sem notificações",
    openEvents: "Torneios abertos",
    eventsTitle: "Onde você pode entrar sem organização ou convite",
    vrsWarning: "Pontos VRS dependem do status do torneio, partidas e regras do organizador. Confira ranked/unranked antes de registrar.",
    teamListings: "Anúncios de times",
    teamsTitle: "Times que você pode entrar",
    myTeamBadge: "Meu",
    minAvgElo: "ELO avg mín.",
    maxAvgElo: "ELO avg máx.",
    matchModeFilter: "Modo",
    allModes: "Todos",
    noTeamsFound: "Nenhum time aberto com esses filtros",
    respond: "Responder",
    averageElo: "ELO médio",
    minimum: "Mínimo",
    matches: "Partidas",
    languages: "Idiomas",
    prizePool: "Premiação",
    neededRoles: "Funções necessárias",
    requirements: "Requisitos",
    rosterStats: "Elenco e estatísticas",
    candidates: "Candidatos",
    playersTitle: "Jogadores que você pode convidar",
    sendInvite: "Enviar convite",
    inviteSent: "Convite enviado",
    noTeamInviteTitle: "Crie um time primeiro",
    noTeamInviteText: "Para convidar jogadores, crie seu time e defina os requisitos.",
    goCreateTeam: "Ir para criação do time",
    minInvite: "Convite mín.",
    preference: "Preferência",
    myProfile: "Meu perfil",
    accountRole: "Função da conta",
    player: "Jogador",
    team: "Time",
    achievements: "Conquistas",
    goals: "Objetivos",
    incomingInvites: "Convites de times",
    inviteHint: "Todos os times que te chamaram para teste ou torneio.",
    applications: "Candidaturas ao meu time",
    applicationHint: "Jogadores que responderam aos anúncios do seu time.",
    createTeam: "Criar time",
    createTeamHint: "Defina os requisitos para jogadores entrarem no time.",
    viewDetails: "Estatísticas detalhadas",
    openInvite: "Abrir convite",
    playerStats: "Estatísticas do jogador",
    close: "Fechar",
    notFound: "Não encontrado",
    teamName: "Nome do time",
    eventName: "Torneio",
    minElo: "ELO mínimo",
    neededRolesInput: "Funções necessárias",
    languagesInput: "Idiomas",
    requirementsInput: "Requisitos",
    description: "Descrição",
    saveTeam: "Salvar time",
    myTeam: "Meu time",
    manageTeam: "Gestão do time",
    editTeamHint: "Edite o anúncio do time e o elenco.",
    kickPlayer: "Remover",
    disbandTeam: "Desfazer time",
    approveApplication: "Aprovar",
    acceptedApplications: "Jogadores aprovados",
    teamIsFull: "O time já tem 5 jogadores. Remova alguém primeiro.",
    status: "Status",
    role: "Função",
    newStatus: "Novo",
    sentStatus: "Enviado",
    viewedStatus: "Visto",
    acceptedStatus: "Aceito",
    declinedStatus: "Recusado",
    sessionExpired: "Sessão expirada. Entre novamente.",
  },
};

function detectLanguage() {
  const savedLanguage = localStorage.getItem(LANGUAGE_KEY);
  if (SUPPORTED_LANGUAGES.includes(savedLanguage)) {
    return savedLanguage;
  }

  const browserLanguage = navigator.language.toLowerCase();
  const exactMatch = SUPPORTED_LANGUAGES.find((language) => browserLanguage === language);
  const prefixMatch = SUPPORTED_LANGUAGES.find((language) => browserLanguage.startsWith(`${language}-`));
  return exactMatch ?? prefixMatch ?? "en";
}

const fallback = {
  events: [],
  teams: [],
  players: [],
  profile: null,
  notifications: [],
  invites: [],
  applications: [],
  sentInvites: [],
  deletedTeamIds: [],
};

function mergeById(baseItems, savedItems) {
  const safeBaseItems = Array.isArray(baseItems) ? baseItems : [];
  const safeSavedItems = Array.isArray(savedItems) ? savedItems : [];
  const savedById = new Map(safeSavedItems.map((item) => [item.id, item]));
  const merged = safeBaseItems.map((item) => ({ ...item, ...(savedById.get(item.id) ?? {}) }));
  const baseIds = new Set(safeBaseItems.map((item) => item.id));
  const customItems = safeSavedItems.filter((item) => !baseIds.has(item.id));
  return [...merged, ...customItems];
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function normalizePlayer(player = {}) {
  return {
    id: player.id ?? player.nickname ?? crypto.randomUUID(),
    nickname: player.nickname ?? "unknown",
    real_name: player.real_name ?? player.nickname ?? "Unknown Player",
    role: player.role ?? "Rifler",
    country: player.country ?? "EN",
    age: player.age ?? 0,
    elo: Number(player.elo ?? 2500),
    faceit_level: Number(player.faceit_level ?? 10),
    hltv_rating: Number(player.hltv_rating ?? 1),
    avg_kills: Number(player.avg_kills ?? 16),
    adr: Number(player.adr ?? 75),
    kast: Number(player.kast ?? 72),
    maps_played: Number(player.maps_played ?? 0),
    kd: Number(player.kd ?? 1),
    invite_min_elo: Number(player.invite_min_elo ?? player.elo ?? 2500),
    mode: player.mode ?? "any",
    preferred_event: player.preferred_event ?? "Open qualifier",
    achievements: asArray(player.achievements),
    hltv_url: player.hltv_url ?? "#",
    faceit_url: player.faceit_url ?? "#",
    photo: player.photo ?? String(player.nickname ?? "PL").slice(0, 2).toUpperCase(),
    languages: asArray(player.languages),
    is_current_user: Boolean(player.is_current_user),
  };
}

function normalizeTeam(team = {}) {
  const roster = asArray(team.roster).map(normalizePlayer);
  return {
    id: team.id ?? crypto.randomUUID(),
    name: team.name ?? "Unnamed Team",
    region: team.region ?? "Open",
    average_elo: Number(team.average_elo ?? averageRosterElo(roster, team.min_elo ?? 2500)),
    min_elo: Number(team.min_elo ?? 2500),
    mode: team.mode ?? "any",
    languages: asArray(team.languages),
    needed_roles: asArray(team.needed_roles),
    event: team.event ?? "Open qualifier",
    prize_pool: team.prize_pool ?? "$0",
    description: team.description ?? "",
    requirements: asArray(team.requirements),
    roster,
  };
}

function normalizeProfile(profile) {
  if (!profile) {
    return null;
  }

  return {
    ...profile,
    nickname: profile.nickname ?? "player",
    real_name: profile.real_name ?? profile.nickname ?? "Player",
    country: profile.country ?? "RU",
    current_team: profile.current_team ?? "",
    role: profile.role ?? "Rifler",
    elo: Number(profile.elo ?? 2500),
    faceit_level: Number(profile.faceit_level ?? 10),
    hltv_rating: Number(profile.hltv_rating ?? 1),
    avg_kills: Number(profile.avg_kills ?? 16),
    adr: Number(profile.adr ?? 75),
    kast: Number(profile.kast ?? 72),
    kd: Number(profile.kd ?? 1),
    invite_min_elo: Number(profile.invite_min_elo ?? profile.elo ?? 2500),
    mode: profile.mode ?? "any",
    preferred_event: profile.preferred_event ?? "Open qualifier",
    hltv_url: profile.hltv_url ?? "#",
    faceit_url: profile.faceit_url ?? "#",
    photo: profile.photo ?? String(profile.nickname ?? "PL").slice(0, 2).toUpperCase(),
    about: profile.about ?? "",
    achievements: asArray(profile.achievements),
    team_goals: asArray(profile.team_goals),
    is_looking_for_team: Boolean(profile.is_looking_for_team),
  };
}

function normalizeInvite(invite = {}) {
  return {
    ...invite,
    id: invite.id ?? crypto.randomUUID(),
    team_name: invite.team_name ?? "",
    event: invite.event ?? "",
    role: invite.role ?? "Rifler",
    message: invite.message ?? "",
    languages: asArray(invite.languages),
    prize_pool: invite.prize_pool ?? "$0",
    status: invite.status ?? "new",
  };
}

function normalizeEvent(event = {}) {
  return {
    ...event,
    id: event.id ?? crypto.randomUUID(),
    title: event.title ?? "Open qualifier",
    location: event.location ?? "Online",
    dates: event.dates ?? "",
    prize_pool: event.prize_pool ?? "$0",
    vrs_points: event.vrs_points ?? "",
    access: event.access ?? "",
    format: event.format ?? "",
    warning: event.warning ?? "",
    tags: asArray(event.tags),
  };
}

function readSavedData(baseData = fallback) {
  const raw = localStorage.getItem(SAVED_DATA_KEY);
  if (!raw) {
    return null;
  }

  try {
    const saved = JSON.parse(raw);
    const deletedTeamIds = saved.deletedTeamIds ?? [];
    const normalized = normalizeSavedData({
      events: mergeById(baseData.events, saved.events ?? []),
      teams: mergeById(
        baseData.teams.filter((team) => !deletedTeamIds.includes(team.id)),
        (saved.teams ?? []).filter((team) => !deletedTeamIds.includes(team.id)),
      ),
      players: mergeById(baseData.players, saved.players ?? []),
      profile: saved.profile ? { ...(baseData.profile ?? {}), ...saved.profile } : baseData.profile,
      notifications: mergeById(baseData.notifications, saved.notifications ?? []),
      invites: mergeById(baseData.invites, saved.invites ?? []),
      applications: mergeById(baseData.applications, saved.applications ?? []),
      sentInvites: mergeById(baseData.sentInvites ?? [], saved.sentInvites ?? []),
      deletedTeamIds,
    });
    writeSavedData(normalized);
    return normalized;
  } catch {
    localStorage.removeItem(SAVED_DATA_KEY);
    return null;
  }
}

function writeSavedData(nextData) {
  localStorage.setItem(SAVED_DATA_KEY, JSON.stringify(nextData));
}

function averageRosterElo(roster, fallbackElo) {
  const safeRoster = asArray(roster);
  if (safeRoster.length === 0) {
    return fallbackElo;
  }

  return Math.round(safeRoster.reduce((sum, player) => sum + Number(player.elo ?? 0), 0) / safeRoster.length);
}

function normalizeSavedData(data) {
  const safeData = {
    events: asArray(data.events).map(normalizeEvent),
    teams: asArray(data.teams).map(normalizeTeam),
    players: asArray(data.players).map(normalizePlayer),
    profile: normalizeProfile(data.profile),
    notifications: asArray(data.notifications),
    invites: asArray(data.invites).map(normalizeInvite),
    applications: asArray(data.applications),
    sentInvites: asArray(data.sentInvites),
    deletedTeamIds: asArray(data.deletedTeamIds),
  };
  const currentTeamName = safeData.profile?.current_team;
  const emptyDeletedTeamIds = safeData.teams
    .filter((team) => team.roster.length === 0 && team.name !== currentTeamName)
    .map((team) => team.id);
  const deletedTeamIds = Array.from(new Set([...safeData.deletedTeamIds, ...emptyDeletedTeamIds]));
  const teamsWithoutDisbanded = safeData.teams.filter((team) => !deletedTeamIds.includes(team.id));
  const dataWithoutDisbanded = {
    ...safeData,
    deletedTeamIds,
    teams: teamsWithoutDisbanded,
  };

  if (!dataWithoutDisbanded.profile?.current_team) {
    return dataWithoutDisbanded;
  }

  const myTeam = dataWithoutDisbanded.teams.find((team) => team.name === dataWithoutDisbanded.profile.current_team);
  if (!myTeam) {
    return {
      ...dataWithoutDisbanded,
      profile: dataWithoutDisbanded.profile ? { ...dataWithoutDisbanded.profile, current_team: "" } : dataWithoutDisbanded.profile,
    };
  }

  let normalizedRoster = [...myTeam.roster];
  const normalizedApplications = dataWithoutDisbanded.applications.map((application) => {
    if (application.status !== "accepted") {
      return application;
    }

    const player = dataWithoutDisbanded.players.find((item) => item.nickname === application.player_nickname);
    if (player && normalizedRoster.length < 5 && !normalizedRoster.some((item) => item.id === player.id)) {
      normalizedRoster = [...normalizedRoster, player];
    }

    return {
      ...application,
      team_name: myTeam.name,
      event: myTeam.event,
    };
  });

  return {
    ...dataWithoutDisbanded,
    applications: normalizedApplications,
    teams: dataWithoutDisbanded.teams.map((team) =>
      team.id === myTeam.id
        ? {
            ...team,
            roster: normalizedRoster,
            average_elo: averageRosterElo(normalizedRoster, team.min_elo),
          }
        : team,
    ),
  };
}

export default function App() {
  const [language, setLanguage] = useState(detectLanguage);
  const [activeTab, setActiveTab] = useState("events");
  const [accessToken, setAccessToken] = useState(() => localStorage.getItem(ACCESS_TOKEN_KEY));
  const [refreshToken, setRefreshToken] = useState(() => localStorage.getItem(REFRESH_TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [data, setData] = useState(fallback);
  const [error, setError] = useState("");
  const [activeTarget, setActiveTarget] = useState(null);
  const [createTeamEvent, setCreateTeamEvent] = useState(null);
  const [createTeamRequest, setCreateTeamRequest] = useState(false);
  const [lastUnreadCount, setLastUnreadCount] = useState(0);
  const t = (key) => translations[language][key] ?? translations.ru[key] ?? key;

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (!user) {
      setLastUnreadCount(0);
      return;
    }

    const unreadCount = data.notifications.filter((notification) => !notification.is_read).length;
    if (lastUnreadCount > 0 && unreadCount > lastUnreadCount) {
      playNotificationSound();
    }
    setLastUnreadCount(unreadCount);
  }, [data.notifications, user]);

  function persistAuth(nextUser, nextAccessToken, nextRefreshToken) {
    localStorage.setItem(ACCESS_TOKEN_KEY, nextAccessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, nextRefreshToken);
    setUser(nextUser);
    setAccessToken(nextAccessToken);
    setRefreshToken(nextRefreshToken);
  }

  function clearAuth() {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
    setData(fallback);
    setActiveTarget(null);
  }

  function updateData(updater) {
    setData((current) => {
      const nextData = normalizeSavedData(typeof updater === "function" ? updater(current) : updater);
      writeSavedData(nextData);
      return nextData;
    });
  }

  async function handleLogout() {
    if (accessToken) {
      await request("/api/auth/logout", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({ refresh_token: refreshToken }),
      }).catch(() => null);
    }
    clearAuth();
  }

  async function handleReadNotification(notificationId) {
    const updated = await request(`/api/notifications/${notificationId}/read`, {
      method: "POST",
      token: accessToken,
    }).catch(() => null);

    if (!updated) {
      return;
    }

    updateData((current) => ({
      ...current,
      notifications: current.notifications.map((notification) =>
        notification.id === updated.id ? updated : notification,
      ),
    }));
  }

  async function handleOpenNotification(notification) {
    await handleReadNotification(notification.id);
    const target = { type: notification.target_type, id: notification.target_id };
    setActiveTarget(target);
    setActiveTab("profile");
  }

  function handleCreateTeamRequest() {
    setCreateTeamRequest(true);
    setActiveTab("profile");
  }

  function handleApplyEvent(event) {
    const myTeam = data.teams.find((team) => team.name === data.profile?.current_team);

    if (!myTeam) {
      setCreateTeamEvent(event);
      setActiveTab("profile");
      return;
    }

    updateData((current) => ({
      ...current,
      notifications: [
        {
          id: Math.max(0, ...current.notifications.map((notification) => notification.id)) + 1,
          title: t("tournamentSelected"),
          message: `${t("tournamentSelectedMessage")} ${event.title}.`,
          team_name: myTeam.name,
          event: event.title,
          target_type: "invite",
          target_id: 1,
          is_read: false,
        },
        ...current.notifications,
      ],
      teams: current.teams.map((team) =>
        team.id === myTeam.id
          ? {
              ...team,
              event: event.title,
              prize_pool: event.prize_pool,
            }
          : team,
      ),
    }));
  }

  function handleSendInvite(player, team) {
    updateData((current) => {
      const alreadySent = current.sentInvites.some(
        (invite) => invite.player_id === player.id && invite.status === "sent",
      );

      if (alreadySent) {
        return current;
      }

      return {
        ...current,
        sentInvites: [
          ...current.sentInvites,
          {
            id: Math.max(0, ...current.sentInvites.map((invite) => invite.id)) + 1,
            player_id: player.id,
            player_nickname: player.nickname,
            team_id: team.id,
            team_name: team.name,
            event: team.event,
            role: player.role,
            status: "sent",
          },
        ],
      };
    });
  }

  function handleRespondTeam(team) {
    if (data.profile?.current_team) {
      setError(t("alreadyHasTeamSearch"));
      return;
    }

    const player = currentUserPlayer(user, data.profile);

    updateData((current) => {
      const alreadyApplied = current.applications.some(
        (application) => application.team_name === team.name && application.player_nickname === player.nickname && application.status !== "declined",
      );

      if (alreadyApplied) {
        return current;
      }

      return {
        ...current,
        applications: [
          {
            id: Math.max(0, ...current.applications.map((application) => application.id)) + 1,
            team_name: team.name,
            event: team.event,
            player_nickname: player.nickname,
            player_elo: player.elo,
            role: player.role,
            message: `Игрок откликнулся на роль ${player.role}, готов обсудить тест перед ${team.event}.`,
            status: "new",
          },
          ...current.applications,
        ],
        notifications: [
          {
            id: Math.max(0, ...current.notifications.map((notification) => notification.id)) + 1,
            title: `${player.nickname} откликнулся в ${team.name}`,
            message: `Новый отклик на ${team.event}.`,
            team_name: team.name,
            event: team.event,
            target_type: "team_application",
            target_id: Math.max(0, ...current.applications.map((application) => application.id)) + 1,
            is_read: false,
          },
          ...current.notifications,
        ],
      };
    });
  }

  async function handleCreateTeam(payload) {
    const createdTeam = await request("/api/teams", {
      method: "POST",
      token: accessToken,
      body: JSON.stringify(payload),
    });
    updateData((current) => ({
      ...current,
      deletedTeamIds: current.deletedTeamIds.filter((teamId) => teamId !== createdTeam.id),
      profile: current.profile
        ? { ...current.profile, current_team: createdTeam.name, is_looking_for_team: false }
        : current.profile,
      players: current.players.filter((player) => player.nickname !== user.nickname),
      teams: [...current.teams, createdTeam],
    }));
    setActiveTab("teams");
  }

  function handleSaveTeam(teamId, patch) {
    updateData((current) => ({
      ...current,
      profile:
        current.profile && current.teams.some((team) => team.id === teamId && team.name === current.profile.current_team)
          ? { ...current.profile, current_team: patch.name }
          : current.profile,
      teams: current.teams.map((team) =>
        team.id === teamId
          ? {
              ...team,
              ...patch,
            }
          : team,
      ),
    }));
  }

  function handleKickPlayer(teamId, playerId) {
    const kickedPlayer = data.teams
      .find((team) => team.id === teamId)
      ?.roster.find((player) => player.id === playerId);

    updateData((current) => ({
      ...current,
      applications: kickedPlayer
        ? current.applications.map((application) =>
            application.player_nickname === kickedPlayer.nickname && application.status === "accepted"
              ? { ...application, status: "declined" }
              : application,
          )
        : current.applications,
      teams: current.teams.map((team) =>
        team.id === teamId
          ? {
              ...team,
              roster: team.roster.filter((player) => player.id !== playerId),
            }
          : team,
      ),
    }));
  }

  function handleDeclineInvite(invite) {
    updateData((current) => ({
      ...current,
      invites: current.invites.map((item) =>
        item.id === invite.id ? { ...item, status: "declined" } : item,
      ),
    }));
  }

  function handleRespondInvite(invite) {
    const team = data.teams.find((item) => item.name === invite.team_name && item.event === invite.event);
    const player = currentUserPlayer(user, data.profile);

    if (!team) {
      return;
    }

    if (team.roster.length >= 5 && !team.roster.some((item) => item.nickname === player.nickname)) {
      setError(t("teamIsFull"));
      return;
    }

    setError("");
    updateData((current) => ({
      ...current,
      profile: current.profile
        ? { ...current.profile, current_team: invite.team_name, is_looking_for_team: false }
        : current.profile,
      invites: current.invites.map((item) =>
        item.id === invite.id ? { ...item, status: "accepted" } : item,
      ),
      players: current.players.filter((item) => item.nickname !== player.nickname),
      teams: current.teams.map((item) =>
        item.name === invite.team_name && item.event === invite.event
          ? {
              ...item,
              roster: item.roster.some((rosterPlayer) => rosterPlayer.nickname === player.nickname)
                ? item.roster
                : [player, ...item.roster],
              average_elo: averageRosterElo(
                item.roster.some((rosterPlayer) => rosterPlayer.nickname === player.nickname)
                  ? item.roster
                  : [player, ...item.roster],
                item.min_elo,
              ),
            }
          : item,
      ),
    }));
  }

  function handleDeclineApplication(application) {
    updateData((current) => ({
      ...current,
      applications: current.applications.map((item) =>
        item.id === application.id ? { ...item, status: "declined" } : item,
      ),
    }));
  }

  function handleDisbandTeam(teamId) {
    updateData((current) => ({
      ...current,
      profile:
        current.profile && current.teams.some((team) => team.id === teamId && team.name === current.profile.current_team)
          ? { ...current.profile, current_team: "" }
          : current.profile,
      applications: current.applications.map((application) =>
        current.teams.some((team) => team.id === teamId && team.name === application.team_name)
          ? { ...application, status: "viewed" }
          : application,
      ),
      sentInvites: current.sentInvites.filter((invite) => invite.team_id !== teamId),
      deletedTeamIds: Array.from(new Set([...(current.deletedTeamIds ?? []), teamId])),
      teams: current.teams.filter((team) => team.id !== teamId),
    }));
  }

  function handleApproveApplication(application) {
    const player = data.players.find((item) => item.nickname === application.player_nickname);
    const team = data.teams.find((item) => item.name === data.profile?.current_team);

    if (!player || !team) {
      return;
    }

    if (team.roster.length >= 5 && !team.roster.some((item) => item.id === player.id)) {
      setError(t("teamIsFull"));
      return;
    }

    setError("");
    updateData((current) => ({
      ...current,
      applications: current.applications.map((item) =>
        item.id === application.id
          ? {
              ...item,
              team_name: team.name,
              event: team.event,
              status: "accepted",
            }
          : item,
      ),
      teams: current.teams.map((item) =>
        item.id === team.id
          ? {
              ...item,
              roster: item.roster.some((rosterPlayer) => rosterPlayer.id === player.id)
                ? item.roster
                : [...item.roster, player],
              average_elo: averageRosterElo(
                item.roster.some((rosterPlayer) => rosterPlayer.id === player.id)
                  ? item.roster
                  : [...item.roster, player],
                item.min_elo,
              ),
            }
          : item,
      ),
    }));
  }

  function handleViewApplication(application) {
    if (application.status !== "new") {
      return;
    }

    updateData((current) => ({
      ...current,
      applications: current.applications.map((item) =>
        item.id === application.id ? { ...item, status: "viewed" } : item,
      ),
    }));
  }

  function handleUpdateProfile(patch) {
    updateData((current) => ({
      ...current,
      profile: current.profile ? { ...current.profile, ...patch } : current.profile,
      players:
        current.profile?.is_looking_for_team
          ? current.players.map((player) =>
              player.nickname === user.nickname
                ? { ...player, ...currentUserPlayer(user, { ...current.profile, ...patch }) }
                : player,
            )
          : current.players,
    }));
  }

  function handleStartLookingForTeam() {
    const hasTeam = data.teams.some((team) => team.name === data.profile?.current_team);
    if (hasTeam) {
      setError(t("alreadyHasTeamSearch"));
      return;
    }

    const player = currentUserPlayer(user, data.profile);
    updateData((current) => ({
      ...current,
      profile: current.profile ? { ...current.profile, is_looking_for_team: true } : current.profile,
      players: current.players.some((item) => item.nickname === player.nickname)
        ? current.players.map((item) => (item.nickname === player.nickname ? { ...item, ...player } : item))
        : [player, ...current.players],
      notifications: [
        {
          id: Math.max(0, ...current.notifications.map((notification) => notification.id)) + 1,
          title: t("startSearchTitle"),
          message: t("lookingForTeam"),
          team_name: "",
          event: player.preferred_event,
          target_type: "invite",
          target_id: 1,
          is_read: false,
        },
        ...current.notifications,
      ],
    }));
    setError("");
  }

  function handleStopLookingForTeam() {
    updateData((current) => ({
      ...current,
      profile: current.profile ? { ...current.profile, is_looking_for_team: false } : current.profile,
      players: current.players.filter((player) => player.nickname !== user.nickname),
    }));
    setError("");
  }

  useEffect(() => {
    if (!accessToken && !refreshToken) {
      return;
    }

    let isMounted = true;

    async function loadData() {
      try {
        let activeAccessToken = accessToken;

        if (!activeAccessToken && refreshToken) {
          const auth = await refreshSession(refreshToken);
          persistAuth(auth.user, auth.access_token, auth.refresh_token);
          activeAccessToken = auth.access_token;
        }

        const [me, events, teams, players, profile, notifications, invites, applications] = await Promise.all([
          request("/api/auth/me", { token: activeAccessToken }),
          request("/api/events", { token: activeAccessToken }),
          request("/api/teams", { token: activeAccessToken }),
          request("/api/players", { token: activeAccessToken }),
          request("/api/profile", { token: activeAccessToken }),
          request("/api/notifications", { token: activeAccessToken }),
          request("/api/invites", { token: activeAccessToken }),
          request("/api/applications", { token: activeAccessToken }),
        ]);

        if (isMounted) {
          const loadedData = { events, teams, players, profile, notifications, invites, applications, sentInvites: [] };
          setUser(me);
          setData(readSavedData(loadedData) ?? loadedData);
          setError("");
        }
      } catch (err) {
        if (err.status === 401 && refreshToken) {
          try {
            const auth = await refreshSession(refreshToken);
            const [events, teams, players, profile, notifications, invites, applications] = await Promise.all([
              request("/api/events", { token: auth.access_token }),
              request("/api/teams", { token: auth.access_token }),
              request("/api/players", { token: auth.access_token }),
              request("/api/profile", { token: auth.access_token }),
              request("/api/notifications", { token: auth.access_token }),
              request("/api/invites", { token: auth.access_token }),
              request("/api/applications", { token: auth.access_token }),
            ]);

            if (isMounted) {
              const loadedData = { events, teams, players, profile, notifications, invites, applications, sentInvites: [] };
              persistAuth(auth.user, auth.access_token, auth.refresh_token);
              setData(readSavedData(loadedData) ?? loadedData);
              setError("");
            }
            return;
          } catch {
            // Fall through to clearing auth.
          }
        }

        if (isMounted) {
          clearAuth();
          setError(t("sessionExpired"));
        }
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [accessToken, refreshToken]);

  if ((!accessToken && !refreshToken) || !user) {
    return (
      <>
        {error && <div className="floating-error">{error}</div>}
        <AuthScreen language={language} onAuth={persistAuth} setLanguage={setLanguage} t={t} />
      </>
    );
  }

  const route = new URLSearchParams(window.location.search);
  const teamDetailId = Number(route.get("team"));
  const inviteDetailId = Number(route.get("invite"));

  if (teamDetailId) {
    const team = data.teams.find((item) => item.id === teamDetailId);
    return (
      <div className="app-shell detail-window-shell">
        {error && <div className="api-error">{error}</div>}
        <TeamDetailPage
          applications={data.applications}
          onRespondTeam={handleRespondTeam}
          profile={data.profile}
          team={team}
          t={t}
          user={user}
        />
      </div>
    );
  }

  if (inviteDetailId) {
    const invite = data.invites.find((item) => item.id === inviteDetailId);
    const team = invite
      ? data.teams.find((item) => item.name === invite.team_name && item.event === invite.event)
      : null;
    return (
      <div className="app-shell detail-window-shell">
        {error && <div className="api-error">{error}</div>}
        <InviteDetailPage
          invite={invite}
          onDeclineInvite={handleDeclineInvite}
          onRespondInvite={handleRespondInvite}
          team={team}
          t={t}
        />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <ShellHeader
        activeTab={activeTab}
        language={language}
        notifications={data.notifications}
        onLogout={handleLogout}
        onReadNotification={handleReadNotification}
        onOpenNotification={handleOpenNotification}
        setLanguage={setLanguage}
        setActiveTab={setActiveTab}
        t={t}
        user={user}
      />
      {error && <div className="api-error">{error}</div>}
      {activeTab === "events" && <EventsView events={data.events} onApplyEvent={handleApplyEvent} t={t} />}
      {activeTab === "teams" && (
        <TeamsView
          applications={data.applications}
          onRespondTeam={handleRespondTeam}
          profile={data.profile}
          teams={data.teams}
          t={t}
          user={user}
        />
      )}
      {activeTab === "players" && (
        <PlayersView
          onCreateTeamRequest={handleCreateTeamRequest}
          onSendInvite={handleSendInvite}
          players={data.players}
          profile={data.profile}
          sentInvites={data.sentInvites}
          t={t}
          teams={data.teams}
        />
      )}
      {activeTab === "profile" && (
        <ProfileView
          activeTarget={activeTarget}
          applications={data.applications}
          createTeamEvent={createTeamEvent}
          createTeamRequest={createTeamRequest}
          invites={data.invites}
          onApproveApplication={handleApproveApplication}
          onCreateTeam={handleCreateTeam}
          onDeclineApplication={handleDeclineApplication}
          onDeclineInvite={handleDeclineInvite}
          onDisbandTeam={handleDisbandTeam}
          onCreateTeamEventConsumed={() => setCreateTeamEvent(null)}
          onCreateTeamRequestConsumed={() => setCreateTeamRequest(false)}
          onKickPlayer={handleKickPlayer}
          onRespondInvite={handleRespondInvite}
          onSaveTeam={handleSaveTeam}
          onStartLookingForTeam={handleStartLookingForTeam}
          onStopLookingForTeam={handleStopLookingForTeam}
          onUpdateProfile={handleUpdateProfile}
          onViewApplication={handleViewApplication}
          players={data.players}
          profile={data.profile}
          t={t}
          teams={data.teams}
          user={user}
        />
      )}
    </div>
  );
}


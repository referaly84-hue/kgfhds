import type { Express, Request, Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

export interface MatchTvExpertProfile {
  id: string;
  name: string;
  shortName: string;
  isHost?: boolean;
  poolKind?: "core" | "veteran_random" | "referee";
  roleTitle: string;
  badge: string;
  specialty: string;
  speechStyle: string;
  bio: string;
  avatarUrl: string;
  accent: string;
  initials: string;
  forecastStyle: string;
}

export interface MatchTvShowLine {
  id: string;
  index: number;
  actIndex: number;
  actTitle: string;
  speakerId: string;
  speakerName: string;
  speakerRole: string;
  speakerBadge: string;
  accent: string;
  text: string;
  topicTag: string;
  focusComp?: string;
  focusTeamId?: string;
  focusTeamName?: string;
  focusPlayerId?: string;
  focusPlayerName?: string;
  focusFixtureId?: string;
  predictionId?: string;
  durationSec: number;
  startSec: number;
  endSec: number;
}

export interface MatchTvShowAct {
  actIndex: number;
  title: string;
  subtitle: string;
  startSec: number;
  endSec: number;
  replicaCount: number;
}

export interface MatchTvExpertPrediction {
  id: string;
  episodeId: string;
  dateStr: string;
  expertId: string;
  expertName: string;
  expertAccent: string;
  fixtureId: string;
  comp: string;
  compLabel: string;
  homeId: string;
  awayId: string;
  homeName: string;
  awayName: string;
  matchDate: string;
  matchTime: string;
  predHomeGoals: number;
  predAwayGoals: number;
  predictedScore: string;
  predictedOutcome: "1" | "X" | "2";
  scenarioTitle: string;
  scenarioText: string;
  status: "pending" | "exact" | "outcome" | "missed" | "void";
  resultScore?: string;
  pointsEarned: number;
  settledAt?: number;
}

export interface MatchTvThemeSpec {
  id: string;
  dedicationTitle: string;
  dedicationSubtitle: string;
  tagline: string;
  bgStart: string;
  bgMid: string;
  bgEnd: string;
  accentPrimary: string;
  accentSecondary: string;
  badgeBg: string;
}

export interface MatchTvPlayedRoundMeta {
  roundKey: string;
  comp: string;
  compLabel: string;
  roundLabel: string;
  displayTitle: string;
  playedCount: number;
  totalInRound: number;
  isComplete: boolean;
  latestDate: string;
  matchPairs: Array<{
    fixtureId: string;
    homeId?: string;
    awayId?: string;
    homeName: string;
    awayName: string;
    compLabel: string;
    round: string;
    derby?: boolean;
  }>;
}

export interface MatchTvScheduleConfig {
  secondSlotMode: "auto_on_round_or_time" | "fixed_time" | "disabled";
  secondSlotTime: string; // HH:MM MSK
  posterLeadMinutes: number;
}

export interface MatchTvEpisode {
  id: string;
  episodeNumber: number;
  dateStr: string;
  dateLabelRu: string;
  season: string;
  slotType?: "midnight" | "daytime";
  showBrand?: string;
  posterTimeLabel?: string;
  plannedAirAt?: number;
  artworkUrl?: string;
  title: string;
  subtitle: string;
  theme: MatchTvThemeSpec;
  posterHeadline: string;
  posterPreviewText: string;
  posterAgenda: string[];
  posterPublishedAt: number;
  scheduledStartLabel: string;
  createdAt: number;
  airStartedAt: number;
  durationSec: number;
  replicaCount: number;
  avgSecPerReplica: number;
  generatedBy: "ai" | "hybrid" | "engine";
  focusedRound?: MatchTvPlayedRoundMeta;
  upcomingRoundTitle?: string;
  hostId: string;
  panelIds: string[];
  cast: MatchTvExpertProfile[];
  acts: MatchTvShowAct[];
  lines: MatchTvShowLine[];
  predictions: MatchTvExpertPrediction[];
  settledPrevSummary: Array<{
    expertName: string;
    matchTitle: string;
    predictedScore: string;
    resultScore: string;
    status: "exact" | "outcome" | "missed" | "void";
    pointsEarned: number;
  }>;
  highlights: string[];
  todayMatchesPreview: Array<{
    id: string;
    compLabel: string;
    pair: string;
    time: string;
    round: string;
  }>;
  playedMomentsPreview: Array<{
    fixtureId: string;
    compLabel?: string;
    round?: string;
    pair: string;
    score: string;
    keyMoments: string[];
    turningPoint?: string;
    motm?: string;
  }>;
  snapshotMeta: {
    doneMatchesCount: number;
    todayMatchesCount: number;
    upcomingMatchesCount: number;
    transfersCount: number;
    rplLeader?: string;
    fnlLeader?: string;
    topScorer?: string;
    focusedRoundTitle?: string;
  };
}

export interface MatchTvShowContext {
  getDb: () => any;
  save: () => void;
  S: () => string;
  admin: any;
  fail: (res: Response, msg: string, code?: number) => void;
  uid: () => string;
  esc: (s: any) => string;
  tn: (id: string) => string;
  team: (id: string) => any;
  pubTeam: (t: any) => any;
  compName: (f: any) => string;
  roundLabel: (f: any) => string;
  seasonFx: () => any[];
  table: (comp: string) => any[];
  getMatch: (id: string) => any;
  player: (id: string) => any;
  rosterOf: (tid: string) => any[];
  getCoachForTeam: (tid: string) => any;
  ensureNationalTeam: (teamType?: "main" | "u21") => any;
  enrichNationalBreak: (brk: any, teamType?: "main" | "u21") => any;
  nowMskParts: () => { dateStr: string; hour: number; minute: number };
  ruDateStr: (dateStr: string) => string;
  hasLlmKeys: () => boolean;
  llmJSON: (sys: string, user: string, opts?: any) => Promise<any>;
  runWithAiCtx: <T>(cap: number, fn: () => Promise<T>) => Promise<T>;
  renderSvgToPngBuffer?: (svg: string, width?: number) => Promise<Buffer>;
  resolveTeamLogoUri?: (teamIdOrName: string) => Promise<string | undefined>;
  getTeamColors?: (teamName: string) => { primary: string; secondary: string };
  deliverShowToTelegram?: (payload: {
    episode: MatchTvEpisode;
    posterBuffer?: Buffer;
    actIndex?: number;
    textHtml: string;
    captionHtml?: string;
    kind: string;
  }) => Promise<boolean>;
  isTelegramNightlyShowEnabled?: () => boolean;
}

export const MATCHTV_EXPERTS: MatchTvExpertProfile[] = [
  {
    id: "cherdantsev",
    name: "Георгий Черданцев",
    shortName: "Черданцев",
    poolKind: "core",
    roleTitle: "Участник студии · драматургия и нерв игры",
    badge: "Студия ТВ",
    accent: "#b91c1c",
    initials: "ГЧ",
    avatarUrl: "/assets/aistudio/Georgiy_Cherdantsev_9f2150de.jpg",
    specialty: "Главные вывески тура, эмоции, переломные минуты и живые споры",
    speechStyle:
      "Говорит живо, образно и с нервом, сразу ловит драму момента и задаёт острые вопросы коллегам; может эмоционально вспыхнуть из-за концовки или спорного гола, но мгновенно подхватывает чужую мысль и перекидывает мостик к следующему матчу.",
    bio: "Открывает дискуссию, задаёт темп разговора в студии и сам активно вступает в споры о тактике, характере команд и исходах матчей.",
    forecastStyle: "Ждёт ярких сценариев, волевых побед и драматичных концовок (2:1, 3:2).",
  },
  {
    id: "shnyakin",
    name: "Дмитрий Шнякин",
    shortName: "Шнякин",
    poolKind: "core",
    roleTitle: "Участник студии · сюжеты, детали и статистика",
    badge: "Студия ТВ",
    accent: "#7c3aed",
    initials: "ДШ",
    avatarUrl: "/assets/aistudio/2e8ebf1efb61bb6b68f0347d1d691dfe65fe9d61c5cb7404726367_7dd85998.jpg",
    specialty: "Детали игроков, психология раздевалки, серии и точная фактура",
    speechStyle:
      "Быстрый, ироничный и наблюдательный: цепляется за язык тела футболистов, скрытые статистические серии, реакции тренеров на бровке и удачные/неудачные замены; органично продолжает тезис собеседника живым примером.",
    bio: "Собирает человеческие истории, тонкие игровые наблюдения и точные факты сезона, связывая цифры таблицы с происходящим на поле.",
    forecastStyle: "Ищет баланс между игровой формой лидеров и скрытой статистикой (2:1, 1:1, 2:2).",
  },
  {
    id: "pisarev",
    name: "Николай Писарев",
    shortName: "Писарев",
    poolKind: "core",
    roleTitle: "Тренерский взгляд · схемы, структура и замены",
    badge: "Тренерский взгляд",
    accent: "#0f766e",
    initials: "НП",
    avatarUrl: "/assets/aistudio/otmazatsya-prosche-pisarev-s_318758e4.jpg",
    specialty: "Построение линий, прессинг, перестроения и работа тренерских штабов",
    speechStyle:
      "Взвешенный, обстоятельный, с интонацией практикующего тренера: раскладывает эпизод через расстояния между линиями, выбор позиции опорников, ширину атаки и своевременность замен. Не кричит, а аргументирует по делу.",
    bio: "Даёт студии спокойный тренерский фундамент: объясняет, почему сломалась структура игры, кто проиграл центр поля и что изменил перерыв.",
    forecastStyle: "Опирается на организацию обороны и класс состава (1:0, 2:0, 1:1).",
  },
  {
    id: "shirokov",
    name: "Роман Широков",
    shortName: "Широков",
    poolKind: "core",
    roleTitle: "Экс-капитан сборной · жёсткая прямота и футбольный ум",
    badge: "Бывший капитан",
    accent: "#2563eb",
    initials: "РШ",
    avatarUrl: "/assets/aistudio/roman-shirokov-ne-skazal-by-_8b98b888.jpg",
    specialty: "Качество решений с мячом, самоотдача звёзд и разбор ошибок без скидок",
    speechStyle:
      "Прямолинейный, колючий, с лёгким сарказмом: не сглаживает углы, сразу называет безалаберность безалаберностью, придирается к плохому первому пасу и потере концентрации в штрафной, часто поддевая более мягких коллег.",
    bio: "Отвечает за честный, нелицеприятный разбор решений на поле — оценивает футбольный интеллект игроков и реальный уровень претензий фаворитов.",
    forecastStyle: "Скептичен к переоценённым фаворитам, ждёт прагматизма и осечек (1:1, 1:2, 2:0).",
  },
  {
    id: "lovchev",
    name: "Евгений Ловчев",
    shortName: "Ловчев",
    poolKind: "veteran_random",
    roleTitle: "Легенда футбола · характер, нерв и совесть на поле",
    badge: "Характер и школа",
    accent: "#d97706",
    initials: "ЕЛ",
    avatarUrl: "/assets/aistudio/22f97f_no_logo_no_text_d0e2cf67.jpg",
    specialty: "Бойцовские качества, единоборства, отношение к болельщикам и игра сердцем",
    speechStyle:
      "Эмоциональный, искренний, живой разговорник старой школы: говорит простым, сочным языком («ну ты посмотри, как он ногу убрал!»), судит по глазам игроков, страсти в стыках и ответственности перед трибунами.",
    bio: "Входит в эфир случайным выбором из пары ветеранов; привносит живой нерв, разговор о характере и бескомпромиссную оценку самоотдачи.",
    forecastStyle: "Верит в характер хозяев, домашние трибуны и боевые победы (2:1, 1:0, 1:1).",
  },
  {
    id: "bubnov",
    name: "Александр Бубнов",
    shortName: "Бубнов",
    poolKind: "veteran_random",
    roleTitle: "Экс-игрок сборной · ТТД, брак и жёсткая дисциплина",
    badge: "Разбор ТТД",
    accent: "#dc2626",
    initials: "АБ",
    avatarUrl: "/assets/aistudio/Alexander_Bubnov_in_Moscow_Feb2015__cropped__31082582.jpg",
    specialty: "Объём ТТД, процент брака, провалы опорной зоны и строгая оценка игроков",
    speechStyle:
      "Громогласный, категоричный, бескомпромиссный: оперирует процентом брака и ТТД, рубит с плеча провалы в обороне и может прямо в студии поставить жёсткую «двойку» за потерю концентрации, горячо споря с оппонентами.",
    bio: "Входит в эфир случайным выбором из пары ветеранов; проверяет каждую команду на брак в передачах, компактность и игровую дисциплину.",
    forecastStyle: "Ставит на дисциплину, минимум брака и строгий счёт (2:0, 1:0, 0:0).",
  },
  {
    id: "lapochkin",
    name: "Сергей Лапочкин",
    shortName: "Лапочкин",
    poolKind: "referee",
    roleTitle: "Судейский эксперт · бывший арбитр ФИФА",
    badge: "Судейство · ФИФА",
    accent: "#0284c7",
    initials: "СЛ",
    avatarUrl: "/assets/aistudio/ef5e1606644a9fdce96a8f656365c661660860af8b29c337858698_a856ad03.jpg",
    specialty: "Спорные пенальти, красные карточки, трактовки игры рукой и протокол VAR",
    speechStyle:
      "Спокойный, точный, с выдержкой бывшего арбитра ФИФА: не уходит в эмоции, а разбирает каждый спорный свисток, положение рук, интенсивность контакта и логику вмешательства VAR, спокойно отвечая на наскоки экспертов.",
    bio: "Подключается к программе для профессионального судейского разбора спорных моментов, карточек, пенальти и решений видеоассистентов.",
    forecastStyle: "Оценивает матчи через риск карточек, стандартов и градус единоборств.",
  },
];

const EXPERT_MAP = new Map(MATCHTV_EXPERTS.map((x) => [x.id, x]));

const MAX_STORED_EPISODES = 3;

const ACT_DEFS = [
  { actIndex: 0, title: "Открытие студии и итоги прошлых прогнозов", subtitle: "Главные акценты тура, разговор о повестке и проверка угаданных счётов" },
  { actIndex: 1, title: "Последовательный разбор матчей тура", subtitle: "Все встречи сыгранного тура по очереди — тактика, переломные минуты и споры" },
  { actIndex: 2, title: "Судейство и спорные эпизоды с Сергеем Лапочкиным", subtitle: "Разбор пенальти, карточек, работы арбитров и вмешательств VAR" },
  { actIndex: 3, title: "Таблицы, бомбардиры, рынок и сборная", subtitle: "Расклад в РПЛ и ФНЛ, гонка снайперов, трансферы и сборная России" },
  { actIndex: 4, title: "Превью следующего тура и прогнозы экспертов", subtitle: "Ожидания от ближайших игр, сценарии матчей и точные счёта" },
];

const ALLOWED_TV_COMPS = new Set(["rpl", "fnl", "cup", "supercup", "national", "national_u21", "2la_gold", "2la_silver", "media"]);

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seedStr: string) {
  let s = hashStr(seedStr) || 1234567;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function estimateReplicaSec(text: string): number {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean).length;
  const raw = Math.round(2.0 + words / 3.2);
  return Math.max(5, Math.min(28, raw));
}

function compLabelRu(comp: string): string {
  const map: Record<string, string> = {
    rpl: "РПЛ",
    fnl: "Первая лига (ФНЛ)",
    cup: "Кубок России",
    supercup: "Суперкубок России",
    national: "Сборная России",
    national_u21: "Сборная U21",
    "2la_gold": "Вторая лига А · Золото",
    "2la_silver": "Вторая лига А · Серебро",
    media: "Медиалига",
  };
  return map[comp] || comp.toUpperCase();
}

function compPriority(comp: string): number {
  if (comp === "rpl") return 1;
  if (comp === "cup") return 2;
  if (comp === "supercup") return 3;
  if (comp === "fnl") return 4;
  if (comp === "national" || comp === "national_u21") return 5;
  return 6;
}

function clampText(raw: string, maxLen: number): string {
  const s = String(raw || "").replace(/\s+/g, " ").trim();
  if (s.length <= maxLen) return s;
  return `${s.slice(0, Math.max(1, maxLen - 1)).trimEnd()}…`;
}

/** Гарантирует отсутствие спойлерных счётов (вроде 6:2, 2:1, 0:0) на афише программы */
function stripPosterSpoilers(raw: string): string {
  return String(raw || "")
    .replace(/\(\s*\d+\s*:\s*\d+(?:\s*,?\s*пен\.?\s*\d+\s*:\s*\d+)?\s*\)/gi, "")
    .replace(/(?<!\d)(?<!00:)\b\d{1,2}\s*:\s*\d{1,2}\b(?!\s*МСК)/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.;!?])/g, "$1")
    .trim();
}

export function createMatchTvController(ctx: MatchTvShowContext) {
  let activeTelegramTimers: ReturnType<typeof setTimeout>[] = [];
  let generationInflight: Promise<MatchTvEpisode> | null = null;

  function normalizeHHMM(raw: any, fallback = "18:00"): string {
    const m = String(raw || "").trim().match(/^(\d{1,2}):(\d{1,2})$/);
    if (!m) return fallback;
    const h = Math.max(0, Math.min(23, Number(m[1])));
    const min = Math.max(0, Math.min(59, Number(m[2])));
    return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
  }

  function addMinutesToHHMM(hhmm: string, deltaMin: number): string {
    const clean = normalizeHHMM(hhmm, "00:01");
    const h = Number(clean.slice(0, 2));
    const m = Number(clean.slice(3, 5));
    const total = ((h * 60 + m + deltaMin) % 1440 + 1440) % 1440;
    const nh = Math.floor(total / 60);
    const nm = total % 60;
    return `${String(nh).padStart(2, "0")}:${String(nm).padStart(2, "0")}`;
  }

  function mskTimeToEpoch(dateStr: string, hhmm: string): number {
    const clean = normalizeHHMM(hhmm, "00:05");
    return new Date(`${dateStr}T${clean}:00+03:00`).getTime();
  }

  interface EpisodeSlotMeta {
    slotType: "midnight" | "daytime";
    showBrand: string;
    posterHHMM: string;
    airHHMM: string;
    posterTimeLabel: string;
    scheduledStartLabel: string;
    isNight: boolean;
  }

  function buildSlotMeta(opts?: {
    slotType?: "midnight" | "daytime";
    posterHHMM?: string;
    leadMinutes?: number;
  }): EpisodeSlotMeta {
    const slotType = opts?.slotType === "daytime" ? "daytime" : "midnight";
    const lead = Math.max(1, Math.min(30, Number(opts?.leadMinutes || 4)));
    if (slotType === "daytime") {
      const posterHHMM = normalizeHHMM(opts?.posterHHMM, "18:00");
      const airHHMM = addMinutesToHHMM(posterHHMM, lead);
      const hourNum = Number(airHHMM.slice(0, 2));
      const showBrand = hourNum >= 17 ? "Вечерний разбор" : "Дневной разбор";
      return {
        slotType: "daytime",
        showBrand,
        posterHHMM,
        airHHMM,
        posterTimeLabel: `${posterHHMM} МСК`,
        scheduledStartLabel: `${airHHMM} МСК`,
        isNight: false,
      };
    }
    return {
      slotType: "midnight",
      showBrand: "Ночной разбор",
      posterHHMM: "00:01",
      airHHMM: "00:05",
      posterTimeLabel: "00:01 МСК",
      scheduledStartLabel: "00:05 МСК",
      isNight: true,
    };
  }

  const backdropDataUriCache = new Map<string, string>();
  const BASE_MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));

  function resolvePosterArtworkInfo(themeId?: string, slotType?: "midnight" | "daytime"): { publicUrl: string; fileName: string } {
    let fileName = "poster_night_derby_1796060063361.jpg";
    if (slotType === "daytime" || themeId === "fnl_cup_grit") {
      fileName = "poster_daytime_golden_1796060064270.jpg";
    } else if (themeId === "crown_race") {
      fileName = "poster_emerald_crown_1796060063410.jpg";
    } else if (themeId === "moments_var" || themeId === "scorers_spotlight") {
      fileName = "poster_studio_azure_1796060063270.jpg";
    }
    return {
      publicUrl: `/src/assets/images/${fileName}`,
      fileName,
    };
  }

  function loadPosterArtworkDataUri(themeId?: string, slotType?: "midnight" | "daytime"): string | undefined {
    const info = resolvePosterArtworkInfo(themeId, slotType);
    const cached = backdropDataUriCache.get(info.fileName);
    if (cached) return cached;
    const candidates = [
      path.join(BASE_MODULE_DIR, "src", "assets", "images", info.fileName),
      path.join(process.cwd(), "src", "assets", "images", info.fileName),
      path.join(BASE_MODULE_DIR, "dist", "src", "assets", "images", info.fileName),
      path.join(process.cwd(), "dist", "src", "assets", "images", info.fileName),
    ];
    for (const fp of candidates) {
      try {
        if (fs.existsSync(fp) && fs.statSync(fp).isFile()) {
          const buf = fs.readFileSync(fp);
          if (buf.length > 0) {
            const uri = `data:image/jpeg;base64,${buf.toString("base64")}`;
            backdropDataUriCache.set(info.fileName, uri);
            return uri;
          }
        }
      } catch {
        /* try next path */
      }
    }
    return undefined;
  }

  function ensureStore() {
    const db = ctx.getDb();
    if (!db.matchTvShows || typeof db.matchTvShows !== "object") {
      db.matchTvShows = {
        episodes: [],
        expertStats: {},
        lastPosterDate: "",
        lastShowAirDate: "",
        lastDaytimePosterDate: "",
        lastDaytimeShowAirDate: "",
        scheduleConfig: {
          secondSlotMode: "auto_on_round_or_time",
          secondSlotTime: "18:00",
          posterLeadMinutes: 4,
        },
      };
    }
    if (!Array.isArray(db.matchTvShows.episodes)) db.matchTvShows.episodes = [];
    if (db.matchTvShows.episodes.length > MAX_STORED_EPISODES) {
      db.matchTvShows.episodes = db.matchTvShows.episodes.slice(0, MAX_STORED_EPISODES);
    }
    if (!db.matchTvShows.expertStats || typeof db.matchTvShows.expertStats !== "object") {
      db.matchTvShows.expertStats = {};
    }
    const sc = db.matchTvShows.scheduleConfig || {};
    db.matchTvShows.scheduleConfig = {
      secondSlotMode: ["auto_on_round_or_time", "fixed_time", "disabled"].includes(sc.secondSlotMode)
        ? sc.secondSlotMode
        : "auto_on_round_or_time",
      secondSlotTime: normalizeHHMM(sc.secondSlotTime, "18:00"),
      posterLeadMinutes: Math.max(1, Math.min(30, Number(sc.posterLeadMinutes || 4))),
    };
    return db.matchTvShows as {
      episodes: MatchTvEpisode[];
      expertStats: Record<
        string,
        {
          expertId: string;
          expertName: string;
          accent: string;
          totalPredictions: number;
          exactHits: number;
          outcomeHits: number;
          missed: number;
          points: number;
          accuracyPct: number;
        }
      >;
      lastPosterDate?: string;
      lastShowAirDate?: string;
      lastDaytimePosterDate?: string;
      lastDaytimeShowAirDate?: string;
      scheduleConfig: MatchTvScheduleConfig;
    };
  }

  function rebuildExpertStats() {
    const store = ensureStore();
    const stats: Record<string, any> = {};
    for (const ex of MATCHTV_EXPERTS) {
      if (ex.poolKind === "referee") continue;
      stats[ex.id] = {
        expertId: ex.id,
        expertName: ex.name,
        accent: ex.accent,
        avatarUrl: ex.avatarUrl,
        totalPredictions: 0,
        exactHits: 0,
        outcomeHits: 0,
        missed: 0,
        points: 0,
        accuracyPct: 0,
      };
    }
    for (const ep of store.episodes) {
      for (const p of ep.predictions || []) {
        const prof = EXPERT_MAP.get(p.expertId);
        if (!prof || prof.poolKind === "referee") continue;
        if (!stats[p.expertId]) {
          stats[p.expertId] = {
            expertId: p.expertId,
            expertName: prof.name,
            accent: prof.accent,
            avatarUrl: prof.avatarUrl,
            totalPredictions: 0,
            exactHits: 0,
            outcomeHits: 0,
            missed: 0,
            points: 0,
            accuracyPct: 0,
          };
        }
        const st = stats[p.expertId];
        if (p.status === "pending" || p.status === "void") continue;
        st.totalPredictions++;
        if (p.status === "exact") {
          st.exactHits++;
          st.points += 3;
        } else if (p.status === "outcome") {
          st.outcomeHits++;
          st.points += 1;
        } else {
          st.missed++;
        }
        st.accuracyPct = st.totalPredictions > 0
          ? Math.round(((st.exactHits + st.outcomeHits) / st.totalPredictions) * 100)
          : 0;
      }
    }
    store.expertStats = stats;
  }

  function evaluatePredictionOutcome(
    pred: MatchTvExpertPrediction,
    fx: any
  ): { status: "exact" | "outcome" | "missed" | "void"; pointsEarned: number; resultScore: string } | null {
    if (!fx || (fx.status !== "done" && fx.status !== "cancelled")) return null;
    if (fx.status === "cancelled") {
      return { status: "void", pointsEarned: 0, resultScore: "Отменён" };
    }
    const hg = Number(fx.hg);
    const ag = Number(fx.ag);
    if (!Number.isFinite(hg) || !Number.isFinite(ag)) return null;
    const score = `${hg}:${ag}${fx.pen ? ` (пен. ${fx.pen.hg}:${fx.pen.ag})` : ""}`;
    const realOutcome: "1" | "X" | "2" = hg > ag ? "1" : ag > hg ? "2" : "X";

    if (hg === pred.predHomeGoals && ag === pred.predAwayGoals) {
      return { status: "exact", pointsEarned: 3, resultScore: score };
    }
    if (realOutcome === pred.predictedOutcome) {
      return { status: "outcome", pointsEarned: 1, resultScore: score };
    }
    return { status: "missed", pointsEarned: 0, resultScore: score };
  }

  function settlePendingPredictions(): MatchTvEpisode["settledPrevSummary"] {
    const store = ensureStore();
    const db = ctx.getDb();
    const allFx = Array.isArray(db.fixtures) ? db.fixtures : [];
    const fxMap = new Map<string, any>();
    for (const f of allFx) fxMap.set(f.id, f);

    for (const ntType of ["main", "u21"] as const) {
      const nt = ctx.ensureNationalTeam(ntType);
      for (const m of nt?.current?.matches || []) {
        const fid = `nt_${ntType}_${m.id}`;
        if (m.done || m.status === "done") {
          fxMap.set(fid, {
            id: fid,
            status: "done",
            hg: Number(m.home ? m.goalsFor : m.goalsAgainst),
            ag: Number(m.home ? m.goalsAgainst : m.goalsFor),
          });
        }
      }
    }

    const newlySettled: MatchTvEpisode["settledPrevSummary"] = [];
    let changed = false;

    for (const ep of store.episodes) {
      for (const p of ep.predictions || []) {
        if (p.status !== "pending") continue;
        const fx = fxMap.get(p.fixtureId);
        const res = evaluatePredictionOutcome(p, fx);
        if (!res) continue;
        p.status = res.status;
        p.pointsEarned = res.pointsEarned;
        p.resultScore = res.resultScore;
        p.settledAt = Date.now();
        changed = true;
        newlySettled.push({
          expertName: p.expertName,
          matchTitle: `${p.homeName} — ${p.awayName}`,
          predictedScore: p.predictedScore,
          resultScore: res.resultScore,
          status: res.status,
          pointsEarned: res.pointsEarned,
        });
      }
    }

    if (changed) {
      rebuildExpertStats();
      ctx.save();
    }
    return newlySettled;
  }

  function extractMatchMoments(f: any, m: any): {
    keyMoments: string[];
    scorers: string[];
    cards: string[];
    varEpisodes: string[];
    savesCount: number;
    turningPoint: string;
    motm: string;
    motmRating: number | null;
    coachNote: string;
    refereeName: string;
    varReferee: string;
    refereeRating: number | null;
    refereeSummary: string;
  } {
    const events: any[] = Array.isArray(m?.events) ? m.events : [];
    const keyMoments: string[] = [];
    const scorers: string[] = [];
    const cards: string[] = [];
    const varEpisodes: string[] = [];
    let savesCount = 0;
    let turningPoint = "";

    for (const ev of events) {
      const min = ev.min ?? ev.minute ?? "";
      const minTag = min !== "" ? `${min}'` : "";
      const type = String(ev.type || "").toLowerCase();
      const player = ev.playerName || ev.player || "";
      const teamName = ev.teamName || (ev.teamId ? ctx.tn(ev.teamId) : "");

      if (type === "goal" || type === "pen" || type === "penalty_goal" || type === "owngoal") {
        const isPen = type === "pen" || type === "penalty_goal";
        const label = `${minTag} ⚽ ${player || "Гол"}${ev.assistName ? ` (пас: ${ev.assistName})` : ""}${isPen ? " [пен.]" : ""}${teamName ? ` — ${teamName}` : ""}`;
        scorers.push(`${player || "Гол"} (${minTag})`);
        keyMoments.push(label);
        if (isPen) varEpisodes.push(`${minTag} Пенальти: ${player || "удар с точки"}${teamName ? ` (${teamName})` : ""}`);
        if (Number(min) >= 70 || !turningPoint) {
          turningPoint = label;
        }
      } else if (type === "red" || type === "red_card" || type === "second_yellow") {
        const cLabel = `${minTag} 🟥 Удаление: ${player || "игрок"}${teamName ? ` (${teamName})` : ""}`;
        cards.push(cLabel);
        varEpisodes.push(cLabel);
        keyMoments.push(cLabel);
        turningPoint = cLabel;
      } else if (type === "yellow" || type === "yellow_card") {
        if (cards.length < 4) {
          cards.push(`${minTag} 🟨 Предупреждение: ${player || "игрок"}${teamName ? ` (${teamName})` : ""}`);
        }
      } else if (type === "var" || type === "var_cancel" || type === "penalty_miss" || type === "missed_pen") {
        const vLabel = `${minTag} 📺 ${ev.text || ev.desc || (type.includes("miss") ? `Нереализованный пенальти (${player})` : "Ключевой эпизод VAR")}`;
        varEpisodes.push(vLabel);
        keyMoments.push(vLabel);
        if (!turningPoint) turningPoint = vLabel;
      } else if (type === "save" || type === "big_save") {
        savesCount++;
        if (keyMoments.length < 6) {
          keyMoments.push(`${minTag} 🧤 Сейв вратаря ${player || ""}${ev.text ? ` — ${String(ev.text).slice(0, 70)}` : ""}`);
        }
      } else if (type === "chance" || type === "woodwork" || type === "crossbar" || type === "post") {
        if (keyMoments.length < 6) {
          keyMoments.push(`${minTag} 🎯 Опасный момент${player ? ` (${player})` : ""}: ${String(ev.text || "удар в каркас / острый выход").slice(0, 80)}`);
        }
      }
    }

    if (!keyMoments.length) {
      const hg = Number(f.hg || 0);
      const ag = Number(f.ag || 0);
      if (hg + ag === 0) {
        keyMoments.push("Плотная позиционная борьба в середине поля и надёжная игра вратарей на выходах");
        turningPoint = "Финальная десятиминутка с серией стандартов без взятия ворот";
      } else {
        keyMoments.push(`Счёт ${hg}:${ag}: решающий отрезок во втором тайме и высокий темп на флангах`);
        turningPoint = `Ключевой перелом на отрезке 60'–80' при счёте ${hg}:${ag}`;
      }
    }

    const motm = m?.motm?.player?.name || m?.motm?.name || "";
    const motmRating = m?.motm?.player?.rating || m?.motm?.rating || null;
    const coachNote = m?.interviews?.postMatch?.home?.quote || m?.interviews?.postMatch?.away?.quote || "";
    const rawRefEval = m?.referee_eval || m?.state_at_end?.referee_eval || m?.refereeEval || null;
    const refereeName = String(f.refereeName || m?.refereeName || "").trim();
    const varReferee = String(f.varReferee || "").trim();
    const refereeRating = rawRefEval?.rating != null ? Number(rawRefEval.rating) : null;
    const refereeSummary = String(rawRefEval?.summary || "").trim().slice(0, 180);

    return {
      keyMoments: keyMoments.slice(0, 6),
      scorers: scorers.slice(0, 5),
      cards: cards.slice(0, 4),
      varEpisodes: varEpisodes.slice(0, 4),
      savesCount,
      turningPoint: turningPoint || keyMoments[0],
      motm,
      motmRating,
      coachNote: String(coachNote || "").slice(0, 140),
      refereeName,
      varReferee,
      refereeRating,
      refereeSummary,
    };
  }

  function prevDayStr(dateStr: string): string {
    try {
      const d = new Date(`${dateStr}T12:00:00Z`);
      d.setUTCDate(d.getUTCDate() - 1);
      return d.toISOString().slice(0, 10);
    } catch {
      return dateStr;
    }
  }

  function buildRoundKey(f: any): string {
    const comp = String(f.comp || "").toLowerCase();
    const cupPath = String(f.cupPath || f.cupStage || "");
    const roundPart = f.round != null ? String(f.round) : String(f.stage || f.label || f.realDate || f.date || "1");
    return `${comp}::${cupPath}::${roundPart}`;
  }

  function listPlayedRounds(): Array<MatchTvPlayedRoundMeta & { rawFixtures: any[] }> {
    const allFx = ctx.seasonFx();
    const totals = new Map<string, number>();
    const doneGroups = new Map<string, any[]>();

    for (const f of allFx) {
      const comp = String(f.comp || "").toLowerCase();
      if (!ALLOWED_TV_COMPS.has(comp)) continue;
      const rk = buildRoundKey(f);
      totals.set(rk, (totals.get(rk) || 0) + 1);
      if (f.status === "done") {
        const arr = doneGroups.get(rk) || [];
        arr.push(f);
        doneGroups.set(rk, arr);
      }
    }

    const out: Array<MatchTvPlayedRoundMeta & { rawFixtures: any[] }> = [];
    for (const [rk, rawList] of doneGroups.entries()) {
      const sorted = [...rawList].sort(
        (a, b) =>
          (b.derby ? 1 : 0) - (a.derby ? 1 : 0) ||
          String(b.realDate || b.date || "").localeCompare(String(a.realDate || a.date || "")) ||
          String(a.realTime || a.time || "").localeCompare(String(b.realTime || b.time || ""))
      );
      const first = sorted[0];
      const comp = String(first.comp || "").toLowerCase();
      const compLabel = compLabelRu(comp);
      const roundLabel = ctx.roundLabel(first);
      const displayTitle = roundLabel.toLowerCase().includes(compLabel.toLowerCase())
        ? roundLabel
        : `${compLabel} · ${roundLabel}`;
      const latestDate = sorted
        .map((x) => String(x.realDate || x.date || ""))
        .filter(Boolean)
        .sort()
        .pop() || "";
      const totalInRound = totals.get(rk) || sorted.length;
      out.push({
        roundKey: rk,
        comp,
        compLabel,
        roundLabel,
        displayTitle,
        playedCount: sorted.length,
        totalInRound,
        isComplete: sorted.length >= totalInRound && totalInRound > 0,
        latestDate,
        matchPairs: sorted.map((f) => ({
          fixtureId: f.id,
          homeId: f.home,
          awayId: f.away,
          homeName: ctx.tn(f.home),
          awayName: ctx.tn(f.away),
          compLabel,
          round: roundLabel,
          derby: !!f.derby,
        })),
        rawFixtures: sorted,
      });
    }

    out.sort((a, b) => {
      const dateCmp = String(b.latestDate || "").localeCompare(String(a.latestDate || ""));
      if (dateCmp !== 0) return dateCmp;
      if (b.playedCount !== a.playedCount) return b.playedCount - a.playedCount;
      return compPriority(a.comp) - compPriority(b.comp);
    });

    return out;
  }

  function getReviewedRoundKeys(): Set<string> {
    const store = ensureStore();
    const out = new Set<string>();
    for (const ep of store.episodes || []) {
      const rk = ep?.focusedRound?.roundKey;
      if (rk) out.add(rk);
    }
    return out;
  }

  function detectDoubleRoundDay(dateStr: string) {
    const allFx = ctx.seasonFx();
    const roundsByCompOnDay = new Map<string, Set<string>>();
    const allRoundsOnDay = new Set<string>();
    const topRoundsOnDay = new Set<string>();
    let hasRemainingToday = false;

    for (const f of allFx) {
      const comp = String(f.comp || "").toLowerCase();
      if (!ALLOWED_TV_COMPS.has(comp)) continue;
      const d = String(f.realDate || f.date || "");
      if (d !== dateStr) continue;
      const rk = buildRoundKey(f);
      allRoundsOnDay.add(rk);
      if (!roundsByCompOnDay.has(comp)) roundsByCompOnDay.set(comp, new Set());
      roundsByCompOnDay.get(comp)!.add(rk);
      if (["rpl", "cup", "supercup", "national"].includes(comp)) {
        topRoundsOnDay.add(rk);
      }
      if (f.status !== "done" && f.status !== "cancelled") {
        hasRemainingToday = true;
      }
    }

    const sameCompDoubleComps: string[] = [];
    for (const [comp, rks] of roundsByCompOnDay.entries()) {
      if (rks.size >= 2) sameCompDoubleComps.push(comp);
    }

    const reviewedKeys = getReviewedRoundKeys();
    const unreviewedCompleteToday = listPlayedRounds().filter(
      (r) => r.latestDate === dateStr && (r.isComplete || r.playedCount >= 2) && !reviewedKeys.has(r.roundKey)
    );

    const isDoubleRoundDay =
      sameCompDoubleComps.length > 0 ||
      topRoundsOnDay.size >= 2 ||
      unreviewedCompleteToday.length >= 2;

    return {
      isDoubleRoundDay,
      sameCompDoubleComps,
      topRoundsCount: topRoundsOnDay.size,
      totalRoundsOnDay: allRoundsOnDay.size,
      unreviewedCompleteTodayCount: unreviewedCompleteToday.length,
      hasRemainingToday,
    };
  }

  function pickTargetPlayedRound(
    rounds: Array<MatchTvPlayedRoundMeta & { rawFixtures: any[] }>,
    preferredRoundKey?: string,
    excludeRoundKeys?: Set<string>
  ) {
    if (!rounds.length) return null;
    if (preferredRoundKey) {
      const exact = rounds.find((r) => r.roundKey === preferredRoundKey);
      if (exact) return exact;
    }
    const unreviewed = excludeRoundKeys && excludeRoundKeys.size
      ? rounds.filter((r) => !excludeRoundKeys.has(r.roundKey))
      : rounds;
    const pool = unreviewed.length ? unreviewed : rounds;
    // Предпочитаем самый свежий неразобранный тур, где сыграно минимум 2 матча
    const multiMatch = pool.find((r) => r.playedCount >= 2);
    return multiMatch || pool[0];
  }

  function collectStudioSnapshot(dateStr: string, preferredRoundKey?: string, excludeRoundKeys?: Set<string>) {
    const db = ctx.getDb();
    const ssn = ctx.S();
    const allFx = ctx.seasonFx();
    const rplTable = ctx.table("rpl") || [];
    const fnlTable = ctx.table("fnl") || [];
    const yestStr = prevDayStr(dateStr);

    const mapDone = (f: any) => {
      const m = ctx.getMatch(f.id);
      const mom = extractMatchMoments(f, m);
      return {
        id: f.id,
        comp: f.comp,
        compLabel: compLabelRu(f.comp),
        round: ctx.roundLabel(f),
        homeId: f.home,
        awayId: f.away,
        homeName: ctx.tn(f.home),
        awayName: ctx.tn(f.away),
        hg: Number(f.hg || 0),
        ag: Number(f.ag || 0),
        date: f.realDate || f.date || yestStr,
        derby: !!f.derby,
        ...mom,
      };
    };

    const playedRounds = listPlayedRounds();
    const targetRound = pickTargetPlayedRound(playedRounds, preferredRoundKey, excludeRoundKeys);
    const focusedRound: MatchTvPlayedRoundMeta | undefined = targetRound
      ? {
          roundKey: targetRound.roundKey,
          comp: targetRound.comp,
          compLabel: targetRound.compLabel,
          roundLabel: targetRound.roundLabel,
          displayTitle: targetRound.displayTitle,
          playedCount: targetRound.playedCount,
          totalInRound: targetRound.totalInRound,
          isComplete: targetRound.isComplete,
          latestDate: targetRound.latestDate,
          matchPairs: targetRound.matchPairs,
        }
      : undefined;

    const allDoneFallback = allFx
      .filter((f) => f.status === "done" && ALLOWED_TV_COMPS.has(String(f.comp || "").toLowerCase()))
      .sort((a, b) => String(b.realDate || b.date || "").localeCompare(String(a.realDate || a.date || "")))
      .slice(0, 10);

    const doneMatches = (targetRound ? targetRound.rawFixtures : allDoneFallback).map(mapDone);

    const otherRecentMatches = targetRound
      ? allFx
          .filter(
            (f) =>
              f.status === "done" &&
              ALLOWED_TV_COMPS.has(String(f.comp || "").toLowerCase()) &&
              buildRoundKey(f) !== targetRound.roundKey
          )
          .sort((a, b) => String(b.realDate || b.date || "").localeCompare(String(a.realDate || a.date || "")))
          .slice(0, 4)
          .map(mapDone)
      : [];

    const mapUpcoming = (f: any) => {
      const tHome = ctx.team(f.home);
      const tAway = ctx.team(f.away);
      return {
        id: f.id,
        comp: f.comp,
        compLabel: compLabelRu(f.comp),
        round: ctx.roundLabel(f),
        homeId: f.home,
        awayId: f.away,
        homeName: ctx.tn(f.home),
        awayName: ctx.tn(f.away),
        homeStr: Number(tHome?.strength || 70),
        awayStr: Number(tAway?.strength || 70),
        matchDate: f.realDate || f.date || dateStr,
        matchTime: String(f.realTime || f.time || "19:00").slice(0, 5),
        derby: !!f.derby,
        weather: f.weatherShort || f.weather || "",
      };
    };

    const upcomingAll = allFx
      .filter((f) => (f.status === "scheduled" || f.status === "queued") && ALLOWED_TV_COMPS.has(String(f.comp || "").toLowerCase()))
      .sort((a, b) => String(a.realDate || a.date || "").localeCompare(String(b.realDate || b.date || "")) || String(a.realTime || "").localeCompare(String(b.realTime || "")));

    const todayExact = upcomingAll.filter((f) => String(f.realDate || f.date || "") === dateStr).map(mapUpcoming);
    const upcomingMatches = todayExact.length ? todayExact : upcomingAll.slice(0, 10).map(mapUpcoming);
    const firstUp = upcomingMatches[0];
    const upcomingRoundTitle = firstUp
      ? (firstUp.round.toLowerCase().includes(firstUp.compLabel.toLowerCase())
          ? firstUp.round
          : `${firstUp.compLabel} · ${firstUp.round}`)
      : "Ближайший тур";

    const teamCompMap = new Map<string, string>();
    for (const t of db.teams || []) teamCompMap.set(t.id, String(t.comp || ""));

    const playersList = Array.isArray(db.players) ? db.players : [];
    const playerRows = playersList
      .filter((p: any) => ["rpl", "fnl"].includes(teamCompMap.get(p.teamId) || ""))
      .map((p: any) => {
        const st = p.stats?.[ssn] || p.stats || {};
        const goals = Number(st.goals ?? p.goals ?? 0);
        const assists = Number(st.assists ?? p.assists ?? 0);
        const games = Number(st.games ?? st.matches ?? p.games ?? 0);
        const rating = Number(st.avgRating ?? st.rating ?? p.rating ?? 0);
        return {
          id: p.id,
          name: p.name,
          pos: p.pos,
          age: Number(p.age || 24),
          teamId: p.teamId,
          teamName: ctx.tn(p.teamId),
          comp: teamCompMap.get(p.teamId) || "rpl",
          goals,
          assists,
          games,
          rating: Number(rating.toFixed ? rating.toFixed(2) : rating),
          ga: goals + assists,
        };
      });

    const topScorers = [...playerRows].sort((a, b) => b.goals - a.goals || b.ga - a.ga || b.rating - a.rating).slice(0, 8);
    const topFnlStars = [...playerRows].filter((p) => p.comp === "fnl").sort((a, b) => b.ga - a.ga || b.rating - a.rating).slice(0, 5);

    const transfers = (Array.isArray(db.transfers) ? db.transfers : [])
      .slice(-8)
      .reverse()
      .map((tr: any) => ({
        playerName: ctx.player(tr.pid || tr.playerId)?.name || tr.playerName || "Игрок",
        fromName: ctx.tn(tr.from || tr.fromTeamId) || tr.fromName || "Клуб",
        toName: ctx.tn(tr.to || tr.toTeamId) || tr.toName || "Зарубежный клуб",
        typeLabel: tr.type === "loan" ? "Аренда" : "Полноценный трансфер",
      }));

    const foreignOffers = (Array.isArray(db.foreignOffers) ? db.foreignOffers : [])
      .slice(-6)
      .reverse()
      .map((o: any) => ({
        playerName: o.playerName || ctx.player(o.playerId)?.name || "Футболист",
        fromTeamName: o.fromTeamName || ctx.tn(o.fromTeamId),
        fromComp: teamCompMap.get(o.fromTeamId) || "rpl",
        foreignClub: o.foreignClubName || "Зарубежный клуб",
        foreignCountry: o.foreignCountry || "",
      }));

    const ntMain = ctx.enrichNationalBreak(ctx.ensureNationalTeam("main").current, "main");
    const ntU21 = ctx.enrichNationalBreak(ctx.ensureNationalTeam("u21").current, "u21");

    return {
      dateStr,
      yestStr,
      season: ssn,
      focusedRound,
      upcomingRoundTitle,
      rplLeaders: rplTable.slice(0, 6).map((r: any) => ({ id: r.id, pos: r.pos, name: r.name, p: r.p || 0, pts: r.pts || 0, gf: r.gf || 0, ga: r.ga || 0 })),
      rplBottom: rplTable.slice(-4).map((r: any) => ({ id: r.id, pos: r.pos, name: r.name, p: r.p || 0, pts: r.pts || 0 })),
      fnlLeaders: fnlTable.slice(0, 5).map((r: any) => ({ id: r.id, pos: r.pos, name: r.name, p: r.p || 0, pts: r.pts || 0, gf: r.gf || 0, ga: r.ga || 0 })),
      doneMatches,
      otherRecentMatches,
      todayMatches: todayExact,
      upcomingMatches,
      topScorers,
      topFnlStars,
      transfers,
      foreignOffers,
      nationalMainTitle: ntMain?.title || "Сборная России",
      nationalMainNext: (ntMain?.matches || []).filter((m: any) => !m.done).slice(0, 2),
      nationalU21Next: (ntU21?.matches || []).filter((m: any) => !m.done).slice(0, 2),
      nationalMainCount: ntMain?.finalPlayers?.length || ntMain?.extendedPlayers?.length || 0,
      nationalU21Count: ntU21?.finalPlayers?.length || ntU21?.extendedPlayers?.length || 0,
    };
  }

  function pickPaletteAndFallbackTheme(
    dateStr: string,
    episodeNumber: number,
    snap: ReturnType<typeof collectStudioSnapshot>,
    slotMeta: EpisodeSlotMeta
  ): { theme: MatchTvThemeSpec; posterHeadline: string; posterPreviewText: string; posterAgenda: string[] } {
    const derbyToday = snap.focusedRound?.matchPairs?.some((m) => m.derby) || snap.todayMatches.find((m) => m.derby);
    const hasCup = snap.focusedRound?.comp === "cup";
    const hasFnl = snap.focusedRound?.comp === "fnl";
    const roundTitle = snap.focusedRound?.displayTitle || "минувшего тура";
    const matchCount = snap.focusedRound?.playedCount || snap.doneMatches.length;

    const THEMES: MatchTvThemeSpec[] = [
      {
        id: "derby_fire",
        dedicationTitle: `Большой разбор тура: ${roundTitle}`,
        dedicationSubtitle: "Тактика всех матчей тура, ключевые эпизоды, судейство и расклады на следующую игру",
        tagline: `АФИША ПРОГРАММЫ · РАЗБОР ${roundTitle.toUpperCase()}`,
        bgStart: "#12060a",
        bgMid: "#290c16",
        bgEnd: "#0c1426",
        accentPrimary: "#ef4444",
        accentSecondary: "#f59e0b",
        badgeBg: "#dc2626",
      },
      {
        id: "crown_race",
        dedicationTitle: `Итоги и нерв тура: ${roundTitle}`,
        dedicationSubtitle: "Как сыгранный тур перекроил верхнюю часть таблицы, кто добавил в темпе и что ждёт впереди",
        tagline: `АФИША ПРОГРАММЫ · ГОНКА ЗА ЛИДЕРСТВО`,
        bgStart: "#051912",
        bgMid: "#0b2e21",
        bgEnd: "#0c1526",
        accentPrimary: "#10b981",
        accentSecondary: "#fbbf24",
        badgeBg: "#059669",
      },
      {
        id: "moments_var",
        dedicationTitle: `${slotMeta.showBrand}: все сюжеты ${roundTitle}`,
        dedicationSubtitle: "Покадровая анатомия голов, сейвы вратарей, решения VAR и превью следующего тура",
        tagline: `АФИША ПРОГРАММЫ · АНАТОМИЯ ТУРА`,
        bgStart: "#071124",
        bgMid: "#0f2242",
        bgEnd: "#17142e",
        accentPrimary: "#38bdf8",
        accentSecondary: "#f472b6",
        badgeBg: "#0284c7",
      },
      {
        id: "scorers_spotlight",
        dedicationTitle: `В центре внимания: ${roundTitle} и гонка лидеров`,
        dedicationSubtitle: "Герои сыгранного тура, тренерские перестановки и прогнозы экспертов без спойлеров",
        tagline: `АФИША ПРОГРАММЫ · СТУДИЯ ТВ`,
        bgStart: "#180d29",
        bgMid: "#2b1647",
        bgEnd: "#0e1726",
        accentPrimary: "#a855f7",
        accentSecondary: "#34d399",
        badgeBg: "#7c3aed",
      },
      {
        id: "fnl_cup_grit",
        dedicationTitle: `Кубок и характер лиги: разбор ${roundTitle}`,
        dedicationSubtitle: "Полная картина тура, глубина составов, выездная логистика и сценарии следующего дня",
        tagline: `АФИША ПРОГРАММЫ · ТУР В ДЕТАЛЯХ`,
        bgStart: "#1a1106",
        bgMid: "#2d1d0a",
        bgEnd: "#0d1726",
        accentPrimary: "#f59e0b",
        accentSecondary: "#60a5fa",
        badgeBg: "#d97706",
      },
    ];

    let chosenIdx = (hashStr(dateStr + roundTitle + slotMeta.slotType) + episodeNumber) % THEMES.length;
    if (derbyToday && episodeNumber % 2 === 1) chosenIdx = 0;
    else if (hasCup || hasFnl) chosenIdx = 4;

    const theme = THEMES[chosenIdx];
    const posterHeadline = `${slotMeta.showBrand.toUpperCase()} №${episodeNumber}: ${roundTitle.toUpperCase()}`;
    const posterPreviewText = `В программе подробно разберём все ${matchCount} матч(а) ${roundTitle}, спорные эпизоды, изменения в таблице и заглянем в ${snap.upcomingRoundTitle}. Итоги матчей и прогнозы экспертов — в выпуске без предварительных спойлеров.`;
    const posterAgenda = [
      `01. Полный разбор тура: ${roundTitle} (${matchCount} матчей)`,
      `02. Ключевые моменты, сейвы и судейство (VAR)`,
      `03. Таблицы РПЛ и ФНЛ, гонка бомбардиров`,
      `04. Инсайды рынка и кандидаты в Сборную России`,
      `05. Превью ${snap.upcomingRoundTitle} и прогнозы экспертов`,
    ];

    return { theme, posterHeadline, posterPreviewText, posterAgenda };
  }

  function buildDailyPanelCast(): {
    host: MatchTvExpertProfile;
    experts: MatchTvExpertProfile[];
    refereeExpert: MatchTvExpertProfile;
    cast: MatchTvExpertProfile[];
  } {
    const core = ["cherdantsev", "shnyakin", "pisarev", "shirokov"]
      .map((id) => EXPERT_MAP.get(id)!)
      .filter(Boolean);
    const lovchev = EXPERT_MAP.get("lovchev")!;
    const bubnov = EXPERT_MAP.get("bubnov")!;
    // Случайный выбор ветерана без принудительного чередования (возможны серии подряд)
    const veteran = Math.random() < 0.5 ? lovchev : bubnov;
    const refereeExpert = EXPERT_MAP.get("lapochkin")!;
    const experts = [...core, veteran];
    return {
      host: core[0],
      experts,
      refereeExpert,
      cast: [...experts, refereeExpert],
    };
  }

  function buildDeterministicPredictions(
    episodeId: string,
    dateStr: string,
    experts: MatchTvExpertProfile[],
    snap: ReturnType<typeof collectStudioSnapshot>
  ): MatchTvExpertPrediction[] {
    const rng = makeRng(`preds::${episodeId}::${dateStr}`);
    const poolFx = snap.todayMatches.length ? snap.todayMatches : snap.upcomingMatches;
    if (!poolFx.length) return [];

    const preds: MatchTvExpertPrediction[] = [];
    const mainExperts = experts.filter((e) => e.poolKind !== "referee");
    const targetCount = Math.min(5, mainExperts.length);

    for (let i = 0; i < targetCount; i++) {
      const ex = mainExperts[i % mainExperts.length];
      const fx = poolFx[i % poolFx.length];
      const diff = (Number(fx.homeStr || 70) + 3) - Number(fx.awayStr || 70);

      let hg = 1;
      let ag = 1;
      let scenarioTitle = "Вязкая борьба до концовки";
      let scenarioText = "";

      if (ex.id === "pisarev" || ex.id === "bubnov") {
        if (diff >= 5) {
          hg = 2; ag = 0;
          scenarioTitle = ex.id === "bubnov" ? "Дисциплина и порядок без брака" : "Контроль структуры и победа";
          scenarioText = `«${fx.homeName}» выдержит компактность между линиями, не допустит срывов в опорной зоне и доведёт встречу до сухой победы.`;
        } else if (diff <= -5) {
          hg = 0; ag = 1;
          scenarioTitle = "Строгая выездная модель";
          scenarioText = `«${fx.awayName}» перекроет фланги, минимизирует ошибки при первом пасе и поймает хозяев на переходе.`;
        } else {
          hg = 1; ag = 1;
          scenarioTitle = "Равный тактический баланс";
          scenarioText = `Команды сыграют осторожно, обменяются голами после стандартов и закроют зоны в концовке.`;
        }
      } else if (ex.id === "cherdantsev" || ex.id === "lovchev") {
        if (diff >= 3) {
          hg = 2; ag = 1;
          scenarioTitle = ex.id === "lovchev" ? "Волевая победа на характере" : "Драма до финального свистка";
          scenarioText = `«${fx.homeName}» понесётся вперёд при поддержке трибун, пропустит острую контратаку, но дожмёт соперника во втором тайме.`;
        } else if (diff <= -3) {
          hg = 1; ag = 2;
          scenarioTitle = "Горячий выездной сценарий";
          scenarioText = `Матч пойдёт на встречных курсах, и «${fx.awayName}» за счёт самоотдачи вырвет победу в концовке.`;
        } else {
          hg = 2; ag = 2;
          scenarioTitle = "Эмоциональная перестрелка";
          scenarioText = `Быстрый первый мяч разожжёт игру, и болельщики увидят открытый футбол с голами в обе стороны.`;
        }
      } else if (ex.id === "shirokov") {
        const upset = rng() > 0.45;
        if (upset && diff >= 0) {
          hg = 1; ag = 1;
          scenarioTitle = "Осечка фаворита из-за самоуверенности";
          scenarioText = `«${fx.homeName}» создаст достаточно моментов, но пижонство в завершении оставит хозяевам только ничью.`;
        } else if (diff <= -3) {
          hg = 1; ag = 2;
          scenarioTitle = "Холодный расчёт гостей";
          scenarioText = `«${fx.awayName}» накажет соперника за каждую ошибку при выходе из обороны и заберёт три очка.`;
        } else {
          hg = 2; ag = 1;
          scenarioTitle = "Разница в качестве решений";
          scenarioText = `В равной игре всё решат две точные передачи в финальной трети поля.`;
        }
      } else {
        if (diff >= 4) {
          hg = 2; ag = 1;
          scenarioTitle = "Класс лидеров атаки";
          scenarioText = `«${fx.homeName}» реализует своё преимущество в движении после перерыва и заберёт рабочий матч.`;
        } else if (diff <= -4) {
          hg = 1; ag = 2;
          scenarioTitle = "Скорость на флангах гостей";
          scenarioText = `«${fx.awayName}» острее сыграет на пространстве и сумеет увезти победу.`;
        } else {
          hg = 1; ag = 1;
          scenarioTitle = "Спор до последней минуты";
          scenarioText = `Обе команды найдут свой шанс у чужой штрафной и разойдутся результативной ничьей.`;
        }
      }

      const outcome: "1" | "X" | "2" = hg > ag ? "1" : ag > hg ? "2" : "X";
      preds.push({
        id: `prd_${ctx.uid()}`,
        episodeId,
        dateStr,
        expertId: ex.id,
        expertName: ex.shortName,
        expertAccent: ex.accent,
        fixtureId: fx.id,
        comp: fx.comp,
        compLabel: fx.compLabel,
        homeId: fx.homeId,
        awayId: fx.awayId,
        homeName: fx.homeName,
        awayName: fx.awayName,
        matchDate: fx.matchDate,
        matchTime: fx.matchTime,
        predHomeGoals: hg,
        predAwayGoals: ag,
        predictedScore: `${hg}:${ag}`,
        predictedOutcome: outcome,
        scenarioTitle,
        scenarioText,
        status: "pending",
        pointsEarned: 0,
      });
    }

    return preds;
  }

  async function generateShowBlueprintWithAi(
    episodeId: string,
    episodeNumber: number,
    dateStr: string,
    host: MatchTvExpertProfile,
    experts: MatchTvExpertProfile[],
    snap: ReturnType<typeof collectStudioSnapshot>,
    baseThemeSpec: { theme: MatchTvThemeSpec; posterHeadline: string; posterPreviewText: string; posterAgenda: string[] },
    slotMeta: EpisodeSlotMeta
  ): Promise<{
    themeSpec: { theme: MatchTvThemeSpec; posterHeadline: string; posterPreviewText: string; posterAgenda: string[] };
    predictions: MatchTvExpertPrediction[];
  }> {
    const poolFx = (snap.todayMatches.length ? snap.todayMatches : snap.upcomingMatches).slice(0, 6);
    const roundTitle = snap.focusedRound?.displayTitle || "Сыгранный тур";

    const sys = `Ты — главный редактор аналитической программы «${slotMeta.showBrand}» на телеканале «ТВ».
Твоя задача — подготовить две части выпуска в одном JSON:
1) АФИШУ ПРОГРАММЫ (строго БЕЗ СПОЙЛЕРОВ!):
   - Афиша — это анонс телепередачи для читателя/зрителя без спойлеров счёта сыгранных матчей, авторов голов и предсказанных экспертами счётов.
   - Афиша называет конкретный разбираемый тур («${roundTitle}») и главные интриги разговора.
2) ПРОГНОЗЫ ЭКСПЕРТОВ (для финального блока выпуска):
   - Для каждого из 5 основных участников студии (Черданцев, Шнякин, Писарев, Широков и ветеран дня Ловчев/Бубнов) придумай авторский сценарий и точный счёт на предстоящий матч (без букмекерских коэффициентов и денег).`;

    const prompt = `Выпуск №${episodeNumber} (${dateStr}, формат: ${slotMeta.showBrand}).
Участники студии, дающие прогнозы:
${experts.map((e) => `- ${e.id} (${e.name}): ${e.specialty}. Манера прогнозов: ${e.forecastStyle}`).join("\n")}

Конкретный сыгранный тур в центре программы: ${roundTitle} (матчей: ${snap.doneMatches.length}).
Матчи этого тура (для выбора темы, НЕ спойли счёт в афише):
${snap.doneMatches.map((m) => `- ${m.homeName} — ${m.awayName} (счёт ${m.hg}:${m.ag}, перелом: ${m.turningPoint})`).join("\n")}

Следующий тур / ближайшие матчи для прогнозов экспертов (используй ТОЛЬКО эти fixtureId):
${poolFx.map((f) => `- fixtureId: "${f.id}", пара: "${f.homeName} — ${f.awayName}", турнир: "${f.compLabel}", раунд: "${f.round}", время: "${f.matchDate} ${f.matchTime}", сила хозяев/гостей: ${f.homeStr}/${f.awayStr}${f.derby ? ", ДЕРБИ" : ""}`).join("\n")}

Верни строго JSON-объект вида:
{
  "tagline": "короткая строка рубрики афиши заглавными, без счёта",
  "dedicationTitle": "выразительный заголовок темы выпуска о ${roundTitle}, без счёта",
  "dedicationSubtitle": "1 предложение — о чём спорят в студии по итогам тура, без спойлеров",
  "posterHeadline": "яркий заголовок афиши программы про ${roundTitle}, без счёта",
  "posterPreviewText": "2 живых предложения анонса выпуска для читателей, без счётов и спойлеров",
  "posterAgenda": [
    "01. ...",
    "02. ...",
    "03. ...",
    "04. ...",
    "05. ..."
  ],
  "predictions": [
    {
      "expertId": "один из id участников выше",
      "fixtureId": "один из fixtureId выше",
      "predHomeGoals": 2,
      "predAwayGoals": 1,
      "scenarioTitle": "короткое название сценария (3-6 слов)",
      "scenarioText": "1-2 предложения тактического обоснования счёта в стиле этого эксперта"
    }
  ]
}`;

    const parsed = await callMatchTvAi(sys, prompt, {
      json: true,
      task: "matchtv_show_blueprint",
      max: 4500,
    });

    const cleanHeadline = stripPosterSpoilers(parsed?.posterHeadline || "") || baseThemeSpec.posterHeadline;
    const cleanDedication = stripPosterSpoilers(parsed?.dedicationTitle || "") || baseThemeSpec.theme.dedicationTitle;
    const cleanSubtitle = stripPosterSpoilers(parsed?.dedicationSubtitle || "") || baseThemeSpec.theme.dedicationSubtitle;
    const cleanTagline = stripPosterSpoilers(parsed?.tagline || "") || baseThemeSpec.theme.tagline;
    const cleanPreview = stripPosterSpoilers(parsed?.posterPreviewText || "") || baseThemeSpec.posterPreviewText;

    const rawAgenda = Array.isArray(parsed?.posterAgenda)
      ? parsed.posterAgenda.map((x: any) => stripPosterSpoilers(String(x || ""))).filter((x: string) => x.length >= 6).slice(0, 5)
      : [];
    const posterAgenda = rawAgenda.length >= 3 ? rawAgenda : baseThemeSpec.posterAgenda;

    const themeSpec = {
      theme: {
        ...baseThemeSpec.theme,
        tagline: clampText(cleanTagline, 68),
        dedicationTitle: clampText(cleanDedication, 110),
        dedicationSubtitle: clampText(cleanSubtitle, 140),
      },
      posterHeadline: clampText(cleanHeadline, 100),
      posterPreviewText: clampText(cleanPreview, 320),
      posterAgenda,
    };

    const fxMap = new Map(poolFx.map((f) => [f.id, f]));
    const expertSet = new Map(experts.map((e) => [e.id, e]));
    const rawPreds = Array.isArray(parsed?.predictions) ? parsed.predictions : [];
    const predictions: MatchTvExpertPrediction[] = [];
    const usedExperts = new Set<string>();

    for (let i = 0; i < rawPreds.length && predictions.length < 5; i++) {
      const rp = rawPreds[i];
      if (!rp) continue;
      const ex = expertSet.get(String(rp.expertId)) || experts[predictions.length % experts.length];
      if (usedExperts.has(ex.id)) continue;
      const fx = fxMap.get(String(rp.fixtureId)) || poolFx[predictions.length % Math.max(1, poolFx.length)];
      if (!fx) continue;

      const hg = Math.max(0, Math.min(6, Math.round(Number(rp.predHomeGoals ?? 1))));
      const ag = Math.max(0, Math.min(6, Math.round(Number(rp.predAwayGoals ?? 1))));
      const outcome: "1" | "X" | "2" = hg > ag ? "1" : ag > hg ? "2" : "X";
      usedExperts.add(ex.id);

      predictions.push({
        id: `prd_${ctx.uid()}`,
        episodeId,
        dateStr,
        expertId: ex.id,
        expertName: ex.shortName,
        expertAccent: ex.accent,
        fixtureId: fx.id,
        comp: fx.comp,
        compLabel: fx.compLabel,
        homeId: fx.homeId,
        awayId: fx.awayId,
        homeName: fx.homeName,
        awayName: fx.awayName,
        matchDate: fx.matchDate,
        matchTime: fx.matchTime,
        predHomeGoals: hg,
        predAwayGoals: ag,
        predictedScore: `${hg}:${ag}`,
        predictedOutcome: outcome,
        scenarioTitle: clampText(String(rp.scenarioTitle || "Тактический сценарий"), 70),
        scenarioText: clampText(String(rp.scenarioText || `«${fx.homeName}» и «${fx.awayName}» проведут напряжённую встречу с борьбой за инициативу.`), 240),
        status: "pending",
        pointsEarned: 0,
      });
    }

    if (predictions.length === 0 && poolFx.length > 0) {
      return {
        themeSpec,
        predictions: buildDeterministicPredictions(episodeId, dateStr, experts, snap),
      };
    }

    if (predictions.length < Math.min(5, experts.length) && poolFx.length > 0) {
      const fallbackAll = buildDeterministicPredictions(episodeId, dateStr, experts, snap);
      for (const fp of fallbackAll) {
        if (predictions.length >= Math.min(5, experts.length)) break;
        if (!usedExperts.has(fp.expertId)) {
          usedExperts.add(fp.expertId);
          predictions.push(fp);
        }
      }
    }

    return { themeSpec, predictions };
  }

  function buildDeterministicActLines(
    actIndex: number,
    experts: MatchTvExpertProfile[],
    refereeExpert: MatchTvExpertProfile,
    snap: ReturnType<typeof collectStudioSnapshot>,
    predictions: MatchTvExpertPrediction[],
    settledPrev: MatchTvEpisode["settledPrevSummary"],
    _theme: MatchTvThemeSpec,
    slotMeta: EpisodeSlotMeta
  ): Array<{
    speakerId: string;
    text: string;
    topicTag: string;
    focusComp?: string;
    focusTeamId?: string;
    focusTeamName?: string;
    focusPlayerId?: string;
    focusPlayerName?: string;
    focusFixtureId?: string;
    predictionId?: string;
  }> {
    const out: any[] = [];
    const [cherd, shnyak, pisar, shirok, vet] = experts;
    const isBubnov = vet.id === "bubnov";
    const push = (prof: MatchTvExpertProfile, text: string, topicTag: string, extra?: any) => {
      out.push({ speakerId: prof.id, text: text.trim(), topicTag, ...(extra || {}) });
    };

    const roundTitle = snap.focusedRound?.displayTitle || "минувшего тура";
    const doneAll = snap.doneMatches;
    const top1 = snap.rplLeaders[0];
    const top2 = snap.rplLeaders[1];
    const top3 = snap.rplLeaders[2];
    const bot0 = snap.rplBottom[0];
    const bot1 = snap.rplBottom[snap.rplBottom.length - 1];
    const fnl0 = snap.fnlLeaders[0];
    const fnl1 = snap.fnlLeaders[1];
    const s0 = snap.topScorers[0];
    const s1 = snap.topScorers[1];
    const todayList = snap.todayMatches.length ? snap.todayMatches : snap.upcomingMatches;

    if (actIndex === 0) {
      push(
        cherd,
        `Друзья, собираемся в нашей студии «ТВ»! ${roundTitle} подарил столько сюжетов, что просто пройтись по результатам не получится — сегодня будем спорить до хрипоты. Сразу скажу: меня больше всего поразила развязка в концовках, и я хочу услышать каждого.`,
        "Открытие студии"
      );
      push(
        shnyak,
        `Жора, вот только не начинай сразу с эмоций — давай с фактов. За этим туром тянется целый шлейф любопытных серий, а главное — мы сегодня в компании с ${vet.shortName === "Бубнов" ? "Александром Викторовичем" : "Евгением Серафимовичем"}, Колей Писаревым и Ромой Широковым. По спорным свисткам чуть позже подключим и Сергея Лапочкина.`,
        "Повестка тура"
      );
      push(
        vet,
        isBubnov
          ? `А чего тут сглаживать, Дима? Когда люди допускают под тридцать процентов брака на своей половине и бросают опорную зону, тут хоть какие эмоции рисуй — это двойка за дисциплину! Сейчас всё разберём по цифрам и эпизодам.`
          : `Согласен, Дима, разговор будет прямой! Я всегда смотрю не на красивые схемы на бумаге, а на то, кто в стык пошёл с душой и кто перед своими болельщиками не струсил. В этом туре характера хватило с избытком.`,
        "Тон дискуссии"
      );
      if (settledPrev.length) {
        const exact = settledPrev.find((p) => p.status === "exact");
        const miss = settledPrev.find((p) => p.status === "missed");
        if (exact) {
          push(
            shirok,
            `Прежде чем полезем в тактику, давайте похвалим ${exact.expertName} — в матче «${exact.matchTitle}» назвал ровно ${exact.predictedScore}, и на табло так и осталось ${exact.resultScore}. Редкий случай, когда не просто угадали исход, а попали в сценарий.`,
            "Прошлые прогнозы"
          );
        }
        if (miss) {
          push(
            pisar,
            `Зато в игре «${miss.matchTitle}» жизнь поправила наш прогноз: ждали ${miss.predictedScore}, а вышло ${miss.resultScore}. Это лишний раз напоминает, насколько быстро в нынешнем чемпионате переворачиваются вторые таймы.`,
            "Прошлые прогнозы"
          );
        }
      } else {
        push(
          pisar,
          `Поле в ${roundTitle} расставило команды точнее любых предварительных таблиц — предлагаю идти прямо по матчам, чтобы не потерять нить.`,
          "Переход к туру"
        );
      }
    }

    if (actIndex === 1) {
      doneAll.forEach((dm, idx) => {
        const leadSpeaker = [cherd, shnyak, pisar, shirok, vet][idx % 5];
        const replySpeaker = [pisar, shirok, vet, cherd, shnyak][(idx + 1) % 5];
        const thirdSpeaker = [shirok, vet, cherd, shnyak, pisar][(idx + 2) % 5];
        push(
          leadSpeaker,
          `Переходим к матчу «${dm.homeName}» — «${dm.awayName}» (${dm.hg}:${dm.ag}, ${dm.compLabel}). Переломным там стал эпизод: ${dm.turningPoint}. ${dm.motm ? `Лучшим признали ${dm.motm}, и это по делу.` : "Именно этот отрезок определил всю логику остатка встречи."}`,
          `${dm.homeName} — ${dm.awayName}`,
          { focusComp: dm.comp, focusFixtureId: dm.id }
        );
        push(
          replySpeaker,
          replySpeaker.id === "shirokov"
            ? `Подожди, давай честно: при счёте ${dm.hg}:${dm.ag} обороняющаяся сторона сама отдала центр поля. ${dm.keyMoments[0] || "Нельзя так терять концентрацию в собственной штрафной — за такое на этом уровне наказывают мгновенно."}`
            : replySpeaker.id === "pisarev"
              ? `Тут видна именно тренерская реакция на бровке. ${dm.coachNote ? `Не зря после свистка прозвучало: «${dm.coachNote}».` : "Своевременная перестройка флангов после перерыва полностью поменяла баланс в середине."}`
              : replySpeaker.id === "bubnov"
                ? `Смотрите на базовые вещи: когда у защитников такой процент брака при первом пасе, никакой план не спасёт! В эпизоде «${dm.turningPoint}» опорники просто проспали подбор.`
                : replySpeaker.id === "lovchev"
                  ? `А я на характер смотрю! В игре «${dm.homeName}» — «${dm.awayName}» видно было, кто вышел биться, а кто решил достоять до перерыва на одной ноге.`
                  : `И обрати внимание на детали по ходу игры: ${dm.keyMoments.slice(0, 2).join("; ")}.`,
          "Разбор эпизода",
          { focusFixtureId: dm.id }
        );
        if (idx % 2 === 0) {
          push(
            thirdSpeaker,
            `Соглашусь с вами обоими, но зафиксируем главное по «${dm.homeName}» — «${dm.awayName}»: итоговые ${dm.hg}:${dm.ag} точно отражают то, кто лучше выдержал темп во втором тайме.`,
            "Итог матча",
            { focusFixtureId: dm.id }
          );
        }
      });
    }

    if (actIndex === 2) {
      const refMatches = doneAll.filter((m) => m.varEpisodes.length || m.cards.length || m.refereeName);
      const sample = (refMatches.length ? refMatches : doneAll).slice(0, 3);
      const firstM = sample[0];
      push(
        cherd,
        `Теперь давайте по горячим следам подключим судейскую сторону. Сергей, в ${roundTitle} хватало нервных стыков и пограничных свистков${firstM ? ` — особенно в матче «${firstM.homeName}» — «${firstM.awayName}»${firstM.refereeName ? ` при арбитре ${firstM.refereeName}` : ""}` : ""}. Как это выглядело глазами бывшего судьи ФИФА?`,
        "Включение арбитра",
        firstM ? { focusFixtureId: firstM.id } : undefined
      );
      sample.forEach((dm, i) => {
        const incident = dm.varEpisodes[0] || dm.cards[0] || dm.turningPoint;
        push(
          refereeExpert,
          `По матчу «${dm.homeName}» — «${dm.awayName}»${dm.refereeName ? ` (главный судья — ${dm.refereeName}${dm.varReferee ? `, на VAR — ${dm.varReferee}` : ""})` : ""}: разберём момент «${incident}». ${dm.refereeSummary ? `Если смотреть методически: ${dm.refereeSummary}` : "Здесь арбитру важно было оценить естественность положения корпуса и момент контакта до того, как вмешивается протокол VAR."} По букве правил линия судейства в этом эпизоде выдержана последовательно.`,
          "Судейский разбор",
          { focusFixtureId: dm.id }
        );
        if (i === 0) {
          push(
            shirok,
            `Сергей, звучит гладко по методичке, но футболисты на поле такие контакты чувствуют иначе! Если за каждый лёгкий стык звать к монитору, темп игры вообще умрёт.`,
            "Спор с арбитром",
            { focusFixtureId: dm.id }
          );
          push(
            refereeExpert,
            `Роман, как раз протокол VAR и требует вмешиваться только при явной и очевидной ошибке, не подменяя арбитра на поле. Когда критерий единый от первой до девяностой минуты, претензий у команд намного меньше.`,
            "Ответ арбитра",
            { focusFixtureId: dm.id }
          );
        } else {
          push(
            vet,
            isBubnov
              ? `Я одно скажу, Сергей: когда игроки сами хамят в центре поля и не держат дисциплину, арбитр обязан жёстко доставать карточки с первых минут, иначе матч превращается в базар!`
              : `Сергей прав в главном: если судья не теряет нить игры и одинаково трактует борьбу в обе штрафные, ему и игроки доверяют.`,
            "Оценка судейства",
            { focusFixtureId: dm.id }
          );
        }
      });
    }

    if (actIndex === 3) {
      push(
        shnyak,
        `Спасибо Сергею за чёткий судейский разбор — переносим внимание с отдельных свистков на общую таблицу сезона ${snap.season}. ${top1 ? `В РПЛ на первом месте «${top1.name}» (${top1.pts} очк.)` : "В РПЛ гонка уплотнилась"}${top2 ? `, следом «${top2.name}» (${top2.pts} очк.)` : ""}${top3 ? ` и «${top3.name}» (${top3.pts} очк.)` : ""}.`,
        "Таблицы"
      );
      if (top1 && top2) {
        push(
          pisar,
          `Посмотри, Дима, не только на очки, а на баланс забитых и пропущенных: у «${top1.name}» ${top1.gf}:${top1.ga}, у «${top2.name}» ${top2.gf}:${top2.ga}. Сейчас любая серия из двух туров меняет всю верхнюю пятёрку.`,
          "Гонка лидеров"
        );
      }
      if (bot0 && bot1) {
        push(
          vet,
          isBubnov
            ? `А внизу между «${bot0.name}» (${bot0.pts} очк.) и «${bot1.name}» (${bot1.pts} очк.) вообще пожар — при такой игре в обороне вылетишь и не заметишь!`
            : `Да и внизу жарко: «${bot0.name}» и «${bot1.name}» цепляются за каждое очко, там проходных игр сейчас нет вообще.`,
          "Нижняя часть таблицы"
        );
      }
      if (fnl0) {
        push(
          shnyak,
          `И не забываем про Первую лигу: «${fnl0.name}» держит марку (${fnl0.pts} очк.)${fnl1 ? `, а «${fnl1.name}» (${fnl1.pts} очк.) дышит в спину` : ""}.${s0 ? ` Среди снайперов РПЛ задаёт тон ${s0.name} («${s0.teamName}», ${s0.goals}+${s0.assists}), рядом ${s1 ? `${s1.name} (${s1.goals}+${s1.assists})` : "группа преследователей"}.` : ""}`,
          "ФНЛ и бомбардиры"
        );
      }
      if (snap.transfers.length || snap.foreignOffers.length) {
        const tr = snap.transfers[0];
        const fo = snap.foreignOffers[0];
        push(
          shirok,
          tr
            ? `И к рынку: переход ${tr.playerName} («${tr.fromName}» → «${tr.toName}», ${tr.typeLabel}) показывает, что клубы берут игроков точечно под конкретные проблемы. ${fo ? `Тем более когда к ${fo.playerName} присматривается даже «${fo.foreignClub}».` : ""}`
            : `Зарубежные скауты сейчас смотрят выборочно: интерес к ${fo.playerName} из «${fo.foreignClub}» понятен, но в ФНЛ европейские гранды, конечно, не заглядывают.`,
          "Рынок и сборная"
        );
      } else {
        const ntNext = snap.nationalMainNext[0];
        push(
          pisar,
          ntNext
            ? `И каждый такой тур работает на штаб сборной России — впереди встреча с командой «${ntNext.opponent}» (${ntNext.date}), и конкуренция за место в заявке только растёт.`
            : `При этом кандидаты в сборную России и U21 сейчас доказывают всё именно в таких турах — мелочей для тренерского штаба нет.`,
          "Сборная России"
        );
      }
    }

    if (actIndex === 4) {
      push(
        cherd,
        `От таблицы и рынка переходим к тому, что ждёт нас дальше — ${snap.upcomingRoundTitle}. ${todayList[0] ? `Сразу бросается в глаза пара «${todayList[0].homeName}» — «${todayList[0].awayName}»${todayList[0].derby ? " — настоящее дерби!" : "."}` : "Туры идут плотно, времени на раскачку нет."} Давайте к конкретным сценариям и точным прогнозам!`,
        "Следующий тур"
      );
      predictions.forEach((pr, idx) => {
        const prof = EXPERT_MAP.get(pr.expertId) || experts[idx % experts.length];
        const peer = experts[(idx + 1) % experts.length];
        push(
          prof,
          `По матчу «${pr.homeName}» — «${pr.awayName}» мой сценарий такой — «${pr.scenarioTitle}». ${pr.scenarioText} Мой точный прогноз — ${pr.predictedScore}.`,
          "Прогноз эксперта",
          { focusFixtureId: pr.fixtureId, predictionId: pr.id }
        );
        push(
          peer,
          idx % 2 === 0
            ? `Смелая заявка на ${pr.predictedScore}, ${prof.shortName}, но учти, что первые полчаса там точно будут очень закрытыми.`
            : `По рисунку соглашусь: если «${pr.homeName}» не забьёт быстрый мяч, твои ${pr.predictedScore} выглядят вполне рабочим счётом.`,
          "Реакция студии",
          { predictionId: pr.id }
        );
      });
      push(
        cherd,
        `Прогнозы зафиксированы — проверим их уже в следующем выпуске «ТВ» после того, как отгремит ${snap.upcomingRoundTitle}. Спасибо за живой разговор!`,
        "Финал выпуска"
      );
    }

    return out;
  }

  function calibrateAndAssembleShow(
    rawActsLines: any[][],
    host: MatchTvExpertProfile,
    experts: MatchTvExpertProfile[],
    cast: MatchTvExpertProfile[],
    snap: ReturnType<typeof collectStudioSnapshot>,
    predictions: MatchTvExpertPrediction[],
    settledPrevSummary: MatchTvEpisode["settledPrevSummary"],
    themeSpec: { theme: MatchTvThemeSpec; posterHeadline: string; posterPreviewText: string; posterAgenda: string[] },
    generatedBy: "ai" | "hybrid" | "engine",
    episodeId: string,
    episodeNumber: number,
    dateStr: string,
    airStartedAt: number,
    posterPublishedAt: number,
    slotMeta: EpisodeSlotMeta,
    plannedAirAt?: number
  ): MatchTvEpisode {
    const actsCopy = rawActsLines.map((arr) => [...(arr || [])]);
    const validCastIds = new Set(cast.map((c) => c.id));
    const roundTitle = snap.focusedRound?.displayTitle || "сыгранного тура";

    const flatLines: MatchTvShowLine[] = [];
    const actsMeta: MatchTvShowAct[] = [];
    let cursorSec = 0;
    let lineIdx = 0;

    for (let aIdx = 0; aIdx < ACT_DEFS.length; aIdx++) {
      const aDef = ACT_DEFS[aIdx];
      const actStart = cursorSec;
      const arr = actsCopy[aIdx] || [];
      for (const raw of arr) {
        const spId = validCastIds.has(raw.speakerId) ? raw.speakerId : cast[lineIdx % cast.length].id;
        const prof = EXPERT_MAP.get(spId) || host;
        const dur = estimateReplicaSec(raw.text);
        flatLines.push({
          id: `tvl_${episodeId}_${lineIdx}`,
          index: lineIdx,
          actIndex: aIdx,
          actTitle: aDef.title,
          speakerId: prof.id,
          speakerName: prof.name,
          speakerRole: prof.roleTitle,
          speakerBadge: prof.badge,
          accent: prof.accent,
          text: String(raw.text || "").trim(),
          topicTag: String(raw.topicTag || aDef.title),
          focusComp: raw.focusComp,
          focusTeamId: raw.focusTeamId,
          focusTeamName: raw.focusTeamName,
          focusPlayerId: raw.focusPlayerId,
          focusPlayerName: raw.focusPlayerName,
          focusFixtureId: raw.focusFixtureId,
          predictionId: raw.predictionId,
          durationSec: dur,
          startSec: cursorSec,
          endSec: cursorSec + dur,
        });
        cursorSec += dur;
        lineIdx++;
      }
      actsMeta.push({
        actIndex: aIdx,
        title: aDef.title,
        subtitle: aDef.subtitle,
        startSec: actStart,
        endSec: cursorSec,
        replicaCount: arr.length,
      });
    }

    // Хайлайты для афиши — строго БЕЗ спойлеров счёта!
    const highlights: string[] = [
      `Тур в разборе: ${roundTitle} (${snap.doneMatches.length} матчей)`,
      `Анализ моментов, голов, сейвов вратарей и решений VAR`,
      `Следующий тур: ${snap.upcomingRoundTitle}`,
      `Прогнозы и сценарии экспертов: ${predictions.length} пар(ы) дня в программе`,
    ];

    const todayMatchesPreview = (snap.todayMatches.length ? snap.todayMatches : snap.upcomingMatches)
      .slice(0, 8)
      .map((m) => ({
        id: m.id,
        compLabel: m.compLabel,
        pair: `${m.homeName} — ${m.awayName}`,
        time: `${m.matchDate} ${m.matchTime}`,
        round: m.round,
      }));

    // В разборе тура сохраняем ВСЕ матчи конкретного выбранного тура
    const playedMomentsPreview = snap.doneMatches.map((m) => ({
      fixtureId: m.id,
      compLabel: m.compLabel,
      round: m.round,
      pair: `${m.homeName} — ${m.awayName}`,
      score: `${m.hg}:${m.ag}`,
      keyMoments: m.keyMoments.slice(0, 4),
      turningPoint: m.turningPoint,
      motm: m.motm ? `${m.motm}${m.motmRating ? ` (${m.motmRating})` : ""}` : undefined,
    }));

    return {
      id: episodeId,
      episodeNumber,
      dateStr,
      dateLabelRu: ctx.ruDateStr(dateStr),
      season: snap.season,
      slotType: slotMeta.slotType,
      showBrand: slotMeta.showBrand,
      posterTimeLabel: slotMeta.posterTimeLabel,
      plannedAirAt: plannedAirAt || 0,
      title: `«${slotMeta.showBrand}» · ${roundTitle} (Выпуск №${episodeNumber})`,
      subtitle: themeSpec.theme.dedicationTitle,
      theme: themeSpec.theme,
      posterHeadline: themeSpec.posterHeadline,
      posterPreviewText: themeSpec.posterPreviewText,
      posterAgenda: themeSpec.posterAgenda,
      posterPublishedAt,
      scheduledStartLabel: slotMeta.scheduledStartLabel,
      createdAt: Date.now(),
      airStartedAt,
      durationSec: cursorSec,
      replicaCount: flatLines.length,
      avgSecPerReplica: Math.round((cursorSec / Math.max(1, flatLines.length)) * 10) / 10,
      generatedBy,
      focusedRound: snap.focusedRound,
      upcomingRoundTitle: snap.upcomingRoundTitle,
      hostId: host.id,
      panelIds: experts.map((x) => x.id),
      cast,
      acts: actsMeta,
      lines: flatLines,
      predictions,
      settledPrevSummary,
      highlights,
      todayMatchesPreview,
      playedMomentsPreview,
      snapshotMeta: {
        doneMatchesCount: snap.doneMatches.length,
        todayMatchesCount: snap.todayMatches.length,
        upcomingMatchesCount: snap.upcomingMatches.length,
        transfersCount: snap.transfers.length,
        rplLeader: snap.rplLeaders[0]?.name,
        fnlLeader: snap.fnlLeaders[0]?.name,
        topScorer: snap.topScorers[0]?.name,
        focusedRoundTitle: snap.focusedRound?.displayTitle,
      },
    };
  }

  function isTransientAiError(err: any): boolean {
    if (!err || err.authInvalid || err.leaked || err.daily || err.quotaExhausted || err.noLLM || err.capped) return false;
    const status = Number(err.status || 0);
    if (status === 401 || status === 403 || status === 404) return false;
    const msg = String(err.message || err || "").toLowerCase();
    return (
      status === 503 ||
      status >= 500 ||
      err.networkError === true ||
      err.name === "AbortError" ||
      msg.includes("high demand") ||
      msg.includes("unavailable") ||
      msg.includes("503") ||
      msg.includes("overloaded") ||
      msg.includes("timeout")
    );
  }

  async function callMatchTvAi(sys: string, prompt: string, opts: any): Promise<any> {
    let lastErr: any;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        return await ctx.llmJSON(sys, prompt, opts);
      } catch (err: any) {
        lastErr = err;
        if (!isTransientAiError(err) || attempt >= 2) throw err;
        await new Promise((r) => setTimeout(r, 1400 * (attempt + 1)));
      }
    }
    throw lastErr;
  }

  function buildActPromptSpec(
    actIndex: number,
    experts: MatchTvExpertProfile[],
    refereeExpert: MatchTvExpertProfile,
    snap: ReturnType<typeof collectStudioSnapshot>,
    predictions: MatchTvExpertPrediction[],
    settledPrev: MatchTvEpisode["settledPrevSummary"],
    theme: MatchTvThemeSpec
  ) {
    const aDef = ACT_DEFS[actIndex];
    const roundTitle = snap.focusedRound?.displayTitle || "сыгранного тура";
    let contextObj: any;
    if (actIndex === 0) {
      contextObj = {
        dateStr: snap.dateStr,
        focusedTour: roundTitle,
        playedMatchesInTourCount: snap.doneMatches.length,
        upcomingTour: snap.upcomingRoundTitle,
        theme: theme.dedicationTitle,
        settledPrevPredictions: settledPrev.slice(0, 6),
      };
    } else if (actIndex === 1) {
      contextObj = {
        focusedTour: roundTitle,
        isCompleteTour: snap.focusedRound?.isComplete ?? true,
        playedRoundMatches: snap.doneMatches.map((m) => ({
          fixtureId: m.id,
          pair: `${m.homeName} — ${m.awayName}`,
          score: `${m.hg}:${m.ag}`,
          comp: m.compLabel,
          round: m.round,
          derby: m.derby,
          scorers: m.scorers,
          keyMoments: m.keyMoments.slice(0, 4),
          turningPoint: m.turningPoint,
          motm: m.motm,
          coachNote: m.coachNote,
        })),
      };
    } else if (actIndex === 2) {
      contextObj = {
        focusedTour: roundTitle,
        refereeExpertId: refereeExpert.id,
        refereeExpertName: refereeExpert.name,
        officiatingCases: snap.doneMatches.map((m) => ({
          fixtureId: m.id,
          pair: `${m.homeName} — ${m.awayName}`,
          score: `${m.hg}:${m.ag}`,
          refereeName: m.refereeName || "главный арбитр встречи",
          varReferee: m.varReferee || "",
          refereeRating: m.refereeRating,
          refereeSummary: m.refereeSummary,
          cards: m.cards,
          varEpisodes: m.varEpisodes,
          turningPoint: m.turningPoint,
        })),
      };
    } else if (actIndex === 3) {
      contextObj = {
        focusedTour: roundTitle,
        rplTop: snap.rplLeaders,
        rplBottom: snap.rplBottom,
        fnlTop: snap.fnlLeaders,
        topScorers: snap.topScorers,
        fnlStars: snap.topFnlStars,
        transfers: snap.transfers,
        foreignOffers: snap.foreignOffers,
        nationalMainNext: snap.nationalMainNext,
        nationalU21Next: snap.nationalU21Next,
        ruleNote: "В ФНЛ зарубежные топ-клубы не заходят — только редкие скромные клубы и слабые лиги.",
      };
    } else {
      contextObj = {
        focusedTour: roundTitle,
        upcomingTour: snap.upcomingRoundTitle,
        todayFixtures: (snap.todayMatches.length ? snap.todayMatches : snap.upcomingMatches).slice(0, 6).map((m) => ({
          fixtureId: m.id,
          pair: `${m.homeName} — ${m.awayName}`,
          comp: m.compLabel,
          round: m.round,
          date: m.matchDate,
          time: m.matchTime,
          derby: m.derby,
          weather: m.weather,
        })),
        expertScoreForecasts: predictions.map((p) => ({
          id: p.id,
          expertId: p.expertId,
          expertName: p.expertName,
          match: `${p.homeName} — ${p.awayName}`,
          comp: p.compLabel,
          predictedScore: p.predictedScore,
          scenarioTitle: p.scenarioTitle,
          scenarioText: p.scenarioText,
        })),
      };
    }

    const panelNames = experts.map((e) => e.shortName).join(", ");
    const tourInstruction =
      actIndex === 0
        ? `Живое вступление: все участники (${panelNames}) сразу включаются в разговор о туре «${roundTitle}», без казённого представления по списку, и разбирают прошлые прогнозы (если есть), плавно переходя к первому матчу тура.`
        : actIndex === 1
          ? `Разбери ПОСЛЕДОВАТЕЛЬНО, матч за матчем, каждую игру из playedRoundMatches конкретного тура «${roundTitle}» (указывай focusFixtureId). Не перескакивай на следующий матч, пока эксперты не обменялись 2–3 связанными репликами по текущему; в конце блока сделай плавный мостик к спорным судейским моментам и включению Сергея Лапочкина.`
          : actIndex === 2
            ? `Включение эксперта по судейству Сергея Лапочкина (speakerId: "${refereeExpert.id}"). Участники студии обращаются к нему по конкретным карточкам, пенальти, VAR и судейским оценкам из officiatingCases, спорят с ним (особенно Широков и Ловчев/Бубнов), а Лапочкин спокойно и профессионально объясняет решения. Заверши переходом к тому, как эти результаты отразились на таблице.`
            : actIndex === 3
              ? `Сначала обсуди таблицы РПЛ/ФНЛ и бомбардиров, затем естественно перекинь разговор на трансферы, зарубежный интерес и Сборную России — чтобы темы перетекали одна в другую без скачков.`
              : `Плавный переход к предстоящим матчам (${snap.upcomingRoundTitle}) и обсуждение каждого прогноза из expertScoreForecasts (указывай predictionId и focusFixtureId): автор прогноза разворачивает сценарий и точный счёт, коллеги живо реагируют, без упоминания ставок, коэффициентов и денег.`;

    return { aDef, contextObj, tourInstruction };
  }

  async function generateActWithAi(
    actIndex: number,
    experts: MatchTvExpertProfile[],
    refereeExpert: MatchTvExpertProfile,
    snap: ReturnType<typeof collectStudioSnapshot>,
    predictions: MatchTvExpertPrediction[],
    settledPrev: MatchTvEpisode["settledPrevSummary"],
    theme: MatchTvThemeSpec,
    slotMeta: EpisodeSlotMeta,
    priorTailLines: Array<{ speakerName: string; text: string }> = []
  ): Promise<any[]> {
    const allCast = [...experts, refereeExpert];
    const { aDef, contextObj, tourInstruction } = buildActPromptSpec(actIndex, experts, refereeExpert, snap, predictions, settledPrev, theme);
    const castProfiles = allCast
      .map((p) => `- ${p.id} (${p.name}): ${p.specialty}. Манера речи и характер: ${p.speechStyle}`)
      .join("\n");

    const continuityNote = priorTailLines.length
      ? `\nПРЕДЫДУЩИЕ РЕПЛИКИ ПЕРЕД ЭТИМ БЛОКОМ (продолжай разговор плавно отсюда, без перескока):\n${priorTailLines.map((x) => `${x.speakerName}: «${x.text}»`).join("\n")}\n`
      : "";

    const sys = `Ты — сценарист аналитической футбольной программы «${slotMeta.showBrand}» на канале «ТВ».
У экспертов НЕТ искусственных «ролей ведущего и гостей»: все участники студии (${experts.map((e) => e.shortName).join(", ")}) на равных ведут живую футбольную дискуссию, спорят, перебивают друг друга по делу и опираются на факты, а Сергей Лапочкин подключается как судейский эксперт (бывший арбитр ФИФА) по спорным эпизодам.
ГЛАВНЫЕ ПРАВИЛА СТИЛЯ И СВЯЗНОСТИ:
1) Диалог обязан быть ПОСЛЕДОВАТЕЛЬНЫМ И ЖИВЫМ, БЕЗ ПЕРЕСКОКОВ: каждая реплика напрямую откликается на слова предыдущего говорящего (обращение по имени, спор с конкретным тезисом, уточнение, логический мостик к следующей теме).
2) У каждого участника ярко выраженный личный стиль речи, словарный запас и темперамент.
3) Реплики могут быть разными по длине: от короткой живой реакции (1–2 предложения) до развёрнутой мысли на 3–5 предложений — главное, чтобы читалось с удовольствием как настоящая беседа в студии.
4) НИКОГДА не упоминай количество реплик, минуты эфира, хронометраж, «Матч ТВ» или букмекерские коэффициенты и деньги. Отвечай строго в JSON.`;

    const prompt = `Напиши раздел ${actIndex + 1}/${ACT_DEFS.length}: «${aDef.title}» (${aDef.subtitle}).
Участники студии (используй ТОЛЬКО их speakerId):
${castProfiles}
${continuityNote}
Факты и данные для обсуждения:
${JSON.stringify(contextObj)}

Задача раздела:
- ${tourInstruction}
- Верни JSON-объект { "lines": [ { "speakerId": "...", "text": "...", "topicTag": "...", "focusFixtureId": "...", "predictionId": "..." } ] }.`;

    const validIds = new Set(allCast.map((e) => e.id));
    const mapLines = (lines: any[]) =>
      lines
        .filter((l: any) => l && typeof l.text === "string" && l.text.trim().length > 10)
        .map((l: any, idx: number) => ({
          speakerId: validIds.has(String(l.speakerId)) ? String(l.speakerId) : experts[idx % experts.length].id,
          text: String(l.text).trim(),
          topicTag: String(l.topicTag || aDef.title).slice(0, 60),
          focusFixtureId: l.focusFixtureId ? String(l.focusFixtureId) : undefined,
          predictionId: l.predictionId ? String(l.predictionId) : undefined,
        }));

    const parsed = await callMatchTvAi(sys, prompt, {
      json: true,
      task: `matchtv_show_act_${actIndex + 1}`,
      max: 7500,
    });
    const rawLines = Array.isArray(parsed?.lines) ? parsed.lines : Array.isArray(parsed) ? parsed : [];
    const mapped = mapLines(rawLines);
    if (mapped.length >= 4) return mapped;

    const retryPrompt = `${prompt}\n\nВНИМАНИЕ: раскрой тему подробнее и верни последовательный живой диалог экспертов в массиве lines.`;
    const parsedRetry = await callMatchTvAi(sys, retryPrompt, {
      json: true,
      task: `matchtv_show_act_${actIndex + 1}_retry`,
      max: 7500,
    });
    const retryLines = mapLines(Array.isArray(parsedRetry?.lines) ? parsedRetry.lines : Array.isArray(parsedRetry) ? parsedRetry : []);
    return retryLines.length >= mapped.length ? retryLines : mapped;
  }

  async function generateActsBatchWithAi(
    actIndices: number[],
    experts: MatchTvExpertProfile[],
    refereeExpert: MatchTvExpertProfile,
    snap: ReturnType<typeof collectStudioSnapshot>,
    predictions: MatchTvExpertPrediction[],
    settledPrev: MatchTvEpisode["settledPrevSummary"],
    theme: MatchTvThemeSpec,
    slotMeta: EpisodeSlotMeta,
    priorTailLines: Array<{ speakerName: string; text: string }> = []
  ): Promise<Record<number, any[]>> {
    if (actIndices.length === 1) {
      const idx = actIndices[0];
      return { [idx]: await generateActWithAi(idx, experts, refereeExpert, snap, predictions, settledPrev, theme, slotMeta, priorTailLines) };
    }

    const allCast = [...experts, refereeExpert];
    const castProfiles = allCast
      .map((p) => `- ${p.id} (${p.name}): ${p.specialty}. Манера речи и характер: ${p.speechStyle}`)
      .join("\n");

    const specs = actIndices.map((idx) => ({
      idx,
      key: `act_${idx + 1}`,
      ...buildActPromptSpec(idx, experts, refereeExpert, snap, predictions, settledPrev, theme),
    }));

    const continuityNote = priorTailLines.length
      ? `\nКОНТЕКСТ ПЕРЕХОДА (последние реплики перед разделом act_${actIndices[0] + 1} — подхвати мысль без обрыва):\n${priorTailLines.map((x) => `${x.speakerName}: «${x.text}»`).join("\n")}\n`
      : "";

    const sys = `Ты — сценарист аналитической футбольной программы «${slotMeta.showBrand}» на канале «ТВ».
У экспертов НЕТ искусственных «ролей ведущего и гостей»: все участники студии (${experts.map((e) => e.shortName).join(", ")}) на равных ведут живую футбольную дискуссию, спорят и опираются на конкретные факты, а Сергей Лапочкин (бывший арбитр ФИФА) подключается для судейского разбора спорных моментов.
КЛЮЧЕВЫЕ ТРЕБОВАНИЯ:
1) Последовательное, связное общение БЕЗ ПЕРЕСКОКОВ: каждый следующий говорящий реагирует именно на предыдущую реплику (по имени, с аргументом или возражением), а переход между матчами и разделами всегда оформлен живой связкой.
2) Характерная речь каждого участника (эмоции Черданцева, наблюдательность и детали Шнякина, тренерская логика Писарева, сарказм и прямота Широкова, душевный нерв Ловчева или ТТД-напор Бубнова, спокойная арбитражная точность Лапочкина).
3) Разнообразная естественная длина реплик — от коротких острых реакций до содержательных абзацев (2–5 предложений).
4) Запрещено упоминать «Матч ТВ», подсчёт реплик, время/длительность эфира, коэффициенты и ставки. Отвечай строго в JSON.`;

    const prompt = `Напиши последовательный студийный диалог сразу для разделов ${actIndices.map((i) => i + 1).join(", ")} (из ${ACT_DEFS.length}) в одном JSON-ответе так, чтобы один раздел плавно перетекал в следующий.
Участники студии (используй ТОЛЬКО их speakerId):
${castProfiles}
${continuityNote}
${specs
  .map(
    (s) => `=== РАЗДЕЛ "${s.key}" (${s.idx + 1}/${ACT_DEFS.length}): «${s.aDef.title}» ===
Задача: ${s.tourInstruction}
Данные:
${JSON.stringify(s.contextObj)}`
  )
  .join("\n\n")}

Формат ответа (строго JSON):
{
  ${specs.map((s) => `"${s.key}": [ { "speakerId": "...", "text": "...", "topicTag": "...", "focusFixtureId": "...", "predictionId": "..." } ]`).join(",\n  ")}
}`;

    const validIds = new Set(allCast.map((e) => e.id));
    const mapLines = (actIdx: number, lines: any[]) => {
      const title = ACT_DEFS[actIdx].title;
      return (Array.isArray(lines) ? lines : [])
        .filter((l: any) => l && typeof l.text === "string" && l.text.trim().length > 10)
        .map((l: any, i: number) => ({
          speakerId: validIds.has(String(l.speakerId)) ? String(l.speakerId) : experts[i % experts.length].id,
          text: String(l.text).trim(),
          topicTag: String(l.topicTag || title).slice(0, 60),
          focusFixtureId: l.focusFixtureId ? String(l.focusFixtureId) : undefined,
          predictionId: l.predictionId ? String(l.predictionId) : undefined,
        }));
    };

    const parsed = await callMatchTvAi(sys, prompt, {
      json: true,
      task: `matchtv_show_acts_${actIndices.map((x) => x + 1).join("_")}`,
      max: 14000,
    });

    const result: Record<number, any[]> = {};
    let rollingTail = [...priorTailLines];
    for (const s of specs) {
      const candidate = parsed?.[s.key] || parsed?.[String(s.idx)] || parsed?.[String(s.idx + 1)];
      let mapped = mapLines(s.idx, candidate);
      if (mapped.length < 4) {
        mapped = await generateActWithAi(s.idx, experts, refereeExpert, snap, predictions, settledPrev, theme, slotMeta, rollingTail);
      }
      result[s.idx] = mapped;
      rollingTail = mapped.slice(-3).map((ln) => ({
        speakerName: EXPERT_MAP.get(ln.speakerId)?.name || ln.speakerId,
        text: ln.text,
      }));
    }
    return result;
  }

  /**
   * Рисует живописную и красочную АФИШУ ПРОГРАММЫ «ТВ» (строго БЕЗ спойлеров!):
   * с атмосферным артом стадиона/студии, реальными эмблемами клубов, цветами команд и световыми лучами.
   */
  async function renderShowPosterPng(episode: MatchTvEpisode): Promise<Buffer | undefined> {
    if (!ctx.renderSvgToPngBuffer) return undefined;
    const th = episode.theme;
    const roundTitle = episode.focusedRound?.displayTitle || "Минувший тур";
    const matchPairs = (episode.focusedRound?.matchPairs || []).slice(0, 4);
    const extraPairsCount = Math.max(0, (episode.focusedRound?.matchPairs?.length || 0) - matchPairs.length);
    const agenda = (episode.posterAgenda && episode.posterAgenda.length
      ? episode.posterAgenda
      : episode.acts.slice(0, 5).map((a, i) => `0${i + 1}. ${a.title}`)
    ).slice(0, 5);

    const bgArtworkUri = loadPosterArtworkDataUri(th.id, episode.slotType);
    const brandUpper = (episode.showBrand || (episode.slotType === "daytime" ? "ДНЕВНОЙ РАЗБОР" : "НОЧНОЙ РАЗБОР")).toUpperCase();

    const pairVisuals = await Promise.all(
      matchPairs.map(async (m) => {
        const homeLogo = ctx.resolveTeamLogoUri ? await ctx.resolveTeamLogoUri(m.homeId || m.homeName).catch(() => undefined) : undefined;
        const awayLogo = ctx.resolveTeamLogoUri ? await ctx.resolveTeamLogoUri(m.awayId || m.awayName).catch(() => undefined) : undefined;
        const hCol = ctx.getTeamColors ? ctx.getTeamColors(m.homeName) : { primary: th.accentPrimary, secondary: "#ffffff" };
        const aCol = ctx.getTeamColors ? ctx.getTeamColors(m.awayName) : { primary: th.accentSecondary, secondary: "#ffffff" };
        return { homeLogo, awayLogo, hCol, aCol };
      })
    );

    const castChips = episode.cast.slice(0, 6).map((c, idx) => {
      const x = 60 + idx * 182;
      const roleShort = c.badge;
      return `
        <g>
          <rect x="${x}" y="256" width="172" height="52" rx="10" fill="rgba(8,13,26,0.84)" stroke="rgba(255,255,255,0.18)" stroke-width="1"/>
          <rect x="${x + 12}" y="256" width="148" height="3" rx="1.5" fill="${c.accent}"/>
          <circle cx="${x + 25}" cy="283" r="15" fill="${c.accent}" fill-opacity="0.22"/>
          <circle cx="${x + 25}" cy="283" r="12.5" fill="${c.accent}"/>
          <text x="${x + 25}" y="287" text-anchor="middle" fill="#ffffff" font-size="10.5" font-weight="800" font-family="Liberation Sans">${ctx.esc(c.initials)}</text>
          <text x="${x + 45}" y="279" fill="#ffffff" font-size="13.5" font-weight="700" font-family="Liberation Sans">${ctx.esc(clampText(c.shortName, 14))}</text>
          <text x="${x + 45}" y="295" fill="#cbd5e1" font-size="10.5" font-weight="500" font-family="Liberation Sans">${ctx.esc(clampText(roleShort, 16))}</text>
        </g>
      `;
    }).join("");

    // Левая колонка афиши: КРАСОЧНЫЕ КАРТОЧКИ МАТЧЕЙ ТУРА С ЭМБЛЕМАМИ (БЕЗ СЧЁТА И СПОЙЛЕРОВ!)
    const matchAnnouncementCards = matchPairs.map((m, i) => {
      const y = 368 + i * 48;
      const vis = pairVisuals[i];
      const hName = clampText(m.homeName, 14);
      const aName = clampText(m.awayName, 14);
      const derbyGlow = m.derby ? `stroke="${th.accentSecondary}" stroke-width="1.6"` : `stroke="rgba(255,255,255,0.16)" stroke-width="1"`;
      return `
        <g>
          <rect x="60" y="${y}" width="530" height="42" rx="10" fill="rgba(8,14,28,0.86)" ${derbyGlow}/>
          <rect x="60" y="${y + 6}" width="4" height="30" rx="2" fill="${vis.hCol.primary}"/>
          <rect x="586" y="${y + 6}" width="4" height="30" rx="2" fill="${vis.aCol.primary}"/>
          ${vis.homeLogo
            ? `<image href="${vis.homeLogo}" x="72" y="${y + 7}" width="28" height="28"/>`
            : `<circle cx="86" cy="${y + 21}" r="12" fill="${vis.hCol.primary}"/><text x="86" y="${y + 25}" text-anchor="middle" fill="#fff" font-size="10" font-weight="800" font-family="Liberation Sans">${ctx.esc(hName.slice(0, 2).toUpperCase())}</text>`
          }
          <text x="108" y="${y + 26}" fill="#ffffff" font-size="14" font-weight="700" font-family="Liberation Sans">${ctx.esc(hName)}</text>
          <rect x="299" y="${y + 10}" width="52" height="22" rx="6" fill="${m.derby ? th.accentPrimary : "rgba(255,255,255,0.10)"}"/>
          <text x="325" y="${y + 25}" text-anchor="middle" fill="${m.derby ? "#ffffff" : th.accentSecondary}" font-size="10.5" font-weight="800" font-family="JetBrains Mono">${m.derby ? "ДЕРБИ" : "VS"}</text>
          <text x="542" y="${y + 26}" text-anchor="end" fill="#ffffff" font-size="14" font-weight="700" font-family="Liberation Sans">${ctx.esc(aName)}</text>
          ${vis.awayLogo
            ? `<image href="${vis.awayLogo}" x="550" y="${y + 7}" width="28" height="28"/>`
            : `<circle cx="564" cy="${y + 21}" r="12" fill="${vis.aCol.primary}"/><text x="564" y="${y + 25}" text-anchor="middle" fill="#fff" font-size="10" font-weight="800" font-family="Liberation Sans">${ctx.esc(aName.slice(0, 2).toUpperCase())}</text>`
          }
        </g>
      `;
    }).join("");

    const extraPairsNote = extraPairsCount > 0
      ? `<text x="60" y="572" fill="#e2e8f0" font-size="12.5" font-weight="700" font-family="Liberation Sans">+ ещё ${extraPairsCount} матч(а) этого тура прозвучат в полном разборе студии</text>`
      : "";

    // Правая колонка афиши: ПРОГРАММА ВЫПУСКА (с нумерацией и цветовой полосой)
    const agendaRows = agenda.map((item, i) => {
      const y = 374 + i * 38;
      const cleanItem = clampText(stripPosterSpoilers(item).replace(/^0?\d+\.\s*/, ""), 46);
      const numLabel = `0${i + 1}`;
      return `
        <g>
          <rect x="626" y="${y}" width="500" height="32" rx="7" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.10)"/>
          <text x="640" y="${y + 21}" fill="${i % 2 === 0 ? th.accentSecondary : th.accentPrimary}" font-size="13" font-weight="800" font-family="JetBrains Mono">${numLabel}</text>
          <text x="668" y="${y + 21}" fill="#f1f5f9" font-size="13.5" font-weight="600" font-family="Liberation Sans">${ctx.esc(cleanItem)}</text>
        </g>
      `;
    }).join("");

    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${th.bgStart}"/>
      <stop offset="52%" stop-color="${th.bgMid}"/>
      <stop offset="100%" stop-color="${th.bgEnd}"/>
    </linearGradient>
    <linearGradient id="scrimV" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#060913" stop-opacity="0.58"/>
      <stop offset="42%" stop-color="#070d1c" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#050811" stop-opacity="0.78"/>
    </linearGradient>
    <linearGradient id="scrimH" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.bgStart}" stop-opacity="0.62"/>
      <stop offset="52%" stop-color="${th.bgMid}" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="${th.bgEnd}" stop-opacity="0.46"/>
    </linearGradient>
    <linearGradient id="accentBar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.accentPrimary}"/>
      <stop offset="55%" stop-color="${th.accentSecondary}"/>
      <stop offset="100%" stop-color="${th.accentPrimary}"/>
    </linearGradient>
    <linearGradient id="streakGlow" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${th.accentPrimary}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${th.accentSecondary}" stop-opacity="0.02"/>
    </linearGradient>
  </defs>

  <!-- Базовый глубокий градиент -->
  <rect width="1200" height="675" fill="url(#bg)"/>

  <!-- Живописный арт стадиона / ночной студии -->
  ${bgArtworkUri ? `<image href="${bgArtworkUri}" x="0" y="0" width="1200" height="675" preserveAspectRatio="xMidYMid slice"/>` : ""}

  <!-- Атмосферная broadcast-вуаль для идеального контраста текста -->
  <rect width="1200" height="675" fill="url(#scrimV)"/>
  <rect width="1200" height="675" fill="url(#scrimH)"/>

  <!-- Динамичные диагональные лучи телеэфира и контур поля -->
  <polygon points="790,0 1200,0 1200,320 640,0" fill="url(#streakGlow)"/>
  <polygon points="940,0 1010,0 740,675 670,675" fill="${th.accentSecondary}" opacity="0.06"/>
  <circle cx="1010" cy="240" r="170" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="2"/>
  <circle cx="1010" cy="240" r="8" fill="${th.accentSecondary}" opacity="0.28"/>

  <!-- Верхняя яркая световая линия -->
  <rect x="0" y="0" width="1200" height="7" fill="url(#accentBar)"/>

  <!-- Бродкаст-плашка канала + номер выпуска -->
  <rect x="60" y="30" width="240" height="36" rx="7" fill="url(#accentBar)"/>
  <text x="180" y="53" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="800" font-family="Liberation Sans">ТВ · АФИША ПРОГРАММЫ</text>

  <rect x="312" y="30" width="210" height="36" rx="7" fill="rgba(8,14,28,0.82)" stroke="${th.accentSecondary}" stroke-width="1.6"/>
  <text x="417" y="53" text-anchor="middle" fill="#fde047" font-size="14" font-weight="800" font-family="Liberation Sans">СТУДИЙНЫЙ ЭФИР</text>

  <text x="1140" y="53" text-anchor="end" fill="#f8fafc" font-size="15.5" font-weight="700" font-family="Liberation Sans">ВЫПУСК №${episode.episodeNumber} · ${ctx.esc(episode.dateLabelRu)}</text>

  <!-- Заголовок шоу с объёмной тенью -->
  <text x="60" y="98" fill="${th.accentSecondary}" font-size="13.5" font-weight="800" font-family="Liberation Sans">${ctx.esc(clampText(stripPosterSpoilers(th.tagline), 74))}</text>
  <text x="62" y="150" fill="#000000" fill-opacity="0.55" font-size="46" font-weight="800" font-family="Liberation Sans">${ctx.esc(brandUpper)}</text>
  <text x="60" y="147" fill="#ffffff" font-size="46" font-weight="800" font-family="Liberation Sans">${ctx.esc(brandUpper)}</text>

  <rect x="60" y="164" width="1080" height="2" fill="url(#accentBar)" opacity="0.65"/>
  <text x="60" y="194" fill="#fde047" font-size="21" font-weight="800" font-family="Liberation Sans">${ctx.esc(clampText(stripPosterSpoilers(th.dedicationTitle), 68))}</text>
  <text x="60" y="220" fill="#e2e8f0" font-size="15" font-weight="500" font-family="Liberation Sans">${ctx.esc(clampText(stripPosterSpoilers(th.dedicationSubtitle), 92))}</text>
  <text x="60" y="244" fill="${th.accentPrimary}" font-size="12.5" font-weight="800" font-family="Liberation Sans">СОСТАВ СТУДИИ · ${ctx.esc(roundTitle.toUpperCase())}</text>

  ${castChips}

  <!-- Левая секция: пары тура -->
  <text x="60" y="349" fill="#fde047" font-size="13.5" font-weight="800" font-family="Liberation Sans">МАТЧИ ТУРА В РАЗБОРЕ (${episode.focusedRound?.playedCount || matchPairs.length})</text>
  ${matchAnnouncementCards || `<rect x="60" y="368" width="530" height="44" rx="10" fill="rgba(8,14,28,0.84)" stroke="rgba(255,255,255,0.16)"/><text x="80" y="395" fill="#e2e8f0" font-size="14" font-weight="600" font-family="Liberation Sans">Большой разбор всех игр, ярких эпизодов и раскладов тура</text>`}
  ${extraPairsNote}

  <!-- Правая секция: стеклянная карточка программы -->
  <rect x="610" y="330" width="532" height="244" rx="12" fill="rgba(6,10,22,0.80)" stroke="${th.accentPrimary}" stroke-opacity="0.45" stroke-width="1.3"/>
  <text x="626" y="355" fill="#ffffff" font-size="13.5" font-weight="800" font-family="Liberation Sans">В ПРОГРАММЕ ВЫПУСКА · ${episode.acts.length || 5} РАЗДЕЛОВ</text>
  ${agendaRows}

  <!-- Нижний эфирный баннер -->
  <rect x="60" y="590" width="1080" height="54" rx="11" fill="rgba(6,10,22,0.92)" stroke="url(#accentBar)" stroke-width="1.5"/>
  <rect x="60" y="590" width="8" height="54" rx="4" fill="${th.accentPrimary}"/>
  <text x="86" y="623" fill="#ffffff" font-size="16" font-weight="700" font-family="Liberation Sans">ПОЛНЫЙ РАЗБОР ТУРА · КЛЮЧЕВЫЕ МОМЕНТЫ И ПРОГНОЗЫ ЭКСПЕРТОВ БЕЗ СПОЙЛЕРОВ</text>
</svg>`;

    return await ctx.renderSvgToPngBuffer(svg, 1800);
  }

  function buildPosterPreviewTelegramHtml(episode: MatchTvEpisode): string {
    const roundTitle = episode.focusedRound?.displayTitle || "сыгранного тура";
    const brandName = episode.showBrand || (episode.slotType === "daytime" ? "Дневной разбор" : "Ночной разбор");
    const lines: string[] = [
      `🎬 <b>АФИША ПРОГРАММЫ «ТВ» (Выпуск №${episode.episodeNumber})</b>`,
      `📺 <b>«${ctx.esc(brandName)}»: ${ctx.esc(stripPosterSpoilers(episode.theme.dedicationTitle))}</b>`,
      `<i>${ctx.esc(stripPosterSpoilers(episode.theme.dedicationSubtitle))}</i>`,
      "",
      `🏆 <b>Тур в разборе:</b> ${ctx.esc(roundTitle)} (${episode.focusedRound?.playedCount || 0} матчей)`,
      `🎙 <b>В студии:</b> ${ctx.esc(episode.cast.map((c) => c.name).join(", "))}`,
      "",
      `📌 <b>В программе выпуска (без спойлеров):</b>`,
    ];
    for (const ag of (episode.posterAgenda || []).slice(0, 5)) {
      lines.push(`• ${ctx.esc(stripPosterSpoilers(ag))}`);
    }
    if (episode.focusedRound?.matchPairs?.length) {
      lines.push("", `⚽ <b>Пары тура в разборе:</b>`);
      for (const mp of episode.focusedRound.matchPairs.slice(0, 6)) {
        lines.push(`• ${ctx.esc(mp.homeName)} — ${ctx.esc(mp.awayName)}`);
      }
    }
    if (episode.todayMatchesPreview.length) {
      lines.push("", `📅 <b>Анонс ближайших игр (${ctx.esc(episode.upcomingRoundTitle || "следующий тур")}):</b>`);
      for (const m of episode.todayMatchesPreview.slice(0, 4)) {
        lines.push(`• ${ctx.esc(m.pair)} (${ctx.esc(m.compLabel)} · ${ctx.esc(m.time)})`);
      }
    }
    const siteUrl = String(ctx.getDb()?.settings?.siteUrl || "").trim().replace(/\/+$/, "");
    if (siteUrl) {
      lines.push("", `📺 Студия «ТВ»: ${ctx.esc(siteUrl)}/#/tv`);
    }
    return lines.join("\n").trim();
  }

  function buildActTelegramHtml(episode: MatchTvEpisode, actIndex: number): string {
    const act = episode.acts[actIndex];
    const totalActs = episode.acts.length || ACT_DEFS.length;
    const lines = episode.lines.filter((l) => l.actIndex === actIndex);
    const brandUpper = (episode.showBrand || (episode.slotType === "daytime" ? "Дневной разбор" : "Ночной разбор")).toUpperCase();
    const out: string[] = [
      `📺 <b>ТВ · «${ctx.esc(brandUpper)}» (Выпуск №${episode.episodeNumber})</b>`,
      `🎬 <b>Раздел ${actIndex + 1}/${totalActs}: ${ctx.esc(act?.title || "")}</b>`,
      "",
    ];
    const step = lines.length > 12 ? 2 : 1;
    for (let i = 0; i < lines.length; i += step) {
      const ln = lines[i];
      out.push(`🎙 <b>${ctx.esc(ln.speakerName)}:</b> «${ctx.esc(ln.text)}»`);
    }
    if (actIndex === totalActs - 1 && episode.predictions.length) {
      out.push("", `🔮 <b>Предположения и прогнозы счёта на тур:</b>`);
      for (const p of episode.predictions) {
        out.push(`• <b>${ctx.esc(p.expertName)}:</b> ${ctx.esc(p.homeName)} — ${ctx.esc(p.awayName)} → <b>${ctx.esc(p.predictedScore)}</b> (${ctx.esc(p.scenarioTitle)})`);
      }
    }
    const siteUrl = String(ctx.getDb()?.settings?.siteUrl || "").trim().replace(/\/+$/, "");
    if (siteUrl) {
      out.push("", `🔴 Полная стенограмма выпуска: ${ctx.esc(siteUrl)}/#/tv`);
    }
    return out.join("\n").trim();
  }

  async function deliverPoster0001ToTelegram(episode: MatchTvEpisode) {
    if (process.env.NODE_ENV === "test") return;
    if (ctx.isTelegramNightlyShowEnabled && !ctx.isTelegramNightlyShowEnabled()) return;
    if (!ctx.deliverShowToTelegram) return;

    const brandName = episode.showBrand || (episode.slotType === "daytime" ? "Дневной разбор" : "Ночной разбор");
    const poster = await renderShowPosterPng(episode).catch(() => undefined);
    const html = buildPosterPreviewTelegramHtml(episode);
    await ctx.deliverShowToTelegram({
      episode,
      posterBuffer: poster,
      kind: episode.slotType === "daytime" ? "daytime_show_poster" : "nightly_show_poster_0001",
      textHtml: html,
      captionHtml: `🎬 <b>АФИША ПРОГРАММЫ «ТВ»</b> — «${ctx.esc(brandName)}» №${episode.episodeNumber} (${ctx.esc(episode.focusedRound?.displayTitle || "Разбор тура")})`,
    });
  }

  function scheduleTelegramPacedBroadcast0005(episode: MatchTvEpisode) {
    if (process.env.NODE_ENV === "test") return;
    if (ctx.isTelegramNightlyShowEnabled && !ctx.isTelegramNightlyShowEnabled()) return;
    if (!ctx.deliverShowToTelegram) return;

    for (const t of activeTelegramTimers) clearTimeout(t);
    activeTelegramTimers = [];

    const startMsg = [
      `🔴 <b>В ЭФИРЕ «ТВ» — СТАРТ ПРОГРАММЫ!</b>`,
      `📺 <b>${ctx.esc(episode.title)}</b>`,
      `✨ ${ctx.esc(episode.theme.dedicationTitle)}`,
    ].join("\n");

    void ctx.deliverShowToTelegram({
      episode,
      kind: episode.slotType === "daytime" ? "daytime_show_start" : "nightly_show_start_0005",
      textHtml: startMsg,
    });

    for (let aIdx = 0; aIdx < episode.acts.length; aIdx++) {
      const act = episode.acts[aIdx];
      const delayMs = aIdx === 0 ? 10_000 : Math.max(25_000, Math.round(act.startSec * 1000));
      const timer = setTimeout(() => {
        if (ctx.isTelegramNightlyShowEnabled && !ctx.isTelegramNightlyShowEnabled()) return;
        const html = buildActTelegramHtml(episode, aIdx);
        void ctx.deliverShowToTelegram?.({
          episode,
          actIndex: aIdx,
          kind: `nightly_show_act_${aIdx + 1}`,
          textHtml: html,
        });
      }, delayMs);
      timer.unref?.();
      activeTelegramTimers.push(timer);
    }
  }

  async function generateEpisode(opts?: {
    dateStr?: string;
    roundKey?: string;
    slotType?: "midnight" | "daytime";
    posterHHMM?: string;
    plannedAirAt?: number;
    force?: boolean;
    useAi?: boolean;
    requireAi?: boolean;
    airLive?: boolean;
    publishPosterTelegram?: boolean;
    publishShowTelegram?: boolean;
  }): Promise<MatchTvEpisode> {
    if (generationInflight && !opts?.force) return generationInflight;

    const task = (async () => {
      const store = ensureStore();
      const msk = ctx.nowMskParts();
      const dateStr = opts?.dateStr && /^\d{4}-\d{2}-\d{2}$/.test(opts.dateStr)
        ? opts.dateStr
        : msk.dateStr;
      const slotType: "midnight" | "daytime" = opts?.slotType === "daytime" ? "daytime" : "midnight";
      const lead = store.scheduleConfig.posterLeadMinutes || 4;
      const defaultDaytimePoster = `${String(msk.hour).padStart(2, "0")}:${String(msk.minute).padStart(2, "0")}`;
      const slotMeta = buildSlotMeta({
        slotType,
        posterHHMM: opts?.posterHHMM || (slotType === "daytime" ? defaultDaytimePoster : "00:01"),
        leadMinutes: lead,
      });

      if (!opts?.force) {
        const existing = store.episodes.find((ep) =>
          ep.dateStr === dateStr &&
          (opts?.roundKey ? ep.focusedRound?.roundKey === opts.roundKey : (ep.slotType || "midnight") === slotType)
        );
        if (existing) return existing;
      }

      const settledPrevSummary = settlePendingPredictions();
      const excludeKeys = !opts?.roundKey ? getReviewedRoundKeys() : undefined;
      const snap = collectStudioSnapshot(dateStr, opts?.roundKey, excludeKeys);
      const episodeNumber = (store.episodes[0]?.episodeNumber || 0) + 1;
      const episodeId = `mtv_${dateStr.replace(/-/g, "")}_${episodeNumber}`;
      const { host, experts, refereeExpert, cast } = buildDailyPanelCast();
      const baseThemeSpec = pickPaletteAndFallbackTheme(dateStr, episodeNumber, snap, slotMeta);

      const wantAi = opts?.useAi !== false;
      const hasKeys = ctx.hasLlmKeys();
      if (opts?.requireAi && wantAi && !hasKeys) {
        throw new Error("Не найден GEMINI_API_KEY. Добавьте рабочий ключ в Settings > Secrets или в настройках ИИ, чтобы сгенерировать выпуск.");
      }

      const useAi = wantAi && hasKeys;
      let themeSpec = baseThemeSpec;
      let predictions: MatchTvExpertPrediction[] = [];
      let aiActsCount = 0;
      const actsRawLines: any[][] = [];

      if (useAi) {
        try {
          await ctx.runWithAiCtx(24, async () => {
            const blueprint = await generateShowBlueprintWithAi(
              episodeId,
              episodeNumber,
              dateStr,
              host,
              experts,
              snap,
              baseThemeSpec,
              slotMeta
            );
            themeSpec = blueprint.themeSpec;
            predictions = blueprint.predictions;

            const batches = [[0, 1, 2], [3, 4]];
            let priorTailLines: Array<{ speakerName: string; text: string }> = [];
            for (const batch of batches) {
              const batchRes = await generateActsBatchWithAi(
                batch,
                experts,
                refereeExpert,
                snap,
                predictions,
                settledPrevSummary,
                themeSpec.theme,
                slotMeta,
                priorTailLines
              );
              for (const aIdx of batch) {
                const aiRes = batchRes[aIdx];
                if (aiRes && aiRes.length >= 4) {
                  actsRawLines[aIdx] = aiRes;
                  aiActsCount++;
                } else if (opts?.requireAi) {
                  throw new Error(`ИИ вернул слишком короткий сценарий для раздела ${aIdx + 1}/${ACT_DEFS.length}`);
                } else {
                  actsRawLines[aIdx] = buildDeterministicActLines(aIdx, experts, refereeExpert, snap, predictions, settledPrevSummary, themeSpec.theme, slotMeta);
                }
              }
              const lastActIdx = batch[batch.length - 1];
              const lastArr = actsRawLines[lastActIdx] || [];
              priorTailLines = lastArr.slice(-4).map((ln) => ({
                speakerName: EXPERT_MAP.get(ln.speakerId)?.name || ln.speakerId,
                text: ln.text,
              }));
            }
          });
        } catch (err: any) {
          if (opts?.requireAi) {
            throw err;
          }
          if (!predictions.length) {
            predictions = buildDeterministicPredictions(episodeId, dateStr, experts, snap);
          }
          for (let aIdx = 0; aIdx < ACT_DEFS.length; aIdx++) {
            if (!actsRawLines[aIdx] || !actsRawLines[aIdx].length) {
              actsRawLines[aIdx] = buildDeterministicActLines(aIdx, experts, refereeExpert, snap, predictions, settledPrevSummary, themeSpec.theme, slotMeta);
            }
          }
        }
      } else {
        predictions = buildDeterministicPredictions(episodeId, dateStr, experts, snap);
        for (let aIdx = 0; aIdx < ACT_DEFS.length; aIdx++) {
          actsRawLines[aIdx] = buildDeterministicActLines(aIdx, experts, refereeExpert, snap, predictions, settledPrevSummary, themeSpec.theme, slotMeta);
        }
      }

      const generatedBy: MatchTvEpisode["generatedBy"] =
        aiActsCount === ACT_DEFS.length ? "ai" : aiActsCount > 0 ? "hybrid" : "engine";

      const airStartedAt = opts?.airLive !== false ? Date.now() : 0;
      const posterPublishedAt = Date.now();
      const plannedAirAt = airStartedAt > 0
        ? 0
        : (opts?.plannedAirAt || (slotType === "midnight" ? mskTimeToEpoch(dateStr, "00:05") : posterPublishedAt + lead * 60_000));
      const episode = calibrateAndAssembleShow(
        actsRawLines,
        host,
        experts,
        cast,
        snap,
        predictions,
        settledPrevSummary,
        themeSpec,
        generatedBy,
        episodeId,
        episodeNumber,
        dateStr,
        airStartedAt,
        posterPublishedAt,
        slotMeta,
        plannedAirAt
      );

      store.episodes = [
        episode,
        ...store.episodes.filter((x) => x.id !== episode.id && !(x.dateStr === dateStr && x.focusedRound?.roundKey === episode.focusedRound?.roundKey)),
      ].slice(0, MAX_STORED_EPISODES);
      rebuildExpertStats();
      ctx.save();

      if (opts?.publishPosterTelegram) {
        await deliverPoster0001ToTelegram(episode);
      }
      if (opts?.publishShowTelegram && airStartedAt > 0) {
        scheduleTelegramPacedBroadcast0005(episode);
      }

      return episode;
    })();

    generationInflight = task;
    try {
      return await task;
    } finally {
      if (generationInflight === task) generationInflight = null;
    }
  }

  /**
   * Плановый запуск отложенных афиш (plannedAirAt) + расписание слотов:
   * - Ночной выпуск: 00:01 МСК (афиша) -> 00:05 МСК (эфир)
   * - Дополнительный дневной/вечерний выпуск (если в день 2 тура):
   *   либо сразу после 1-го тура дня, либо в заданное время secondSlotTime (например 18:00 МСК -> 18:04 МСК).
   */
  async function runDailyMidnightSequence(dateStr?: string, force = false): Promise<{ ok: boolean; stage: "poster_0001" | "show_0005" | "poster_daytime" | "show_daytime" | "idle"; episode?: MatchTvEpisode }> {
    const msk = ctx.nowMskParts();
    const targetDate = dateStr || msk.dateStr;
    const store = ensureStore();
    const nowMs = Date.now();
    const nowHHMM = `${String(msk.hour).padStart(2, "0")}:${String(msk.minute).padStart(2, "0")}`;

    // 1. Автозапуск любой ожидающей афиши, чьё время эфира (plannedAirAt) уже наступило
    for (const ep of store.episodes) {
      if (Number(ep.airStartedAt || 0) === 0 && Number(ep.plannedAirAt || 0) > 0 && nowMs >= Number(ep.plannedAirAt)) {
        ep.airStartedAt = nowMs;
        if (ep.slotType === "daytime") {
          store.lastDaytimeShowAirDate = ep.dateStr;
        } else {
          store.lastShowAirDate = ep.dateStr;
        }
        ctx.save();
        scheduleTelegramPacedBroadcast0005(ep);
        return { ok: true, stage: ep.slotType === "daytime" ? "show_daytime" : "show_0005", episode: ep };
      }
    }

    // 2. Второй (дневной/вечерний) выпуск дня при наличии 2 туров в один день
    const sc = store.scheduleConfig;
    const doubleInfo = detectDoubleRoundDay(targetDate);
    if (!force && sc.secondSlotMode !== "disabled" && doubleInfo.isDoubleRoundDay && nowHHMM >= sc.secondSlotTime) {
      const existingDayEp = store.episodes.find((e) => e.dateStr === targetDate && e.slotType === "daytime");
      if (store.lastDaytimePosterDate !== targetDate && !existingDayEp) {
        const reviewedKeys = getReviewedRoundKeys();
        const candidateRound = listPlayedRounds().find(
          (r) => !reviewedKeys.has(r.roundKey) && (r.isComplete || r.playedCount >= 2)
        );
        if (candidateRound) {
          const lead = sc.posterLeadMinutes || 4;
          const airHHMM = addMinutesToHHMM(sc.secondSlotTime, lead);
          const plannedAirAt = mskTimeToEpoch(targetDate, airHHMM);
          const shouldAirNow = nowMs >= plannedAirAt;
          const dayEp = await generateEpisode({
            dateStr: targetDate,
            roundKey: candidateRound.roundKey,
            slotType: "daytime",
            posterHHMM: sc.secondSlotTime,
            plannedAirAt,
            useAi: true,
            requireAi: false,
            airLive: shouldAirNow,
            publishPosterTelegram: true,
            publishShowTelegram: shouldAirNow,
          });
          store.lastDaytimePosterDate = targetDate;
          if (shouldAirNow) store.lastDaytimeShowAirDate = targetDate;
          ctx.save();
          return { ok: true, stage: shouldAirNow ? "show_daytime" : "poster_daytime", episode: dayEp };
        }
      }
    }

    // 3. Стандартный ночной слот 00:01 -> 00:05 МСК
    const after0001 = msk.hour > 0 || msk.minute >= 1;
    const after0005 = msk.hour > 0 || msk.minute >= 5;
    if (!force && !after0001) return { ok: true, stage: "idle" };

    let ep = store.episodes.find((e) => e.dateStr === targetDate && (e.slotType || "midnight") === "midnight");
    if (force || store.lastPosterDate !== targetDate || !ep) {
      ep = await generateEpisode({
        dateStr: targetDate,
        slotType: "midnight",
        posterHHMM: "00:01",
        plannedAirAt: mskTimeToEpoch(targetDate, "00:05"),
        force,
        useAi: true,
        requireAi: false,
        airLive: false,
        publishPosterTelegram: true,
        publishShowTelegram: false,
      });
      store.lastPosterDate = targetDate;
      ctx.save();
      if (!force && !after0005) {
        return { ok: true, stage: "poster_0001", episode: ep };
      }
    }

    if ((force || after0005) && ep && (force || store.lastShowAirDate !== targetDate || !ep.airStartedAt)) {
      store.lastShowAirDate = targetDate;
      ep.airStartedAt = Date.now();
      ctx.save();
      scheduleTelegramPacedBroadcast0005(ep);
      return { ok: true, stage: "show_0005", episode: ep };
    }

    return { ok: true, stage: "idle", episode: ep };
  }

  /**
   * Вызывается сразу после завершения очередного тура:
   * если в этот игровой день 2 тура и включён авто-режим второго слота,
   * 1-й завершившийся тур сразу получает дневной/вечерний выпуск (не дожидаясь 00:01),
   * а 2-й тур остаётся на плановый ночной выпуск в 00:01 МСК.
   */
  async function onRoundCompleted(finishedFixture: any): Promise<MatchTvEpisode | null> {
    if (process.env.NODE_ENV === "test" || !finishedFixture) return null;
    const comp = String(finishedFixture.comp || "").toLowerCase();
    if (!ALLOWED_TV_COMPS.has(comp)) return null;

    const store = ensureStore();
    if (store.scheduleConfig.secondSlotMode !== "auto_on_round_or_time") return null;

    const msk = ctx.nowMskParts();
    const targetDate = msk.dateStr;
    if (store.lastDaytimePosterDate === targetDate) return null;
    if (store.episodes.some((e) => e.dateStr === targetDate && e.slotType === "daytime")) return null;

    const doubleInfo = detectDoubleRoundDay(targetDate);
    if (!doubleInfo.isDoubleRoundDay) return null;

    const rk = buildRoundKey(finishedFixture);
    const reviewed = getReviewedRoundKeys();
    if (reviewed.has(rk)) return null;

    // Если в этот день ещё остались другие матчи/туры (или уже 2+ неразобранных завершённых тура),
    // этот завершившийся тур берём в дневной/вечерний слот сейчас, чтобы не ждать 00:01!
    const hasSecondTourForMidnight = doubleInfo.hasRemainingToday || doubleInfo.unreviewedCompleteTodayCount >= 2;
    if (!hasSecondTourForMidnight) return null;

    const posterHHMM = `${String(msk.hour).padStart(2, "0")}:${String(msk.minute).padStart(2, "0")}`;
    // Если уже глубокая ночь около полуночи (00:00..00:10), не дублируем 00:01 ночной выпуск
    if (msk.hour === 0 && msk.minute <= 15) return null;

    const lead = store.scheduleConfig.posterLeadMinutes || 4;
    const plannedAirAt = Date.now() + lead * 60_000;
    store.lastDaytimePosterDate = targetDate;
    ctx.save();

    const ep = await generateEpisode({
      dateStr: targetDate,
      roundKey: rk,
      slotType: "daytime",
      posterHHMM,
      plannedAirAt,
      useAi: true,
      requireAi: false,
      airLive: false,
      publishPosterTelegram: true,
      publishShowTelegram: false,
    });
    return ep;
  }

  function getLiveStateSummary() {
    const store = ensureStore();
    const latest = store.episodes[0] || null;
    if (!latest) return { active: false, posterPending: false, hasEpisode: false };

    const now = Date.now();
    const started = Number(latest.airStartedAt || 0);
    const posterPending = started === 0;
    const elapsedSec = started > 0 ? Math.max(0, Math.floor((now - started) / 1000)) : latest.durationSec;
    const isLive = started > 0 && elapsedSec < latest.durationSec;
    const curLine = isLive
      ? latest.lines.find((l) => elapsedSec >= l.startSec && elapsedSec < l.endSec) || latest.lines[latest.lines.length - 1]
      : null;

    return {
      active: isLive,
      posterPending,
      hasEpisode: true,
      episodeId: latest.id,
      episodeNumber: latest.episodeNumber,
      slotType: latest.slotType || "midnight",
      showBrand: latest.showBrand || "Ночной разбор",
      posterTimeLabel: latest.posterTimeLabel || "00:01 МСК",
      scheduledStartLabel: latest.scheduledStartLabel || "00:05 МСК",
      title: latest.title,
      dedicationTitle: latest.theme?.dedicationTitle || "",
      focusedRoundTitle: latest.focusedRound?.displayTitle || "",
      generatedBy: latest.generatedBy,
      dateStr: latest.dateStr,
      dateLabelRu: latest.dateLabelRu,
      airStartedAt: latest.airStartedAt,
      durationSec: latest.durationSec,
      replicaCount: latest.replicaCount,
      elapsedSec: isLive ? elapsedSec : latest.durationSec,
      currentSpeaker: curLine?.speakerName || null,
      currentActTitle: curLine?.actTitle || null,
      predictionsCount: latest.predictions?.length || 0,
    };
  }

  async function buildTelegramPreviewPackage(dateStr?: string) {
    const store = ensureStore();
    const targetDate = dateStr || ctx.nowMskParts().dateStr;
    let ep = store.episodes.find((e) => e.dateStr === targetDate) || store.episodes[0];
    if (!ep) {
      ep = await generateEpisode({
        dateStr: targetDate,
        useAi: ctx.hasLlmKeys(),
        requireAi: false,
        airLive: false,
      });
    }
    const brandName = ep.showBrand || (ep.slotType === "daytime" ? "Дневной разбор" : "Ночной разбор");
    const photoBuffer = (await renderShowPosterPng(ep).catch(() => undefined)) || Buffer.alloc(0);
    const html = buildPosterPreviewTelegramHtml(ep);
    return {
      title: `Афиша · ${ep.title}`,
      subtitle: ep.theme.dedicationTitle,
      text: html,
      caption: `🎬 <b>АФИША ПРОГРАММЫ «ТВ»</b> — «${ctx.esc(brandName)}» №${ep.episodeNumber}`,
      photoBuffer,
      episode: ep,
    };
  }

  function nextTimesCountdown(): {
    nextPosterSec: number;
    nextShowSec: number;
    nextSlotLabel: string;
    nextPosterTimeLabel: string;
    nextShowTimeLabel: string;
  } {
    const store = ensureStore();
    const sc = store.scheduleConfig;
    const mskNowParts = ctx.nowMskParts();
    const doubleInfo = detectDoubleRoundDay(mskNowParts.dateStr);
    const now = Date.now();
    const mskNow = new Date(now + 3 * 3600_000);

    const next0001 = new Date(mskNow);
    next0001.setUTCHours(0, 1, 0, 0);
    if (next0001.getTime() <= mskNow.getTime()) next0001.setUTCDate(next0001.getUTCDate() + 1);

    const next0005 = new Date(mskNow);
    next0005.setUTCHours(0, 5, 0, 0);
    if (next0005.getTime() <= mskNow.getTime()) next0005.setUTCDate(next0005.getUTCDate() + 1);

    if (
      sc.secondSlotMode !== "disabled" &&
      doubleInfo.isDoubleRoundDay &&
      store.lastDaytimePosterDate !== mskNowParts.dateStr
    ) {
      const lead = sc.posterLeadMinutes || 4;
      const dayAirHHMM = addMinutesToHHMM(sc.secondSlotTime, lead);
      const dayPosterEpoch = mskTimeToEpoch(mskNowParts.dateStr, sc.secondSlotTime);
      const dayAirEpoch = mskTimeToEpoch(mskNowParts.dateStr, dayAirHHMM);
      if (dayAirEpoch > now && dayPosterEpoch < next0001.getTime()) {
        return {
          nextPosterSec: Math.max(0, Math.round((dayPosterEpoch - now) / 1000)),
          nextShowSec: Math.max(0, Math.round((dayAirEpoch - now) / 1000)),
          nextSlotLabel: "2-й выпуск дня",
          nextPosterTimeLabel: `${sc.secondSlotTime} МСК`,
          nextShowTimeLabel: `${dayAirHHMM} МСК`,
        };
      }
    }

    return {
      nextPosterSec: Math.max(0, Math.round((next0001.getTime() - mskNow.getTime()) / 1000)),
      nextShowSec: Math.max(0, Math.round((next0005.getTime() - mskNow.getTime()) / 1000)),
      nextSlotLabel: "Ночной разбор",
      nextPosterTimeLabel: "00:01 МСК",
      nextShowTimeLabel: "00:05 МСК",
    };
  }

  function getAvailablePlayedRoundsPayload() {
    return listPlayedRounds().slice(0, 25).map((r) => ({
      roundKey: r.roundKey,
      comp: r.comp,
      compLabel: r.compLabel,
      roundLabel: r.roundLabel,
      displayTitle: r.displayTitle,
      playedCount: r.playedCount,
      totalInRound: r.totalInRound,
      isComplete: r.isComplete,
      latestDate: r.latestDate,
      matchPairs: r.matchPairs,
    }));
  }

  function enrichEpisodeForClient(ep: MatchTvEpisode) {
    const enrichedCast = (ep.cast || []).map((c: any) => {
      const prof = EXPERT_MAP.get(c.id);
      return prof
        ? { ...prof, ...c, avatarUrl: c.avatarUrl || prof.avatarUrl, speechStyle: c.speechStyle || prof.speechStyle, poolKind: c.poolKind || prof.poolKind }
        : c;
    });
    return {
      ...ep,
      cast: enrichedCast,
      artworkUrl: ep.artworkUrl || resolvePosterArtworkInfo(ep.theme?.id, ep.slotType).publicUrl,
    };
  }

  function registerRoutes(app: Express) {
    app.get("/api/tv/current", (_req: Request, res: Response) => {
      settlePendingPredictions();
      const store = ensureStore();
      const msk = ctx.nowMskParts();
      const latest = store.episodes[0] || null;
      const archiveMeta = store.episodes.slice(0, MAX_STORED_EPISODES).map((ep) => ({
        id: ep.id,
        episodeNumber: ep.episodeNumber,
        dateStr: ep.dateStr,
        dateLabelRu: ep.dateLabelRu,
        slotType: ep.slotType || "midnight",
        showBrand: ep.showBrand || "Ночной разбор",
        posterTimeLabel: ep.posterTimeLabel || "00:01 МСК",
        scheduledStartLabel: ep.scheduledStartLabel || "00:05 МСК",
        title: ep.title,
        dedicationTitle: ep.theme?.dedicationTitle || "",
        dedicationSubtitle: ep.theme?.dedicationSubtitle || "",
        posterPreviewText: ep.posterPreviewText || "",
        focusedRoundTitle: ep.focusedRound?.displayTitle || ep.snapshotMeta?.focusedRoundTitle || "",
        predictionsCount: ep.predictions?.length || 0,
        generatedBy: ep.generatedBy,
        airStartedAt: ep.airStartedAt,
        castNames: (ep.cast || []).map((c) => c.shortName),
        castProfiles: (ep.cast || []).map((c: any) => {
          const prof = EXPERT_MAP.get(c.id);
          return {
            id: c.id,
            name: prof?.name || c.name,
            shortName: prof?.shortName || c.shortName,
            avatarUrl: prof?.avatarUrl || c.avatarUrl || "",
            accent: prof?.accent || c.accent || "#1b5c3f",
            initials: prof?.initials || c.initials || "ТВ",
            poolKind: prof?.poolKind || c.poolKind,
          };
        }),
      }));
      const leaderboard = Object.values(store.expertStats || {})
        .filter((row: any) => EXPERT_MAP.has(row.expertId))
        .sort(
          (a: any, b: any) => b.points - a.points || b.exactHits - a.exactHits || b.accuracyPct - a.accuracyPct
        );
      const cds = nextTimesCountdown();
      const enrichedLatest = latest ? enrichEpisodeForClient(latest) : null;
      res.json({
        ok: 1,
        serverNow: Date.now(),
        mskNow: msk,
        nextPosterInSec: cds.nextPosterSec,
        nextShowInSec: cds.nextShowSec,
        nextSlotLabel: cds.nextSlotLabel,
        nextPosterTimeLabel: cds.nextPosterTimeLabel,
        nextShowTimeLabel: cds.nextShowTimeLabel,
        scheduleConfig: store.scheduleConfig,
        doubleRoundInfo: detectDoubleRoundDay(msk.dateStr),
        hasAiKey: ctx.hasLlmKeys(),
        liveState: getLiveStateSummary(),
        episode: enrichedLatest,
        availablePlayedRounds: getAvailablePlayedRoundsPayload(),
        archiveMeta,
        expertLeaderboard: leaderboard,
        expertsCatalog: MATCHTV_EXPERTS,
      });
    });

    app.post("/api/admin/tv/schedule", ctx.admin, (req: Request, res: Response) => {
      const store = ensureStore();
      const modeRaw = String(req.body?.secondSlotMode || store.scheduleConfig.secondSlotMode);
      const secondSlotMode: MatchTvScheduleConfig["secondSlotMode"] =
        ["auto_on_round_or_time", "fixed_time", "disabled"].includes(modeRaw)
          ? (modeRaw as MatchTvScheduleConfig["secondSlotMode"])
          : "auto_on_round_or_time";
      const secondSlotTime = normalizeHHMM(req.body?.secondSlotTime, store.scheduleConfig.secondSlotTime || "18:00");
      const posterLeadMinutes = Math.max(1, Math.min(30, Number(req.body?.posterLeadMinutes ?? store.scheduleConfig.posterLeadMinutes ?? 4)));
      store.scheduleConfig = {
        secondSlotMode,
        secondSlotTime,
        posterLeadMinutes,
      };
      ctx.save();
      res.json({
        ok: 1,
        scheduleConfig: store.scheduleConfig,
        message: secondSlotMode === "disabled"
          ? "Дополнительный слот отключён — выпуски выходят только в основном слоте."
          : `График сохранён: доп. выпуск при 2 турах в день — ${secondSlotTime} МСК (${secondSlotMode === "auto_on_round_or_time" ? "или сразу после 1-го тура" : "строго по времени"}).`,
      });
    });

    app.get("/api/tv/poster/:id.png", async (req: Request, res: Response) => {
      const store = ensureStore();
      const ep = store.episodes.find((x) => x.id === req.params.id) || store.episodes[0];
      if (!ep) return res.status(404).send("Not found");
      const buf = await renderShowPosterPng(ep).catch(() => undefined);
      if (!buf || !buf.length) return res.status(404).send("Poster unavailable");
      res.setHeader("Content-Type", "image/png");
      res.setHeader("Cache-Control", "public, max-age=60");
      res.send(buf);
    });

    app.get("/api/tv/episodes/:id", (req: Request, res: Response) => {
      settlePendingPredictions();
      const store = ensureStore();
      const ep = store.episodes.find((x) => x.id === req.params.id);
      if (!ep) return ctx.fail(res, "Выпуск телепрограммы не найден", 404);
      res.json({
        ok: 1,
        serverNow: Date.now(),
        episode: enrichEpisodeForClient(ep),
      });
    });

    app.post("/api/admin/tv/generate", ctx.admin, async (req: Request, res: Response) => {
      try {
        const store = ensureStore();
        const msk = ctx.nowMskParts();
        const mode = String(req.body?.mode || "launch");
        const useAi = req.body?.useAi !== false;
        const publishTelegram = Boolean(req.body?.publishTelegram);
        const slotType: "midnight" | "daytime" = req.body?.slotType === "daytime" ? "daytime" : "midnight";
        const roundKey = typeof req.body?.roundKey === "string" && req.body.roundKey.trim()
          ? req.body.roundKey.trim()
          : undefined;
        const dateStr = typeof req.body?.dateStr === "string" && /^\d{4}-\d{2}-\d{2}$/.test(req.body.dateStr)
          ? req.body.dateStr
          : msk.dateStr;

        const nowHHMM = `${String(msk.hour).padStart(2, "0")}:${String(msk.minute).padStart(2, "0")}`;
        const posterHHMM = slotType === "daytime"
          ? normalizeHHMM(req.body?.posterTime || nowHHMM, store.scheduleConfig.secondSlotTime || "18:00")
          : "00:01";
        const airLive = mode !== "poster_only" && req.body?.airLive !== false;
        const lead = store.scheduleConfig.posterLeadMinutes || 4;
        const plannedAirAt = slotType === "daytime"
          ? Date.now() + lead * 60_000
          : mskTimeToEpoch(dateStr, "00:05");

        const ep = await generateEpisode({
          dateStr,
          roundKey,
          slotType,
          posterHHMM,
          plannedAirAt,
          force: true,
          useAi,
          requireAi: useAi,
          airLive,
          publishPosterTelegram: publishTelegram,
          publishShowTelegram: publishTelegram && airLive,
        });
        if (slotType === "daytime" && mode === "poster_only") {
          store.lastDaytimePosterDate = dateStr;
          ctx.save();
        }
        const roundNote = ep.focusedRound?.displayTitle ? ` · ${ep.focusedRound.displayTitle}` : "";
        res.json({
          ok: 1,
          episode: ep,
          message: mode === "poster_only"
            ? `ИИ-афиша выпуска №${ep.episodeNumber}${roundNote} сформирована${publishTelegram ? " и отправлена в ТВ" : ""}! Эфир готов к запуску.`
            : `Выпуск №${ep.episodeNumber}${roundNote} (${ep.generatedBy === "ai" ? "ИИ" : "гибрид"}) запущен в эфир!`,
        });
      } catch (e: any) {
        ctx.fail(res, e?.message || "Ошибка генерации выпуска ТВ", Number(e?.status) || 400);
      }
    });

    app.post("/api/admin/tv/replay-live", ctx.admin, (req: Request, res: Response) => {
      const store = ensureStore();
      const targetId = String(req.body?.episodeId || "");
      const ep = targetId ? store.episodes.find((x) => x.id === targetId) : store.episodes[0];
      if (!ep) return ctx.fail(res, "Выпуск не найден", 404);
      ep.airStartedAt = Date.now();
      store.episodes = [ep, ...store.episodes.filter((x) => x.id !== ep.id)];
      ctx.save();
      if (req.body?.publishTelegram) {
        scheduleTelegramPacedBroadcast0005(ep);
      }
      res.json({
        ok: 1,
        episode: ep,
        message: `Эфир выпуска №${ep.episodeNumber} запущен!`,
      });
    });
  }

  return {
    registerRoutes,
    generateEpisode,
    runDaily0001Show: runDailyMidnightSequence,
    onRoundCompleted,
    getLiveStateSummary,
    buildTelegramPreviewPackage,
    settlePendingBets: settlePendingPredictions,
  };
}

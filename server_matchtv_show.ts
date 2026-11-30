import type { Express, Request, Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

export interface MatchTvExpertProfile {
  id: string;
  name: string;
  shortName: string;
  isHost?: boolean;
  roleTitle: string;
  badge: string;
  specialty: string;
  bio: string;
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
    isHost: true,
    roleTitle: "Ведущий студии «Ночной разбор»",
    badge: "Ведущий",
    accent: "#b91c1c",
    initials: "ГЧ",
    specialty: "Большие афиши, нерв интриги и споры в прямом эфире",
    bio: "Ведёт главные ночные дискуссии на ТВ, сталкивает мнения экспертов и разбирает главную драматургию туров.",
    forecastStyle: "Ждёт ярких сценариев, волевых побед и эмоциональных концовок.",
  },
  {
    id: "shnyakin",
    name: "Дмитрий Шнякин",
    shortName: "Шнякин",
    isHost: true,
    roleTitle: "Ведущий и модератор сюжетов",
    badge: "Ведущий",
    accent: "#7c3aed",
    initials: "ДШ",
    specialty: "Истории игроков, скрытые серии и динамика дискуссии",
    bio: "Связывает сухие таблицы с человеческими сюжетами, карьерными поворотами и живыми деталями раздевалки.",
    forecastStyle: "Часто предсказывает голы конкретных лидеров и открытый футбол.",
  },
  {
    id: "mossakovsky",
    name: "Михаил Моссаковский",
    shortName: "Моссаковский",
    isHost: true,
    roleTitle: "Ведущий ночной аналитической студии",
    badge: "Ведущий",
    accent: "#0369a1",
    initials: "ММ",
    specialty: "Точная хронология, разбор моментов и новости клубов",
    bio: "Держит плотный темп эфира, проверяет прошлые прогнозы экспертов и вытаскивает главное из ключевых эпизодов.",
    forecastStyle: "Видит осторожные сценарии и плотную борьбу до финального свистка.",
  },
  {
    id: "genich",
    name: "Константин Генич",
    shortName: "Генич",
    roleTitle: "Эксперт, бывший футболист",
    badge: "Экс-игрок",
    accent: "#2563eb",
    initials: "КГ",
    specialty: "Игровые детали, биомеханика моментов, фланги и раздевалка",
    bio: "Читает каждый момент глазами футболиста: почему защитник не успел развернуть корпус, кто устал и где ошибся вратарь.",
    forecastStyle: "Прогнозирует результативные ничьи и победы за счёт тонуса в атаке (2:1, 1:1).",
  },
  {
    id: "arshavin",
    name: "Андрей Аршавин",
    shortName: "Аршавин",
    roleTitle: "Легенда сборной, звёздный эксперт",
    badge: "Легенда",
    accent: "#0284c7",
    initials: "АА",
    specialty: "Индивидуальное мастерство, атака, сборная России",
    bio: "Прямолинеен и ироничен, безжалостно разбирает технику в голевых моментах и смело называет будущих победителей.",
    forecastStyle: "Уверен в классе лидеров дома и часто ставит на уверенные победы 2:0 или 3:1.",
  },
  {
    id: "radimov",
    name: "Владислав Радимов",
    shortName: "Радимов",
    roleTitle: "Экс-капитан и тренер",
    badge: "Характер и режим",
    accent: "#dc2626",
    initials: "ВР",
    specialty: "Дисциплина, судейские эпизоды, самоотдача и работа тренеров",
    bio: "Жёстко оценивает ошибки обороны в ключевых моментах, характер команд и смелость тренерских замен.",
    forecastStyle: "Верит в низовые матчи на характере и вязкие сценарии вроде 1:0 или 0:0.",
  },
  {
    id: "krestinin",
    name: "Александр Крестинин",
    shortName: "Крестинин",
    roleTitle: "Тренер-тактик",
    badge: "Тренерский штаб",
    accent: "#0f766e",
    initials: "АК",
    specialty: "Схемы, прессинг, ФНЛ, Кубок России и перестроения",
    bio: "Глубоко разбирает структуру игры в РПЛ и Первой лиге, стандарты и переломные тактические перестановки.",
    forecastStyle: "Точно угадывает сценарии с одним-двумя голами и упорными концовками (1:0, 1:1).",
  },
  {
    id: "minin",
    name: "Станислав Минин",
    shortName: "Минин",
    roleTitle: "Тактический аналитик и статистик",
    badge: "Тактика и xG",
    accent: "#115e59",
    initials: "СМ",
    specialty: "Компактность блоков, качество моментов, опорная зона",
    bio: "Спокойно раскладывает сыгранные эпизоды на геометрию зон, прессинг и логику развития атак.",
    forecastStyle: "Строит прогноз от баланса обороны и атак, часто видит 2:1 или 1:1.",
  },
  {
    id: "mor",
    name: "Эдуард Мор",
    shortName: "Мор",
    roleTitle: "Эксперт по сценариям и трендам",
    badge: "Сценарии и тренды",
    accent: "#d97706",
    initials: "ЭМ",
    specialty: "Разбор серий, физика концовок, прогноз хода матчей",
    bio: "Оценивает вероятность голевых всплесков по сериям последних пяти туров и читает скрытые сценарии игр.",
    forecastStyle: "Любит смелые сценарии со сменой лидера и голевыми перестрелками (2:2, 3:2).",
  },
  {
    id: "zhuravel",
    name: "Тимур Журавель",
    shortName: "Журавель",
    roleTitle: "Репортёр и футбольный инсайдер",
    badge: "Инсайды и рынок",
    accent: "#0891b2",
    initials: "ТЖ",
    specialty: "Трансферы, слухи, атмосфера вокруг сборной и выездов",
    bio: "Приносит детали с бровки, перелётов, зарубежных интересов и внутренней кухни клубов.",
    forecastStyle: "Учитывает перелёты, погоду, эмоции и травмы перед стартовым свистком.",
  },
  {
    id: "denisov",
    name: "Кирилл Денисов",
    shortName: "Денисов",
    roleTitle: "Шеф-аналитик цифровой статистики",
    badge: "Цифры и серии",
    accent: "#1e40af",
    initials: "КД",
    specialty: "Бомбардиры, рейтинги игроков, карточки и сухие серии",
    bio: "Держит в студии все статистические ниточки: сухие минуты вратарей, проценты реализации и серии клубов.",
    forecastStyle: "Называет счёт строго по статистике забитых и пропущенных мячей.",
  },
  {
    id: "melamed",
    name: "Михаил Меламед",
    shortName: "Меламед",
    roleTitle: "Публицист и оппонент в студии",
    badge: "Дебаты и ирония",
    accent: "#9333ea",
    initials: "ММел",
    specialty: "Спорные моменты, судейство, острые прогнозы",
    bio: "Поддевает коллег за несбывшиеся прогнозы, разбирает судейские решения и ждёт неожиданных сенсаций.",
    forecastStyle: "Смело ставит на дерзкие сценарии в пользу андердогов (2:1, 1:2).",
  },
];

const EXPERT_MAP = new Map(MATCHTV_EXPERTS.map((x) => [x.id, x]));

const ACT_DEFS = [
  { actIndex: 0, title: "Открытие афиши и итоги прошлых прогнозов", subtitle: "Тема выпуска, проверка угаданных счётов и главный акцент ночи" },
  { actIndex: 1, title: "Полный разбор сыгранного тура", subtitle: "Все матчи выбранного тура, сюжеты игр, тактика и реакция тренеров" },
  { actIndex: 2, title: "Разбор моментов тура: голы, сейвы и VAR", subtitle: "Покадровый разбор ключевых эпизодов, карточек и переломных минут тура" },
  { actIndex: 3, title: "Турнирные таблицы, статистика и лидеры", subtitle: "Как тур изменил положение в РПЛ и ФНЛ, гонка бомбардиров и вратари" },
  { actIndex: 4, title: "Инсайды, трансферный рынок и Сборная России", subtitle: "Переходы, зарубежный интерес, реалии ФНЛ и подготовка сборных" },
  { actIndex: 5, title: "Разбор следующего тура и ближайших матчей", subtitle: "Тактика предстоящих пар, погода, выезды, усталость и ключевые дуэли" },
  { actIndex: 6, title: "Сценарии и прогнозы счёта на тур + итоги", subtitle: "Какой будет игра, с каким счётом закончится и закрытие эфира" },
];

const TARGET_MIN_REPLICAS = 70;
const TARGET_MAX_REPLICAS = 180;
const TARGET_MIN_SEC = 420;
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
      if (ex.isHost) continue;
      stats[ex.id] = {
        expertId: ex.id,
        expertName: ex.name,
        accent: ex.accent,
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
        if (!stats[p.expertId]) {
          const prof = EXPERT_MAP.get(p.expertId);
          stats[p.expertId] = {
            expertId: p.expertId,
            expertName: p.expertName,
            accent: prof?.accent || p.expertAccent || "#1b5c3f",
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
    savesCount: number;
    turningPoint: string;
    motm: string;
    motmRating: number | null;
    coachNote: string;
  } {
    const events: any[] = Array.isArray(m?.events) ? m.events : [];
    const keyMoments: string[] = [];
    const scorers: string[] = [];
    const cards: string[] = [];
    let savesCount = 0;
    let turningPoint = "";

    for (const ev of events) {
      const min = ev.min ?? ev.minute ?? "";
      const minTag = min !== "" ? `${min}'` : "";
      const type = String(ev.type || "").toLowerCase();
      const player = ev.playerName || ev.player || "";
      const teamName = ev.teamName || (ev.teamId ? ctx.tn(ev.teamId) : "");

      if (type === "goal" || type === "pen" || type === "penalty_goal" || type === "owngoal") {
        const label = `${minTag} ⚽ ${player || "Гол"}${ev.assistName ? ` (пас: ${ev.assistName})` : ""}${type === "pen" || type === "penalty_goal" ? " [пен.]" : ""}${teamName ? ` — ${teamName}` : ""}`;
        scorers.push(`${player || "Гол"} (${minTag})`);
        keyMoments.push(label);
        if (Number(min) >= 70 || !turningPoint) {
          turningPoint = label;
        }
      } else if (type === "red" || type === "red_card" || type === "second_yellow") {
        const cLabel = `${minTag} 🟥 Удаление: ${player || "игрок"}${teamName ? ` (${teamName})` : ""}`;
        cards.push(cLabel);
        keyMoments.push(cLabel);
        turningPoint = cLabel;
      } else if (type === "var" || type === "var_cancel" || type === "penalty_miss" || type === "missed_pen") {
        const vLabel = `${minTag} 📺 ${ev.text || ev.desc || (type.includes("miss") ? `Нереализованный пенальти (${player})` : "Ключевой эпизод VAR")}`;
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

    return {
      keyMoments: keyMoments.slice(0, 6),
      scorers: scorers.slice(0, 5),
      cards: cards.slice(0, 3),
      savesCount,
      turningPoint: turningPoint || keyMoments[0],
      motm,
      motmRating,
      coachNote: String(coachNote || "").slice(0, 140),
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

  function buildDailyPanelCast(seedKey: string): { host: MatchTvExpertProfile; experts: MatchTvExpertProfile[]; cast: MatchTvExpertProfile[] } {
    const rng = makeRng(`cast::${seedKey}`);
    const hosts = MATCHTV_EXPERTS.filter((x) => x.isHost);
    const host = hosts[Math.floor(rng() * hosts.length) % hosts.length];
    const pool = MATCHTV_EXPERTS.filter((x) => !x.isHost);
    const shuffled = [...pool].sort(() => rng() - 0.5);
    const chosen = shuffled.slice(0, 5);
    return {
      host,
      experts: chosen,
      cast: [host, ...chosen],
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
    const targetCount = Math.min(5, Math.max(poolFx.length >= 3 ? 4 : poolFx.length, experts.length));

    for (let i = 0; i < targetCount; i++) {
      const ex = experts[i % experts.length];
      const fx = poolFx[i % poolFx.length];
      const diff = (Number(fx.homeStr || 70) + 3) - Number(fx.awayStr || 70);

      let hg = 1;
      let ag = 1;
      let scenarioTitle = "Вязкая борьба до концовки";
      let scenarioText = "";

      if (ex.id === "radimov" || ex.id === "krestinin") {
        if (diff >= 5) {
          hg = 1; ag = 0;
          scenarioTitle = "Прагматичная победа хозяев";
          scenarioText = `«${fx.homeName}» закроет середину и дожмёт за счёт стандарта во втором тайме.`;
        } else if (diff <= -5) {
          hg = 0; ag = 1;
          scenarioTitle = "Гостевая дисциплина";
          scenarioText = `«${fx.awayName}» выдержит стартовый натиск и поймает соперника на контратаке.`;
        } else {
          hg = 1; ag = 1;
          scenarioTitle = "Боевая ничья без рисков";
          scenarioText = `Команды обменяются голами после перерыва, но закроются в финальные 15 минут.`;
        }
      } else if (ex.id === "arshavin" || ex.id === "genich") {
        if (diff >= 4) {
          hg = 2; ag = 1;
          scenarioTitle = "Класс атаки решит во 2-м тайме";
          scenarioText = `«${fx.homeName}» пропустит в быстрой атаке, но высокий темп на флангах перевернёт счёт.`;
        } else if (diff <= -4) {
          hg = 1; ag = 2;
          scenarioTitle = "Атакующий выезд гостей";
          scenarioText = `«${fx.awayName}» быстрее распорядится мячом в штрафной и заберёт три очка.`;
        } else {
          hg = 2; ag = 2;
          scenarioTitle = "Яркая перестрелка";
          scenarioText = `Быстрый первый гол вскроет игру, и команды выдадут зрелищный матч с моментами.`;
        }
      } else if (ex.id === "mor" || ex.id === "melamed") {
        const spicy = rng() > 0.45;
        if (spicy && diff > 0) {
          hg = 1; ag = 2;
          scenarioTitle = "Сенсация за счёт контратак";
          scenarioText = `Хозяева увлекутся давлением и получат две острые ответки от «${fx.awayName}».`;
        } else {
          hg = 3; ag = 1;
          scenarioTitle = "Голевой прорыв";
          scenarioText = `Ранний мяч «${fx.homeName}» заставит соперника раскрыться и приведёт к крупной победе.`;
        }
      } else {
        if (diff >= 3) {
          hg = 2; ag = 0;
          scenarioTitle = "Контроль и победа на классе";
          scenarioText = `«${fx.homeName}» заберёт контроль центра поля и не позволит создать остроту у своих ворот.`;
        } else if (diff <= -3) {
          hg = 0; ag = 2;
          scenarioTitle = "Уверенная игра гостей";
          scenarioText = `«${fx.awayName}» использует преимущество в скорости переходов и заберёт выездной матч.`;
        } else {
          hg = 1; ag = 1;
          scenarioTitle = "Равный баланс сил";
          scenarioText = `Тяжёлый матч на три результата: ни одна из сторон не получит длинного перевеса.`;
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

    const sys = `Ты — главный редактор и шеф-продюсер аналитической программы «${slotMeta.showBrand}» на телеканале «ТВ».
Твоя задача — подготовить две части выпуска в одном JSON:
1) АФИШУ ПРОГРАММЫ (строго БЕЗ СПОЙЛЕРОВ!):
   - Афиша — это анонс телепередачи для зрителя, который ещё НЕ смотрел эфир!
   - НА АФИШЕ СТРОГО ЗАПРЕЩЕНО указывать счета сыгранных матчей (никаких "6:2", "2:1", "0:0"), фамилии авторов голов, судейские вердикты и предсказанные экспертами счета!
   - Афиша должна интриговать, называть конкретный разбираемый тур («${roundTitle}»), ключевые темы выпуска и рубрики эфира.
2) ПРОГНОЗЫ ЭКСПЕРТОВ (для финального блока самой программы, НЕ для афиши):
   - Для каждого из 5 экспертов студии придумай авторский сценарий и точный счёт на один из предстоящих матчей (без букмекерских коэффициентов и денег).`;

    const prompt = `Выпуск №${episodeNumber} (${dateStr}, формат: ${slotMeta.showBrand}).
Ведущий: ${host.id} (${host.name}).
Эксперты в студии:
${experts.map((e) => `- ${e.id} (${e.shortName}): ${e.specialty}. Стиль прогнозов: ${e.forecastStyle}`).join("\n")}

Конкретный сыгранный тур в центре программы: ${roundTitle} (сыграно матчей: ${snap.doneMatches.length}).
Матчи этого тура (ДЛЯ ВДОХНОВЕНИЯ ТЕМЫ, НО НЕ СПОЙЛЬ СЧЁТ В АФИШЕ!):
${snap.doneMatches.map((m) => `- ${m.homeName} — ${m.awayName} (счёт ${m.hg}:${m.ag}, перелом: ${m.turningPoint})`).join("\n")}

Следующий тур / ближайшие матчи для прогнозов экспертов (используй ТОЛЬКО эти fixtureId):
${poolFx.map((f) => `- fixtureId: "${f.id}", пара: "${f.homeName} — ${f.awayName}", турнир: "${f.compLabel}", раунд: "${f.round}", время: "${f.matchDate} ${f.matchTime}", сила хозяев/гостей: ${f.homeStr}/${f.awayStr}${f.derby ? ", ДЕРБИ" : ""}`).join("\n")}

Верни строго JSON-объект вида:
{
  "tagline": "короткая строка рубрики афиши заглавными, без счёта",
  "dedicationTitle": "интригующий заголовок темы выпуска о ${roundTitle}, без счёта",
  "dedicationSubtitle": "1 предложение — о чём пойдёт разговор в туре, без спойлеров",
  "posterHeadline": "яркий заголовок афиши программы про ${roundTitle}, без счёта",
  "posterPreviewText": "2 живых предложения анонса телепрограммы для зрителей, без счётов и спойлеров",
  "posterAgenda": [
    "01. ...",
    "02. ...",
    "03. ...",
    "04. ...",
    "05. ..."
  ],
  "predictions": [
    {
      "expertId": "один из id экспертов",
      "fixtureId": "один из fixtureId выше",
      "predHomeGoals": 2,
      "predAwayGoals": 1,
      "scenarioTitle": "короткое название сценария (3-6 слов)",
      "scenarioText": "1-2 предложения тактического обоснования счёта"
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
        scenarioText: clampText(String(rp.scenarioText || `«${fx.homeName}» и «${fx.awayName}» проведут напряжённую встречу с борьбой за инициативу.`), 220),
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

    // Если ИИ выдал меньше экспертов, дополним недостающих экспертов из оставшихся пар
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
    host: MatchTvExpertProfile,
    experts: MatchTvExpertProfile[],
    snap: ReturnType<typeof collectStudioSnapshot>,
    predictions: MatchTvExpertPrediction[],
    settledPrev: MatchTvEpisode["settledPrevSummary"],
    theme: MatchTvThemeSpec,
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
    const e0 = experts[0], e1 = experts[1], e2 = experts[2], e3 = experts[3], e4 = experts[4];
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
    const s2 = snap.topScorers[2];
    const fnlStar = snap.topFnlStars[0];
    const todayList = snap.todayMatches.length ? snap.todayMatches : snap.upcomingMatches;

    if (actIndex === 0) {
      const greeting = slotMeta.isNight
        ? "Доброй ночи, страна!"
        : Number(slotMeta.airHHMM.slice(0, 2)) >= 17
          ? "Добрый вечер, любители футбола!"
          : "Добрый день, зрители «ТВ»!";
      const openTopic = slotMeta.isNight ? "Главная тема ночи" : "Главная тема спецвыпуска";
      push(host, `${greeting} Мы начинаем большой «${slotMeta.showBrand}» на телеканале «ТВ»! Сегодня со мной в студии ${e0.shortName}, ${e1.shortName}, ${e2.shortName}, ${e3.shortName} и ${e4.shortName}.`, "Открытие эфира");
      push(host, `${openTopic}: полный разбор конкретного сыгранного тура — ${roundTitle} (${doneAll.length} матчей). Разберём каждую игру, спорные моменты и заглянем в ${snap.upcomingRoundTitle}.`, "Тема выпуска");
      push(e0, `Отличный формат, ${host.shortName}: смотрим не на одну выхваченную игру, а на всю картину ${roundTitle} целиком — тогда сразу видны реальные тренды чемпионата!`, "Открытие");
      push(e1, `Тем более в ${roundTitle} накопилось достаточно сюжетов, чтобы спорить до самого финального блока.`, "Открытие");

      if (settledPrev.length) {
        const exact = settledPrev.find((p) => p.status === "exact");
        const outHit = settledPrev.find((p) => p.status === "outcome");
        const miss = settledPrev.find((p) => p.status === "missed");
        push(host, `По традиции с первых минут проверяем вчерашние сценарии и прогнозы счёта наших экспертов!`, "Проверка прогнозов");
        if (exact) push(e2, `Браво, ${exact.expertName}: в игре «${exact.matchTitle}» назван точный счёт ${exact.predictedScore} — и на табло ровно ${exact.resultScore}!`, "Точный счёт!");
        if (outHit) push(e3, `${outHit.expertName} тоже попал в характер встречи «${outHit.matchTitle}»: прогноз ${outHit.predictedScore}, итог ${outHit.resultScore}.`, "Верный исход");
        if (miss) push(e4, `А в паре «${miss.matchTitle}» вышел сюрприз — ждали ${miss.predictedScore}, получилось ${miss.resultScore}.`, "Сюрприз");
      } else {
        push(e2, `В финале этого выпуска каждый назовёт сценарий и точный счёт на ${snap.upcomingRoundTitle} — без всяких коэффициентов, только футбол.`, "Прогнозы");
      }
      push(host, `Переходим к первому большому блоку — разбираем все матчи ${roundTitle}!`, "Переход");
    }

    if (actIndex === 1) {
      push(host, `Блок «Полный разбор тура»: в фокусе ${roundTitle} (${doneAll.length} сыгранных встреч). Идём по каждому матчу этого тура!`, "Разбор тура");
      doneAll.forEach((dm, idx) => {
        const spA = experts[idx % experts.length];
        const spB = experts[(idx + 1) % experts.length];
        push(host, `Матч №${idx + 1} тура: «${dm.homeName}» — «${dm.awayName}» (${dm.hg}:${dm.ag}, ${dm.compLabel}). Что стало решающим в этой игре?`, `Матч ${idx + 1}`, { focusComp: dm.comp, focusFixtureId: dm.id });
        push(spA, `По «${dm.homeName}» — «${dm.awayName}» (${dm.hg}:${dm.ag}): ключевым стал отрезок вокруг события «${dm.turningPoint}», где одна из сторон лучше распорядилась пространством.`, "Тактика матча", { focusFixtureId: dm.id });
        push(spB, dm.coachNote ? `Плюс после матча тренер подчеркнул: «${dm.coachNote}» — это точно передаёт атмосферу встречи.` : `Скамейка и перестроения во втором тайме окончательно закрепили рисунок этой игры.`, "После игры", { focusFixtureId: dm.id });
      });
      push(e4, `Если сложить все матчи ${roundTitle} вместе, виден общий нерв: команды всё смелее прессингуют и не боятся рисковать в концовках.`, "Итог тура");
      push(host, `Теперь ставим на паузу главные эпизоды ${roundTitle} и включаем блок разбора моментов!`, "Переход");
    }

    if (actIndex === 2) {
      push(host, `Блок «Разбор моментов тура ${roundTitle}»: голы, спасения вратарей, карточки и работа VAR.`, "Разбор моментов");
      doneAll.forEach((dm, idx) => {
        const spA = experts[idx % experts.length];
        const spB = experts[(idx + 2) % experts.length];
        push(host, `Эпизод из матча «${dm.homeName}» — «${dm.awayName}» (${dm.hg}:${dm.ag}): ${dm.turningPoint}.`, "Эпизод тура", { focusFixtureId: dm.id });
        if (dm.keyMoments.length) {
          push(spA, `Хронология эпизодов: ${dm.keyMoments.slice(0, 3).join("; ")}. Обратите внимание на выбор позиции в штрафной перед ударом.`, "Голы и моменты", { focusFixtureId: dm.id });
        }
        push(spB, dm.cards.length ? `Судейский акцент — ${dm.cards[0]}, решение арбитра прямо повлияло на концовку.` : `Арбитры и VAR отработали последовательно, не ломая темп игры паузами.`, "VAR и судейство", { focusFixtureId: dm.id });
      });
      push(host, `Все ключевые кадры ${roundTitle} разобраны — смотрим, как они изменили турнирные таблицы!`, "Переход");
    }

    if (actIndex === 3) {
      push(host, `Таблицы и лидеры сезона ${snap.season} после ${roundTitle}. ${top1 ? `В РПЛ лидирует «${top1.name}» (${top1.pts} очк.)` : "В РПЛ плотная гонка"}${top2 ? `, рядом «${top2.name}» (${top2.pts} очк.)` : ""}${top3 ? ` и «${top3.name}» (${top3.pts} очк.)` : ""}.`, "Таблица РПЛ", { focusComp: "rpl" });
      if (top1 && top2) push(e2, `У «${top1.name}» разница мячей ${top1.gf}:${top1.ga}, у «${top2.name}» — ${top2.gf}:${top2.ga}. Каждое очко сейчас на вес золота.`, "Лидеры");
      if (bot0 && bot1) push(e1, `Внизу РПЛ кипит борьба между «${bot0.name}» (${bot0.pts} очк.) и «${bot1.name}» (${bot1.pts} очк.).`, "Зона вылета");
      if (fnl0) push(e3, `В ФНЛ задаёт темп «${fnl0.name}» (${fnl0.pts} очк.)${fnl1 ? `, следом «${fnl1.name}» (${fnl1.pts} очк.)` : ""}.`, "Таблица ФНЛ");
      if (s0) push(e0, `Среди бомбардиров впереди ${s0.name} («${s0.teamName}», ${s0.goals}+${s0.assists}, ср. оценка ${s0.rating}).`, "Бомбардиры");
      if (s1) push(e4, `Вплотную идёт ${s1.name} («${s1.teamName}», ${s1.goals}+${s1.assists}), а в тени трудится ${s2?.name || "группа преследователей"}.`, "Снайперы");
      if (fnlStar) push(e1, `В Первой лиге выделяется ${fnlStar.name} («${fnlStar.teamName}», ${fnlStar.goals}+${fnlStar.assists}).`, "Лидеры ФНЛ");
      push(host, `Переходим к трансферному рынку и повестке Сборной России.`, "Переход");
    }

    if (actIndex === 4) {
      push(host, `Пятый блок: свежие трансферы, зарубежный скаутинг и дела Сборной России.`, "Инсайды и сборная");
      if (snap.transfers.length) {
        const tr = snap.transfers[0];
        push(e3, `На рынке обсуждают переход ${tr.playerName} («${tr.fromName}» → «${tr.toName}», ${tr.typeLabel}).`, "Трансферы");
      } else {
        push(e3, `Клубы сейчас действуют точечно, подбирая игроков строго под схему главного тренера.`, "Рынок");
      }
      if (snap.foreignOffers.length) {
        const fo = snap.foreignOffers[0];
        push(e0, `Зарубежные скауты из «${fo.foreignClub}» присматриваются к ${fo.playerName} («${fo.fromTeamName}»).`, "Зарубежный интерес");
      }
      push(e1, `По ФНЛ картина трезвая: европейские гранды туда не заходят — возможен лишь редкий интерес от скромных зарубежных клубов.`, "Реалии ФНЛ");
      const ntNext = snap.nationalMainNext[0];
      push(host, `По Сборной России: ${ntNext ? `впереди игра против «${ntNext.opponent}» (${ntNext.date}).` : `в расширенном пуле ${snap.nationalMainCount || 30} кандидатов, в U21 — ${snap.nationalU21Count || 24}.`}`, "Сборная России");
      push(e2, `Каждый удачный тур вроде ${roundTitle} сразу поднимает акции кандидатов перед тренерским штабом сборной.`, "Вызов");
      push(host, `А теперь смотрим вперёд — к ${snap.upcomingRoundTitle}!`, "Переход");
    }

    if (actIndex === 5) {
      push(host, `Шестой блок: превью ближайших игр (${snap.upcomingRoundTitle})!`, "Следующий тур");
      todayList.slice(0, 4).forEach((fm, idx) => {
        const sp1 = experts[idx % experts.length];
        const sp2 = experts[(idx + 2) % experts.length];
        push(host, `Пара «${fm.homeName}» — «${fm.awayName}» (${fm.compLabel}, ${fm.round}, ${fm.matchDate} ${fm.matchTime})${fm.derby ? " — ГЛАВНОЕ ДЕРБИ!" : ""}.`, "Превью матча", { focusFixtureId: fm.id });
        push(sp1, `Хозяева постараются навязать давление с первых минут${fm.weather ? ` (погода: ${fm.weather})` : ""}, но гостям важно не потерять структуру при первом пасе.`, "Тактика");
        push(sp2, `Исход в этой паре могут решить замены после 65-й минуты и стандарты.`, "Детали");
      });
      push(host, `Переходим к финалу программы — сценариям и точным прогнозам экспертов!`, "Переход");
    }

    if (actIndex === 6) {
      push(host, `Седьмой блок: авторские сценарии и прогнозы счёта на ${snap.upcomingRoundTitle}.`, "Прогнозы");
      predictions.forEach((pr, idx) => {
        const prof = EXPERT_MAP.get(pr.expertId) || experts[idx % experts.length];
        const opp = experts[(idx + 2) % experts.length];
        push(host, `${prof.shortName}, какой сценарий в паре «${pr.homeName}» — «${pr.awayName}»?`, "Сценарий игры", { focusFixtureId: pr.fixtureId, predictionId: pr.id });
        push(prof, `Мой сценарий — «${pr.scenarioTitle}». ${pr.scenarioText} Ставлю на счёт ${pr.predictedScore}.`, "Прогноз счёта", { focusFixtureId: pr.fixtureId, predictionId: pr.id });
        push(opp, `Интересная версия ${pr.predictedScore}, посмотрим, как сработает план на первые полчаса!`, "Мнение студии", { predictionId: pr.id });
      });
      push(host, `Спасибо команде студии за глубокий разбор ${roundTitle}! Зрители «ТВ» — до встречи в следующем эфире!`, "Закрытие");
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
    const countReplicas = () => actsCopy.reduce((s, a) => s + a.length, 0);
    const roundTitle = snap.focusedRound?.displayTitle || "сыгранного тура";

    const extraPool = (actIdx: number, iter: number) => {
      const top1 = snap.rplLeaders[0]?.name || "лидера РПЛ";
      const m0 = snap.doneMatches[iter % Math.max(1, snap.doneMatches.length)];
      const u0 = snap.todayMatches[iter % Math.max(1, snap.todayMatches.length)] || snap.upcomingMatches[0];
      const sc0 = snap.topScorers[0]?.name || "главного бомбардира";
      const exA = experts[iter % experts.length];
      const exB = experts[(iter + 1) % experts.length];

      const bank: Record<number, Array<{ speakerId: string; text: string; topicTag: string }>> = {
        0: [
          { speakerId: exA.id, text: `Формат разбора целого тура (${roundTitle}) даёт честную картину силы клубов на дистанции.`, topicTag: "Формат" },
          { speakerId: exB.id, text: `И зрителям интересно сверить прошлые прогнозы с реальным счётом на табло без всяких скидок.`, topicTag: "Проверка" },
        ],
        1: [
          { speakerId: exA.id, text: m0 ? `В паре «${m0.homeName}» — «${m0.awayName}» (${m0.hg}:${m0.ag}) особенно бросилась в глаза смелость прессинга после потери мяча.` : `В этом туре команды заметно добавили в интенсивности прессинга.`, topicTag: "Разбор тура" },
          { speakerId: exB.id, text: `Именно на таких деталях в ${roundTitle} и строится разница между претендентами и середняками.`, topicTag: "Итоги тура" },
        ],
        2: [
          { speakerId: exA.id, text: `Если пересмотреть ключевые эпизоды ${roundTitle} на паузе, в половине голов решала реакция на подборе у штрафной.`, topicTag: "Моменты тура" },
          { speakerId: exB.id, text: `А вратари в этом туре несколько раз спасали команды буквально с ленточки ворот.`, topicTag: "Сейвы" },
        ],
        3: [
          { speakerId: exA.id, text: `Плотность таблицы после ${roundTitle} остаётся такой, что две победы подряд меняют задачи клуба на месяц вперёд.`, topicTag: "Таблица" },
          { speakerId: exB.id, text: `И у ${sc0} сейчас идеальная реализация моментов в завершающей фазе атак.`, topicTag: "Бомбардиры" },
        ],
        4: [
          { speakerId: exA.id, text: `Селекция сейчас всё точнее: клубы берут игроков под конкретную роль, а не просто ради громкого имени.`, topicTag: "Трансферы" },
          { speakerId: exB.id, text: `В сборной России и U21 конкуренция растёт буквально после каждого сыгранного тура.`, topicTag: "Сборная" },
        ],
        5: [
          { speakerId: exA.id, text: u0 ? `В предстоящем матче «${u0.homeName}» — «${u0.awayName}» ключевыми будут первые 20 минут и борьба за подборы.` : `Перед ${snap.upcomingRoundTitle} важно оценить восстановление лидеров.`, topicTag: "Следующий тур" },
          { speakerId: exB.id, text: `А замены во втором тайме могут полностью перевернуть темп игры.`, topicTag: "Тактика" },
        ],
        6: [
          { speakerId: exA.id, text: `Все прогнозы на ${snap.upcomingRoundTitle} сделаны по игровой форме, а не наугад — проверим их уже в следующем выпуске!`, topicTag: "Прогнозы" },
          { speakerId: exB.id, text: `Ждём яркого футбола, честной борьбы и громких сюжетов для следующей программы.`, topicTag: "Итоги" },
        ],
      };
      const arr = bank[actIdx] || [];
      return arr[iter % Math.max(1, arr.length)];
    };

    // Если ИИ сгенерировал достаточно реплик, не добавляем синтетических вставок вообще
    let guard = 0;
    while (countReplicas() < TARGET_MIN_REPLICAS && guard < 60) {
      const aIdx = guard % 7;
      const cand = extraPool(aIdx, Math.floor(guard / 7));
      if (cand && !actsCopy[aIdx].some((x) => x.text === cand.text)) {
        const pos = Math.max(1, actsCopy[aIdx].length - 1);
        actsCopy[aIdx].splice(pos, 0, { ...cand });
      } else {
        const exA = experts[guard % experts.length];
        const m0 = snap.doneMatches[guard % Math.max(1, snap.doneMatches.length)];
        const synth = m0
          ? `Ещё раз отмечу в ${roundTitle} игру «${m0.homeName}» — «${m0.awayName}» (${m0.hg}:${m0.ag}): дисциплина при возвращении назад стала определяющей.`
          : `Детали в единоборствах и концовках таймов в этом туре решали судьбу очков.`;
        const pos = Math.max(1, actsCopy[aIdx].length - 1);
        actsCopy[aIdx].splice(pos, 0, { speakerId: exA.id, text: synth, topicTag: "Дискуссия" });
      }
      guard++;
    }

    while (countReplicas() > TARGET_MAX_REPLICAS) {
      let longestIdx = 0;
      for (let i = 1; i < actsCopy.length; i++) {
        if (actsCopy[i].length > actsCopy[longestIdx].length) longestIdx = i;
      }
      if (actsCopy[longestIdx].length <= 12) break;
      actsCopy[longestIdx].splice(actsCopy[longestIdx].length - 2, 1);
    }

    const flatLines: MatchTvShowLine[] = [];
    const actsMeta: MatchTvShowAct[] = [];
    let cursorSec = 0;
    let lineIdx = 0;

    for (let aIdx = 0; aIdx < 7; aIdx++) {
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

    if (cursorSec < TARGET_MIN_SEC) {
      const scale = TARGET_MIN_SEC / Math.max(1, cursorSec);
      let c = 0;
      for (const ln of flatLines) {
        const newDur = Math.max(5, Math.min(30, Math.round(ln.durationSec * scale)));
        ln.durationSec = newDur;
        ln.startSec = c;
        ln.endSec = c + newDur;
        c += newDur;
      }
      cursorSec = c;
      for (const act of actsMeta) {
        const actLines = flatLines.filter((x) => x.actIndex === act.actIndex);
        if (actLines.length) {
          act.startSec = actLines[0].startSec;
          act.endSec = actLines[actLines.length - 1].endSec;
        }
      }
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
    host: MatchTvExpertProfile,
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
          turningPoint: m.turningPoint,
          motm: m.motm,
          coachNote: m.coachNote,
        })),
        otherRecentMatches: snap.otherRecentMatches.slice(0, 2).map((m) => ({
          pair: `${m.homeName} — ${m.awayName}`,
          score: `${m.hg}:${m.ag}`,
          comp: m.compLabel,
          round: m.round,
        })),
      };
    } else if (actIndex === 2) {
      contextObj = {
        focusedTour: roundTitle,
        momentsToBreakDown: snap.doneMatches.map((m) => ({
          fixtureId: m.id,
          pair: `${m.homeName} — ${m.awayName}`,
          score: `${m.hg}:${m.ag}`,
          turningPoint: m.turningPoint,
          keyMoments: m.keyMoments,
          cards: m.cards,
          savesCount: m.savesCount,
          motm: m.motm,
          motmRating: m.motmRating,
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
      };
    } else if (actIndex === 4) {
      contextObj = {
        transfers: snap.transfers,
        foreignOffers: snap.foreignOffers,
        nationalMainNext: snap.nationalMainNext,
        nationalU21Next: snap.nationalU21Next,
        ruleNote: "В ФНЛ зарубежные топ-клубы не заходят — только редкие скромные клубы и слабые лиги.",
      };
    } else if (actIndex === 5) {
      contextObj = {
        upcomingTour: snap.upcomingRoundTitle,
        todayFixtures: (snap.todayMatches.length ? snap.todayMatches : snap.upcomingMatches).slice(0, 8).map((m) => ({
          fixtureId: m.id,
          pair: `${m.homeName} — ${m.awayName}`,
          comp: m.compLabel,
          round: m.round,
          date: m.matchDate,
          time: m.matchTime,
          derby: m.derby,
          weather: m.weather,
        })),
      };
    } else {
      contextObj = {
        focusedTour: roundTitle,
        upcomingTour: snap.upcomingRoundTitle,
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

    const tourInstruction =
      actIndex === 1
        ? `Обязательно разбери КАЖДЫЙ сыгранный матч из playedRoundMatches конкретного тура «${roundTitle}» (все пары, счёта и сюжеты), указывая focusFixtureId.`
        : actIndex === 2
          ? `Разбери конкретные голевые моменты, спасения вратарей, карточки и VAR по разным матчам тура «${roundTitle}» из momentsToBreakDown.`
          : actIndex === 6
            ? `Обязательно обсуди КАЖДЫЙ прогноз из expertScoreForecasts (сценарий игры и предполагаемый точный счёт без коэффициентов и денег) с указанием predictionId, и заверши эфир (${host.id}).`
            : `Ведущий (${host.id}) ведёт тему, эксперты спорят и опираются на конкретные факты из данных.`;

    return { aDef, contextObj, tourInstruction };
  }

  async function generateActWithAi(
    actIndex: number,
    host: MatchTvExpertProfile,
    experts: MatchTvExpertProfile[],
    snap: ReturnType<typeof collectStudioSnapshot>,
    predictions: MatchTvExpertPrediction[],
    settledPrev: MatchTvEpisode["settledPrevSummary"],
    theme: MatchTvThemeSpec,
    slotMeta: EpisodeSlotMeta
  ): Promise<any[]> {
    const { aDef, contextObj, tourInstruction } = buildActPromptSpec(actIndex, host, snap, predictions, settledPrev, theme);
    const castProfiles = [host, ...experts]
      .map((p) => `- ${p.id} (${p.name}, ${p.badge}): ${p.specialty}. Характер прогнозов: ${p.forecastStyle}`)
      .join("\n");

    const sys = `Ты — сценарист аналитической футбольной программы «${slotMeta.showBrand}» на российском телеканале «ТВ».
Пиши живым разговорным русским языком, как настоящие российские футбольные эксперты в телестудии: глубокий тактический разбор, споры по именам, конкретные минуты и факты, уважение к переданным данным.
Реплики не обязаны укладываться в одно короткое предложение — эксперты могут говорить развёрнуто (2–5 предложений с аргументами и деталями), естественно чередуя обстоятельные выступления с более короткими репликами и ремарками.
СТРОГО ЗАПРЕЩЕНО упоминать букмекерские коэффициенты, деньги, суммы ставок в рублях или кэфы — речь только о футболе, сценариях развития игры и предположениях точного счёта! Отвечай строго в JSON.`;

    const prompt = `Напиши сценарий Блока ${actIndex + 1}/7: «${aDef.title}» (${aDef.subtitle}).
Участники в студии (используй ТОЛЬКО их speakerId):
${castProfiles}

Данные реального тура и сезона:
${JSON.stringify(contextObj)}

Требования:
- Верни JSON-объект { "lines": [ { "speakerId": "...", "text": "...", "topicTag": "...", "focusFixtureId": "...", "predictionId": "..." } ] }.
- Напиши полноценный, содержательный и живой студийный диалог по теме блока (реплики могут быть длиннее одного предложения — от живых коротких реакций до развёрнутых аналитических мыслей в несколько предложений).
- ${tourInstruction}`;

    const validIds = new Set([host.id, ...experts.map((e) => e.id)]);
    const mapLines = (lines: any[]) =>
      lines
        .filter((l: any) => l && typeof l.text === "string" && l.text.trim().length > 8)
        .map((l: any, idx: number) => ({
          speakerId: validIds.has(String(l.speakerId)) ? String(l.speakerId) : idx === 0 ? host.id : experts[idx % experts.length].id,
          text: String(l.text).trim(),
          topicTag: String(l.topicTag || aDef.title).slice(0, 60),
          focusFixtureId: l.focusFixtureId ? String(l.focusFixtureId) : undefined,
          predictionId: l.predictionId ? String(l.predictionId) : undefined,
        }));

    const parsed = await callMatchTvAi(sys, prompt, {
      json: true,
      task: `matchtv_show_act_${actIndex + 1}`,
      max: 6500,
    });
    const rawLines = Array.isArray(parsed?.lines) ? parsed.lines : Array.isArray(parsed) ? parsed : [];
    const mapped = mapLines(rawLines);
    if (mapped.length >= 10) return mapped;

    const retryPrompt = `${prompt}\n\nВНИМАНИЕ: в прошлый раз блок получился слишком коротким. Обязательно раскрой тему блока подробнее и верни развёрнутый диалог экспертов в массиве lines.`;
    const parsedRetry = await callMatchTvAi(sys, retryPrompt, {
      json: true,
      task: `matchtv_show_act_${actIndex + 1}_retry`,
      max: 6500,
    });
    const retryLines = mapLines(Array.isArray(parsedRetry?.lines) ? parsedRetry.lines : Array.isArray(parsedRetry) ? parsedRetry : []);
    return retryLines.length >= mapped.length ? retryLines : mapped;
  }

  async function generateActsBatchWithAi(
    actIndices: number[],
    host: MatchTvExpertProfile,
    experts: MatchTvExpertProfile[],
    snap: ReturnType<typeof collectStudioSnapshot>,
    predictions: MatchTvExpertPrediction[],
    settledPrev: MatchTvEpisode["settledPrevSummary"],
    theme: MatchTvThemeSpec,
    slotMeta: EpisodeSlotMeta
  ): Promise<Record<number, any[]>> {
    if (actIndices.length === 1) {
      const idx = actIndices[0];
      return { [idx]: await generateActWithAi(idx, host, experts, snap, predictions, settledPrev, theme, slotMeta) };
    }

    const castProfiles = [host, ...experts]
      .map((p) => `- ${p.id} (${p.name}, ${p.badge}): ${p.specialty}. Характер прогнозов: ${p.forecastStyle}`)
      .join("\n");

    const specs = actIndices.map((idx) => ({
      idx,
      key: `act_${idx + 1}`,
      ...buildActPromptSpec(idx, host, snap, predictions, settledPrev, theme),
    }));

    const sys = `Ты — сценарист аналитической футбольной программы «${slotMeta.showBrand}» на российском телеканале «ТВ».
Пиши живым разговорным русским языком, как настоящие российские футбольные эксперты в телестудии: глубокий тактический разбор, споры по именам, конкретные минуты и факты, уважение к переданным данным.
Реплики не обязаны укладываться в одно короткое предложение — эксперты могут говорить развёрнуто (2–5 предложений с аргументами и деталями), естественно чередуя обстоятельные выступления с более короткими репликами и ремарками.
СТРОГО ЗАПРЕЩЕНО упоминать букмекерские коэффициенты, деньги, суммы ставок в рублях или кэфы — речь только о футболе, сценариях развития игры и предположениях точного счёта! Отвечай строго в JSON.`;

    const prompt = `Напиши сценарий сразу для двух блоков программы в одном JSON-ответе.
Участники в студии (используй ТОЛЬКО их speakerId):
${castProfiles}

${specs
  .map(
    (s) => `=== БЛОК "${s.key}" (${s.idx + 1}/7): «${s.aDef.title}» ===
Задача блока: ${s.aDef.subtitle}
Особое требование: ${s.tourInstruction}
Данные блока:
${JSON.stringify(s.contextObj)}`
  )
  .join("\n\n")}

Требования к формату ответа:
- Верни строго JSON-объект вида:
{
  ${specs.map((s) => `"${s.key}": [ { "speakerId": "...", "text": "...", "topicTag": "...", "focusFixtureId": "...", "predictionId": "..." } ]`).join(",\n  ")}
}
- В КАЖДОМ массиве (${specs.map((s) => s.key).join(" и ")}) должен быть полноценный, живой студийный диалог со спорами экспертов по именам (реплики могут быть длиннее одного предложения — от коротких реакций до развёрнутых аналитических выступлений в несколько предложений).`;

    const validIds = new Set([host.id, ...experts.map((e) => e.id)]);
    const mapLines = (actIdx: number, lines: any[]) => {
      const title = ACT_DEFS[actIdx].title;
      return (Array.isArray(lines) ? lines : [])
        .filter((l: any) => l && typeof l.text === "string" && l.text.trim().length > 8)
        .map((l: any, i: number) => ({
          speakerId: validIds.has(String(l.speakerId)) ? String(l.speakerId) : i === 0 ? host.id : experts[i % experts.length].id,
          text: String(l.text).trim(),
          topicTag: String(l.topicTag || title).slice(0, 60),
          focusFixtureId: l.focusFixtureId ? String(l.focusFixtureId) : undefined,
          predictionId: l.predictionId ? String(l.predictionId) : undefined,
        }));
    };

    const parsed = await callMatchTvAi(sys, prompt, {
      json: true,
      task: `matchtv_show_acts_${actIndices.map((x) => x + 1).join("_")}`,
      max: 11000,
    });

    const result: Record<number, any[]> = {};
    for (const s of specs) {
      const candidate = parsed?.[s.key] || parsed?.[String(s.idx)] || parsed?.[String(s.idx + 1)];
      let mapped = mapLines(s.idx, candidate);
      if (mapped.length < 10) {
        mapped = await generateActWithAi(s.idx, host, experts, snap, predictions, settledPrev, theme, slotMeta);
      }
      result[s.idx] = mapped;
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

    // Загружаем реальные эмблемы и клубные цвета для матчей афиши
    const pairVisuals = await Promise.all(
      matchPairs.map(async (m) => {
        const homeLogo = ctx.resolveTeamLogoUri ? await ctx.resolveTeamLogoUri(m.homeId || m.homeName).catch(() => undefined) : undefined;
        const awayLogo = ctx.resolveTeamLogoUri ? await ctx.resolveTeamLogoUri(m.awayId || m.awayName).catch(() => undefined) : undefined;
        const hCol = ctx.getTeamColors ? ctx.getTeamColors(m.homeName) : { primary: th.accentPrimary, secondary: "#ffffff" };
        const aCol = ctx.getTeamColors ? ctx.getTeamColors(m.awayName) : { primary: th.accentSecondary, secondary: "#ffffff" };
        return { homeLogo, awayLogo, hCol, aCol };
      })
    );

    // 6 выразительных карточек состава студии с цветной верхней полосой и свечением аватара
    const castChips = episode.cast.map((c, idx) => {
      const x = 60 + idx * 182;
      const roleShort = c.isHost ? "Ведущий" : c.badge;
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
  <text x="626" y="355" fill="#ffffff" font-size="13.5" font-weight="800" font-family="Liberation Sans">В ПРОГРАММЕ ВЫПУСКА · 7 БЛОКОВ</text>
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
      lines.push("", `📺 Прямая студия: ${ctx.esc(siteUrl)}/#/tv`);
    }
    return lines.join("\n").trim();
  }

  function buildActTelegramHtml(episode: MatchTvEpisode, actIndex: number): string {
    const act = episode.acts[actIndex];
    const lines = episode.lines.filter((l) => l.actIndex === actIndex);
    const brandUpper = (episode.showBrand || (episode.slotType === "daytime" ? "Дневной разбор" : "Ночной разбор")).toUpperCase();
    const out: string[] = [
      `📺 <b>ТВ · «${ctx.esc(brandUpper)}» (Выпуск №${episode.episodeNumber})</b>`,
      `🎬 <b>Блок ${actIndex + 1}/7: ${ctx.esc(act?.title || "")}</b>`,
      "",
    ];
    const step = lines.length > 12 ? 2 : 1;
    for (let i = 0; i < lines.length; i += step) {
      const ln = lines[i];
      out.push(`🎙 <b>${ctx.esc(ln.speakerName)}:</b> «${ctx.esc(ln.text)}»`);
    }
    if (actIndex === 6 && episode.predictions.length) {
      out.push("", `🔮 <b>Предположения и прогнозы счёта на тур:</b>`);
      for (const p of episode.predictions) {
        out.push(`• <b>${ctx.esc(p.expertName)}:</b> ${ctx.esc(p.homeName)} — ${ctx.esc(p.awayName)} → <b>${ctx.esc(p.predictedScore)}</b> (${ctx.esc(p.scenarioTitle)})`);
      }
    }
    const siteUrl = String(ctx.getDb()?.settings?.siteUrl || "").trim().replace(/\/+$/, "");
    if (siteUrl) {
      out.push("", `🔴 Полная стенограмма эфира: ${ctx.esc(siteUrl)}/#/tv`);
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
      const { host, experts, cast } = buildDailyPanelCast(dateStr + `::${slotType}` + (opts?.roundKey ? `::${opts.roundKey}` : "") + (opts?.force ? `::${Date.now()}` : ""));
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

            const batches = [[0, 1], [2, 3], [4, 5], [6]];
            for (const batch of batches) {
              const batchRes = await generateActsBatchWithAi(
                batch,
                host,
                experts,
                snap,
                predictions,
                settledPrevSummary,
                themeSpec.theme,
                slotMeta
              );
              for (const aIdx of batch) {
                const aiRes = batchRes[aIdx];
                if (aiRes && aiRes.length >= 8) {
                  actsRawLines[aIdx] = aiRes;
                  aiActsCount++;
                } else if (opts?.requireAi) {
                  throw new Error(`ИИ вернул слишком короткий сценарий для блока ${aIdx + 1}/7`);
                } else {
                  actsRawLines[aIdx] = buildDeterministicActLines(aIdx, host, experts, snap, predictions, settledPrevSummary, themeSpec.theme, slotMeta);
                }
              }
            }
          });
        } catch (err: any) {
          if (opts?.requireAi) {
            throw err;
          }
          if (!predictions.length) {
            predictions = buildDeterministicPredictions(episodeId, dateStr, experts, snap);
          }
          for (let aIdx = 0; aIdx < 7; aIdx++) {
            if (!actsRawLines[aIdx] || !actsRawLines[aIdx].length) {
              actsRawLines[aIdx] = buildDeterministicActLines(aIdx, host, experts, snap, predictions, settledPrevSummary, themeSpec.theme, slotMeta);
            }
          }
        }
      } else {
        predictions = buildDeterministicPredictions(episodeId, dateStr, experts, snap);
        for (let aIdx = 0; aIdx < 7; aIdx++) {
          actsRawLines[aIdx] = buildDeterministicActLines(aIdx, host, experts, snap, predictions, settledPrevSummary, themeSpec.theme, slotMeta);
        }
      }

      const generatedBy: MatchTvEpisode["generatedBy"] =
        aiActsCount === 7 ? "ai" : aiActsCount > 0 ? "hybrid" : "engine";

      const airStartedAt = opts?.airLive ? Date.now() : 0;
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
      ].slice(0, 24);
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

  function registerRoutes(app: Express) {
    app.get("/api/tv/current", (_req: Request, res: Response) => {
      settlePendingPredictions();
      const store = ensureStore();
      const msk = ctx.nowMskParts();
      const latest = store.episodes[0] || null;
      const archiveMeta = store.episodes.map((ep) => ({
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
        focusedRoundTitle: ep.focusedRound?.displayTitle || ep.snapshotMeta?.focusedRoundTitle || "",
        durationSec: ep.durationSec,
        replicaCount: ep.replicaCount,
        avgSecPerReplica: ep.avgSecPerReplica,
        predictionsCount: ep.predictions?.length || 0,
        generatedBy: ep.generatedBy,
        airStartedAt: ep.airStartedAt,
      }));
      const leaderboard = Object.values(store.expertStats || {}).sort(
        (a: any, b: any) => b.points - a.points || b.exactHits - a.exactHits || b.accuracyPct - a.accuracyPct
      );
      const cds = nextTimesCountdown();
      const enrichedLatest = latest
        ? {
            ...latest,
            artworkUrl: latest.artworkUrl || resolvePosterArtworkInfo(latest.theme?.id, latest.slotType).publicUrl,
          }
        : null;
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
        episode: {
          ...ep,
          artworkUrl: ep.artworkUrl || resolvePosterArtworkInfo(ep.theme?.id, ep.slotType).publicUrl,
        },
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

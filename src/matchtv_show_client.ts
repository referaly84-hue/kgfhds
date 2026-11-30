/* Студийная аналитическая телепрограмма «ТВ»: афиша программы (без спойлеров) и запуск эфира (полный разбор конкретного сыгранного тура, следующий тур и прогнозы счёта) */

declare global {
  interface Window {
    __RPL_MATCHTV__?: {
      renderMatchTvPage: (app: HTMLElement) => Promise<void>;
    };
  }
}

function ensureMatchTvStyles() {
  if (typeof document === "undefined") return;
  let st = document.getElementById("rpl_matchtv_styles") as HTMLStyleElement | null;
  if (!st) {
    st = document.createElement("style");
    st.id = "rpl_matchtv_styles";
    document.head.appendChild(st);
  }
  st.textContent = `
    .mtv-hero {
      color: #f8fafc;
      border-radius: 16px;
      padding: 24px 26px;
      margin-bottom: 16px;
      border: 1px solid rgba(255, 255, 255, 0.16);
      box-shadow: 0 18px 40px rgba(7, 11, 22, 0.34);
      position: relative;
      overflow: hidden;
      background-size: cover;
      background-position: center;
    }
    .mtv-hero-bg-art {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      pointer-events: none;
      opacity: 0.64;
      filter: saturate(1.25) contrast(1.06);
    }
    .mtv-hero-scrim {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: linear-gradient(120deg, rgba(6, 10, 20, 0.80) 0%, rgba(10, 16, 32, 0.46) 52%, rgba(6, 10, 20, 0.82) 100%);
    }
    .mtv-hero-inner {
      position: relative;
      z-index: 1;
    }
    .mtv-meta-strip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      font-size: 12.5px;
      color: #cbd5e1;
      font-variant-numeric: tabular-nums;
    }
    .mtv-live-flag {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      background: #dc2626;
      color: #fff;
      font: 700 11.5px Unbounded, sans-serif;
      padding: 5px 11px;
      border-radius: 6px;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }
    .mtv-poster-flag {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      color: #fff;
      font: 700 11.5px Unbounded, sans-serif;
      padding: 5px 11px;
      border-radius: 6px;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }
    .mtv-live-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #fff;
      animation: mtvPulse 1.2s infinite;
    }
    @keyframes mtvPulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.35; transform: scale(0.8); }
    }
    .mtv-arch-flag {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: rgba(15, 23, 42, 0.78);
      border: 1px solid rgba(255, 255, 255, 0.22);
      color: #e2e8f0;
      font-size: 12px;
      font-weight: 700;
      padding: 5px 10px;
      border-radius: 6px;
      white-space: nowrap;
    }
    .mtv-tagline {
      font: 700 11px Unbounded, sans-serif;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      margin-top: 12px;
    }
    .mtv-title {
      font: 800 clamp(22px, 2.5vw, 30px)/1.2 Unbounded, sans-serif;
      margin: 6px 0 4px;
      color: #ffffff;
      text-wrap: balance;
    }
    .mtv-dedication {
      font-size: 15.5px;
      font-weight: 700;
      color: #fef08a;
      margin-bottom: 4px;
    }
    .mtv-sub {
      font-size: 13.5px;
      color: #e2e8f0;
      line-height: 1.5;
    }
    .mtv-poster-wrap {
      margin-top: 16px;
      display: grid;
      grid-template-columns: minmax(0, 560px) minmax(0, 1fr);
      gap: 20px;
      align-items: start;
      background: rgba(6, 10, 20, 0.74);
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 14px;
      padding: 16px;
      backdrop-filter: blur(8px);
    }
    @media (max-width: 920px) {
      .mtv-poster-wrap {
        grid-template-columns: 1fr;
      }
    }
    .mtv-poster-frame {
      position: relative;
      width: 100%;
      aspect-ratio: 16 / 9;
      border-radius: 10px;
      overflow: hidden;
      border: 1px solid rgba(255, 255, 255, 0.24);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: zoom-in;
      transition: transform 0.18s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .mtv-poster-frame:hover {
      transform: translateY(-2px);
    }
    .mtv-poster-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .mtv-poster-fallback {
      position: relative;
      width: 100%;
      height: 100%;
      padding: 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      color: #f8fafc;
      font-size: 13px;
      line-height: 1.45;
      background-size: cover;
      background-position: center;
    }
    .mtv-poster-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-top: 10px;
      flex-wrap: wrap;
    }
    .mtv-agenda-list {
      margin: 10px 0 0;
      padding: 0;
      list-style: none;
      display: flex;
      flex-direction: column;
    }
    .mtv-agenda-list li {
      display: flex;
      align-items: baseline;
      gap: 10px;
      font-size: 13px;
      color: #f1f5f9;
      padding: 7px 2px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.09);
      line-height: 1.4;
    }
    .mtv-agenda-list li:last-child {
      border-bottom: none;
    }
    .mtv-agenda-num {
      font: 700 11.5px "JetBrains Mono", monospace;
      font-variant-numeric: tabular-nums;
      flex-shrink: 0;
    }
    .mtv-lightbox {
      position: fixed;
      inset: 0;
      z-index: 9999;
      background: rgba(3, 6, 14, 0.88);
      backdrop-filter: blur(6px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .mtv-lightbox-inner {
      max-width: 1120px;
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .mtv-lightbox-img {
      width: 100%;
      height: auto;
      max-height: 84vh;
      object-fit: contain;
      border-radius: 12px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
    }
    .mtv-prog-track {
      width: 100%;
      height: 8px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.14);
      overflow: hidden;
      margin-top: 14px;
    }
    .mtv-prog-fill {
      height: 100%;
      transition: width 0.4s ease;
    }
    .mtv-admin-bar {
      margin-top: 14px;
      padding-top: 14px;
      border-top: 1px solid rgba(255, 255, 255, 0.14);
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .mtv-admin-row {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .mtv-round-select {
      background: rgba(15, 23, 42, 0.9);
      color: #f8fafc;
      border: 1px solid rgba(255, 255, 255, 0.24);
      border-radius: 7px;
      padding: 7px 10px;
      font-size: 12.5px;
      min-width: 220px;
      max-width: 100%;
      width: auto;
    }
    .mtv-slot-select {
      background: rgba(15, 23, 42, 0.9);
      color: #f8fafc;
      border: 1px solid rgba(255, 255, 255, 0.24);
      border-radius: 7px;
      padding: 7px 10px;
      font-size: 12.5px;
      width: auto;
    }
    .mtv-time-input {
      background: rgba(15, 23, 42, 0.9);
      color: #f8fafc;
      border: 1px solid rgba(255, 255, 255, 0.24);
      border-radius: 7px;
      padding: 6px 9px;
      font-size: 12.5px;
      width: auto;
      font-variant-numeric: tabular-nums;
    }
    .mtv-error-box {
      background: rgba(153, 27, 27, 0.42);
      border: 1px solid rgba(248, 113, 113, 0.5);
      color: #fecaca;
      border-radius: 8px;
      padding: 8px 12px;
      font-size: 12.5px;
      line-height: 1.45;
    }
    .mtv-cast-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(155px, 1fr));
      gap: 10px;
      margin-bottom: 16px;
    }
    .mtv-expert-card {
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 10px 12px;
      display: flex;
      align-items: center;
      gap: 10px;
      cursor: pointer;
      transition: transform 0.15s, border-color 0.15s;
    }
    .mtv-expert-card:hover {
      border-color: var(--green);
      transform: translateY(-1px);
    }
    .mtv-expert-card.speaking {
      border-color: #dc2626;
      background: #fff5f5;
      box-shadow: 0 0 0 2px rgba(220, 38, 38, 0.16);
    }
    .mtv-expert-card.filtered {
      border-color: #1d4ed8;
      background: #eff6ff;
      box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.16);
    }
    .mtv-ava {
      width: 36px;
      height: 36px;
      border-radius: 8px;
      color: #fff;
      font: 700 12px Unbounded, sans-serif;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .mtv-spotlight {
      background: linear-gradient(135deg, #101827 0%, #1c2436 100%);
      color: #f8fafc;
      border-radius: 12px;
      padding: 16px 18px;
      margin-bottom: 14px;
      border: 1px solid rgba(220, 38, 38, 0.55);
    }
    .mtv-preshow-box {
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
      color: #f8fafc;
      border: 1px solid #334155;
      border-radius: 12px;
      padding: 18px;
      margin-bottom: 14px;
    }
    .mtv-feed {
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-height: 820px;
      overflow-y: auto;
      padding-right: 4px;
    }
    .mtv-line {
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 12px 14px;
      transition: background 0.15s, border-color 0.15s;
    }
    .mtv-line.active-line {
      background: #fffbeb;
      border-color: #f59e0b;
    }
    .mtv-pred-card {
      background: var(--soft);
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 11px 13px;
      margin-bottom: 9px;
    }
    .mtv-moment-card {
      background: var(--soft);
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 10px 12px;
      margin-bottom: 9px;
    }
    .mtv-score-box {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font: 800 13px/1 Unbounded, sans-serif;
      font-variant-numeric: tabular-nums;
      padding: 6px 10px;
      border-radius: 7px;
      background: #0d2f21;
      color: #fde047;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }
    .mtv-act-tabs {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      margin-bottom: 12px;
    }
    .mtv-act-btn {
      font-size: 12px;
      font-weight: 600;
      padding: 6px 11px;
      border-radius: 6px;
      border: 1px solid var(--line);
      background: var(--soft);
      color: var(--ink);
      cursor: pointer;
      white-space: nowrap;
    }
    .mtv-act-btn.on {
      background: var(--deep);
      color: #fff;
      border-color: var(--deep);
    }
    .mtv-inline-meta {
      font-size: 12px;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }
    .mtv-sep {
      margin: 0 5px;
      opacity: 0.55;
    }
  `;
}

function genMethodLabel(generatedBy?: string): string {
  if (generatedBy === "ai") return "Сгенерировано ИИ";
  if (generatedBy === "hybrid") return "ИИ + студийная калибровка";
  return "Резервный сценарий";
}

function resolveClientArtwork(ep?: any): string {
  if (ep?.artworkUrl) return String(ep.artworkUrl);
  const tid = ep?.theme?.id;
  if (ep?.slotType === "daytime" || tid === "fnl_cup_grit") {
    return "/src/assets/images/poster_daytime_golden_1796060064270.jpg";
  }
  if (tid === "crown_race") {
    return "/src/assets/images/poster_emerald_crown_1796060063410.jpg";
  }
  if (tid === "moments_var" || tid === "scorers_spotlight") {
    return "/src/assets/images/poster_studio_azure_1796060063270.jpg";
  }
  return "/src/assets/images/poster_night_derby_1796060063361.jpg";
}

async function renderMatchTvPage(appEl: HTMLElement) {
  const APP = (window as any).__RPL_APP__;
  if (!APP) return;
  const { api, e, toast, S } = APP;
  ensureMatchTvStyles();

  let activeTimer: ReturnType<typeof setInterval> | null = null;
  const stopTimer = () => {
    if (activeTimer) {
      clearInterval(activeTimer);
      activeTimer = null;
    }
  };
  (S as any).matchCleanup = stopTimer;

  let data = await api("/tv/current").catch((err: any) => ({ ok: 0, error: err?.message || "Ошибка загрузки" }));
  if (!appEl.isConnected) return;

  let currentEp: any = data?.episode || null;
  let serverOffsetMs = data?.serverNow ? data.serverNow - Date.now() : 0;
  let viewMode: "live" | "full" | "replay" = "live";
  let replaySpeed = 1;
  let replayStartedClientMs = Date.now();
  let actFilter: number | "all" = "all";
  let speakerFilter = "";
  let selectedRoundKey = currentEp?.focusedRound?.roundKey || data?.availablePlayedRounds?.[0]?.roundKey || "";
  let selectedSlotType: "midnight" | "daytime" =
    currentEp?.slotType === "daytime" || (data?.doubleRoundInfo?.isDoubleRoundDay && data?.scheduleConfig?.secondSlotMode !== "disabled")
      ? "daytime"
      : "midnight";
  let genErrorMsg = "";
  let schedSaveMsg = "";

  const isAdmin = S.me?.role === "admin";

  const computePlaybackState = () => {
    if (!currentEp) {
      return {
        isPosterWaiting: false,
        isAirLive: false,
        elapsedSec: 0,
        visibleLines: [] as any[],
        currentLine: null as any,
        progressPct: 0,
      };
    }
    const dur = Math.max(1, Number(currentEp.durationSec || 720));
    const lines: any[] = Array.isArray(currentEp.lines) ? currentEp.lines : [];
    const nowServerMs = Date.now() + serverOffsetMs;
    const airStart = Number(currentEp.airStartedAt || 0);
    const isPosterWaiting = airStart === 0;
    const liveElapsed = airStart > 0 ? Math.max(0, Math.floor((nowServerMs - airStart) / 1000)) : 0;
    const isAirLive = airStart > 0 && liveElapsed < dur;

    let effectiveElapsed = dur;
    if (viewMode === "full") {
      effectiveElapsed = dur;
    } else if (viewMode === "replay") {
      effectiveElapsed = Math.min(dur, Math.floor(((Date.now() - replayStartedClientMs) / 1000) * replaySpeed));
    } else if (isPosterWaiting) {
      effectiveElapsed = 0;
    } else {
      effectiveElapsed = isAirLive ? liveElapsed : dur;
    }

    const visibleLines =
      viewMode === "full" || (!isAirLive && !isPosterWaiting && viewMode === "live")
        ? lines
        : isPosterWaiting && viewMode === "live"
          ? []
          : lines.filter((l) => Number(l.startSec || 0) <= effectiveElapsed);

    const currentLine =
      (isAirLive || viewMode === "replay") && visibleLines.length
        ? visibleLines[visibleLines.length - 1]
        : !isPosterWaiting && lines.length
          ? lines[lines.length - 1]
          : null;

    const progressPct = Math.max(0, Math.min(100, Math.round((effectiveElapsed / dur) * 100)));

    return { isPosterWaiting, isAirLive, elapsedSec: effectiveElapsed, visibleLines, currentLine, progressPct };
  };

  const renderRoundSelectHtml = (rounds: any[]) => {
    if (!rounds.length) {
      return `<select id="mtv_round_select" class="mtv-round-select" disabled><option value="">Нет сыгранных туров</option></select>`;
    }
    return `
      <select id="mtv_round_select" class="mtv-round-select" aria-label="Сыгранный тур для разбора">
        ${rounds.map((r: any) => {
          const sel = r.roundKey === selectedRoundKey ? "selected" : "";
          const statusNote = r.isComplete ? "полный тур" : `${r.playedCount}/${r.totalInRound} матчей`;
          return `<option value="${e(r.roundKey)}" ${sel}>${e(r.displayTitle)} (${statusNote}${r.latestDate ? ` · ${e(r.latestDate)}` : ""})</option>`;
        }).join("")}
      </select>
    `;
  };

  const renderSlotSelectHtml = () => {
    return `
      <select id="mtv_slot_select" class="mtv-slot-select" aria-label="Слот выпуска">
        <option value="midnight" ${selectedSlotType === "midnight" ? "selected" : ""}>Основной выпуск (Ночной разбор)</option>
        <option value="daytime" ${selectedSlotType === "daytime" ? "selected" : ""}>Доп. выпуск дня (Дневной/вечерний разбор)</option>
      </select>
    `;
  };

  const renderScheduleRowHtml = () => {
    const sc = data?.scheduleConfig || { secondSlotMode: "auto_on_round_or_time", secondSlotTime: "18:00", posterLeadMinutes: 4 };
    return `
      <div class="mtv-admin-row" style="font-size:12px;color:#cbd5e1">
        <span style="white-space:nowrap">Если 2 тура в день:</span>
        <select id="mtv_sched_mode" class="mtv-slot-select" aria-label="Правило второго выпуска в день">
          <option value="auto_on_round_or_time" ${sc.secondSlotMode === "auto_on_round_or_time" ? "selected" : ""}>Авто после 1-го тура или по графику</option>
          <option value="fixed_time" ${sc.secondSlotMode === "fixed_time" ? "selected" : ""}>По заданному времени</option>
          <option value="disabled" ${sc.secondSlotMode === "disabled" ? "selected" : ""}>Только основной выпуск</option>
        </select>
        <input type="time" id="mtv_sched_time" class="mtv-time-input" value="${e(sc.secondSlotTime || "18:00")}" aria-label="Время дополнительного выпуска" ${sc.secondSlotMode === "disabled" ? "disabled" : ""} />
        <button class="btn sm alt" id="mtv_save_sched" style="white-space:nowrap">Сохранить график</button>
        ${schedSaveMsg ? `<span style="color:#86efac">${e(schedSaveMsg)}</span>` : ""}
      </div>
    `;
  };

  const renderAll = () => {
    if (!appEl.isConnected) {
      stopTimer();
      return;
    }

    const pb = computePlaybackState();
    const archiveMeta: any[] = Array.isArray(data?.archiveMeta) ? data.archiveMeta : [];
    const leaderboard: any[] = Array.isArray(data?.expertLeaderboard) ? data.expertLeaderboard : [];
    const availableRounds: any[] = Array.isArray(data?.availablePlayedRounds) ? data.availablePlayedRounds : [];
    const sc = data?.scheduleConfig || { secondSlotMode: "auto_on_round_or_time", secondSlotTime: "18:00", posterLeadMinutes: 4 };
    const doubleInfo = data?.doubleRoundInfo || { isDoubleRoundDay: false, reason: "" };

    if (availableRounds.length && !availableRounds.some((r) => r.roundKey === selectedRoundKey)) {
      selectedRoundKey = availableRounds[0].roundKey;
    }

    if (!currentEp) {
      const emptyHeroArt = "/src/assets/images/poster_studio_azure_1796060063270.jpg";
      appEl.innerHTML = `
        <div class="mtv-hero" style="background:linear-gradient(135deg,#090e1a 0%,#121c30 58%,#2a0d16 100%)">
          <img class="mtv-hero-bg-art" src="${emptyHeroArt}" alt="" aria-hidden="true" referrerPolicy="no-referrer" />
          <div class="mtv-hero-scrim"></div>
          <div class="mtv-hero-inner">
          <div class="mtv-tagline" style="color:#fbbf24">ТВ · СТУДИЙНАЯ ПРОГРАММА</div>
          <h1 class="mtv-title">Аналитическая телепрограмма «Ночной разбор»</h1>
          <div class="mtv-sub">
            Сначала выходит афиша без спойлеров, а затем запускается основной студийный эфир.
            ${sc.secondSlotMode !== "disabled"
              ? `Если на один день выпадает 2 тура, для первого тура выходит отдельный дополнительный выпуск, а для второго — основной.`
              : ""}
          </div>
          ${doubleInfo.isDoubleRoundDay ? `
            <div style="margin-top:10px;font-size:12.5px;color:#fde047">
              Сегодня двойной игровой день (2 тура): для 1-го тура предусмотрен отдельный дополнительный выпуск, для 2-го — основной выпуск дня.
            </div>
          ` : ""}
          ${availableRounds.length ? `
            <div style="margin-top:10px;font-size:13px;color:#e2e8f0">
              Доступно сыгранных туров для ИИ-разбора: <b>${availableRounds.length}</b> (ближайший: <b>${e(availableRounds[0].displayTitle)}</b>, ${availableRounds[0].playedCount} матчей).
            </div>
          ` : ""}
          ${isAdmin ? `
            <div class="mtv-admin-bar">
              <div class="mtv-admin-row">
                ${renderRoundSelectHtml(availableRounds)}
                ${renderSlotSelectHtml()}
                <button class="btn sm alt" id="mtv_gen_poster" style="white-space:nowrap">Выпустить афишу (ИИ)</button>
                <button class="btn sm" id="mtv_gen_now" style="background:#dc2626;white-space:nowrap">Сгенерировать выпуск по туру (ИИ)</button>
              </div>
              ${renderScheduleRowHtml()}
              <label style="display:inline-flex;align-items:center;gap:6px;margin:0;color:#e2e8f0;font-weight:500;font-size:12.5px;width:auto">
                <input type="checkbox" id="mtv_pub_tg" style="width:auto" checked> Дублировать в Telegram «ТВ»
              </label>
              ${genErrorMsg ? `<div class="mtv-error-box">${e(genErrorMsg)}</div>` : ""}
            </div>
          ` : `
            <div style="margin-top:14px;font-size:13px;color:#cbd5e1">
              Выпуск ещё не сформирован. Войдите как администратор, чтобы запустить ИИ-генерацию разбора конкретного тура, или дождитесь плановой афиши.
            </div>
          `}
          </div>
        </div>
        <div class="panel">
          <h3>Состав экспертов студии «ТВ»</h3>
          <div class="mtv-cast-grid">
            ${(data?.expertsCatalog || []).map((ex: any) => `
              <div class="mtv-expert-card">
                <span class="mtv-ava" style="background:${e(ex.accent)}">${e(ex.initials)}</span>
                <div style="min-width:0">
                  <div style="font-weight:700;font-size:13.5px">${e(ex.name)}</div>
                  <div class="small muted">${e(ex.badge)} · ${e(ex.specialty)}</div>
                </div>
              </div>
            `).join("")}
          </div>
        </div>`;
      bindEvents();
      return;
    }

    const th = currentEp.theme || {
      bgStart: "#090e1a",
      bgMid: "#121c30",
      bgEnd: "#2a0d16",
      accentPrimary: "#dc2626",
      accentSecondary: "#f59e0b",
      badgeBg: "#dc2626",
      tagline: "АФИША ПРОГРАММЫ · ТВ",
      dedicationTitle: currentEp.subtitle || "Разбор сыгранного тура",
      dedicationSubtitle: "Разбор моментов, следующего тура и сценариев матчей",
    };

    const epBrand = String(currentEp.showBrand || (currentEp.slotType === "daytime" ? "Дневной разбор" : "Ночной разбор"));
    const epBrandUpper = epBrand.toUpperCase();
    const focusedRound = currentEp.focusedRound || null;
    const roundTitle = focusedRound?.displayTitle || currentEp.snapshotMeta?.focusedRoundTitle || "Сыгранный тур";
    const hideSpoilersInPreShow = pb.isPosterWaiting && viewMode === "live";

    const filteredLines = pb.visibleLines.filter((ln) => {
      if (actFilter !== "all" && ln.actIndex !== actFilter) return false;
      if (speakerFilter && ln.speakerId !== speakerFilter) return false;
      return true;
    });

    const isStreamingNow = pb.isAirLive || (viewMode === "replay" && pb.elapsedSec < Number(currentEp.durationSec || 720));
    const displayLines = isStreamingNow ? [...filteredLines].reverse() : filteredLines;
    const predMap = new Map<string, any>((currentEp.predictions || []).map((p: any) => [p.id, p]));
    const posterAgenda: string[] = Array.isArray(currentEp.posterAgenda) && currentEp.posterAgenda.length
      ? currentEp.posterAgenda
      : (currentEp.highlights || []);

    const posterSrc = `/api/tv/poster/${encodeURIComponent(currentEp.id)}.png?v=${encodeURIComponent(String(currentEp.posterPublishedAt || currentEp.createdAt || 1))}&r=4`;
    const epArtUrl = resolveClientArtwork(currentEp);

    appEl.innerHTML = `
      <div class="mtv-hero" style="background:linear-gradient(135deg,${e(th.bgStart)} 0%,${e(th.bgMid)} 56%,${e(th.bgEnd)} 100%)">
        <img class="mtv-hero-bg-art" src="${e(epArtUrl)}" alt="" aria-hidden="true" referrerPolicy="no-referrer" />
        <div class="mtv-hero-scrim"></div>
        <div class="mtv-hero-inner">
        <div class="mtv-meta-strip">
          <div class="row" style="gap:10px;flex-wrap:wrap">
            ${pb.isAirLive
              ? `<span class="mtv-live-flag"><span class="mtv-live-dot"></span>В ЭФИРЕ ТВ</span>`
              : pb.isPosterWaiting
                ? `<span class="mtv-poster-flag" style="background:${e(th.badgeBg || "#d97706")}">АФИША ПРОГРАММЫ</span>`
                : viewMode === "replay" && isStreamingNow
                  ? `<span class="mtv-live-flag" style="background:#d97706"><span class="mtv-live-dot"></span>ПОВТОР ЭФИРА · ${replaySpeed}x</span>`
                  : `<span class="mtv-arch-flag">ЗАПИСЬ ВЫПУСКА №${currentEp.episodeNumber} · ${e(epBrandUpper)}</span>`}
            <span>${e(currentEp.dateLabelRu)} · ${e(roundTitle)} · ${e(genMethodLabel(currentEp.generatedBy))}</span>
          </div>
        </div>

        <div class="mtv-tagline" style="color:${e(th.accentSecondary || "#fbbf24")}">${e(th.tagline || "")}</div>
        <h1 class="mtv-title">${e(currentEp.title)}</h1>
        <div class="mtv-dedication">${e(th.dedicationTitle || "")}</div>
        <div class="mtv-sub">${e(th.dedicationSubtitle || currentEp.subtitle || "")}</div>
        ${doubleInfo.isDoubleRoundDay ? `
          <div style="margin-top:8px;font-size:12.5px;color:#fde047">
            Сегодня 2 тура в один день: первый выпуск выходит отдельным дополнительным слотом, второй — основным выпуском дня.
          </div>
        ` : ""}

        <div class="mtv-poster-wrap">
          <div>
            <div class="mtv-poster-frame" id="mtv_poster_open" title="Нажмите, чтобы открыть афишу крупно">
              <img
                class="mtv-poster-img"
                src="${posterSrc}"
                alt="Афиша программы ${e(epBrand)} — выпуск №${currentEp.episodeNumber}"
                referrerPolicy="no-referrer"
                onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex';"
              />
              <div class="mtv-poster-fallback" style="display:none;background-image:linear-gradient(rgba(6,10,20,0.62),rgba(6,10,20,0.82)),url('${e(epArtUrl)}')">
                <div style="font:800 16px Unbounded,sans-serif;color:#fde047;margin-bottom:6px">ТВ · ${e(epBrandUpper)}</div>
                <div style="font-weight:700">Афиша выпуска №${currentEp.episodeNumber} · ${e(roundTitle)}</div>
              </div>
            </div>
            <div class="mtv-poster-actions">
              <button type="button" class="btn sm alt" id="mtv_zoom_poster" style="white-space:nowrap">Открыть афишу крупно</button>
              <a class="btn sm alt" href="${posterSrc}" download="afisha-tv-${currentEp.episodeNumber}.png" style="white-space:nowrap;text-decoration:none">Скачать PNG</a>
            </div>
          </div>
          <div>
            <div style="font:700 12.5px Unbounded,sans-serif;color:${e(th.accentSecondary || "#fde047")};margin-bottom:6px">${e(currentEp.posterHeadline || "АФИША ПРОГРАММЫ БЕЗ СПОЙЛЕРОВ")}</div>
            <div class="mtv-sub" style="color:#e2e8f0;margin-bottom:8px">${e(currentEp.posterPreviewText || th.dedicationSubtitle || "")}</div>
            <ul class="mtv-agenda-list">
              ${posterAgenda.slice(0, 5).map((item: string, idx: number) => {
                const clean = String(item || "").replace(/^0?\d+\.\s*/, "");
                return `<li><span class="mtv-agenda-num" style="color:${e(idx % 2 === 0 ? (th.accentSecondary || "#fbbf24") : (th.accentPrimary || "#ef4444"))}">0${idx + 1}</span><span>${e(clean)}</span></li>`;
              }).join("")}
            </ul>
          </div>
        </div>

        <div class="mtv-prog-track"><div class="mtv-prog-fill" style="width:${pb.progressPct}%;background:linear-gradient(90deg,${e(th.accentPrimary || "#dc2626")} 0%,${e(th.accentSecondary || "#f59e0b")} 100%)"></div></div>
        <div class="row sp" style="margin-top:10px;font-size:12.5px;color:#cbd5e1;flex-wrap:wrap;gap:8px;font-variant-numeric:tabular-nums">
          <span>Ход эфира: <b>${pb.progressPct}%</b></span>
          <div class="row" style="gap:6px;flex-wrap:wrap">
            ${!pb.isAirLive ? `
              <button class="btn sm ${viewMode === "replay" ? "" : "alt"}" id="mtv_btn_replay" style="white-space:nowrap">${pb.isPosterWaiting ? "Предпросмотр эфира" : "Смотреть как прямой эфир"}</button>
              ${viewMode === "replay" ? `<button class="btn sm alt" id="mtv_btn_speed" style="white-space:nowrap">Скорость: ${replaySpeed}x</button>` : ""}
            ` : ""}
            <button class="btn sm ${viewMode === "full" ? "" : "alt"}" id="mtv_btn_full" style="white-space:nowrap">${viewMode === "full" ? "Скрыть стенограмму" : "Показать весь разбор"}</button>
          </div>
        </div>

        ${isAdmin ? `
        <div class="mtv-admin-bar">
          <div class="mtv-admin-row">
            ${renderRoundSelectHtml(availableRounds)}
            ${renderSlotSelectHtml()}
            <button class="btn sm alt" id="mtv_gen_poster" style="white-space:nowrap">Выпустить афишу (ИИ)</button>
            <button class="btn sm" id="mtv_gen_now" style="background:#dc2626;white-space:nowrap">Сгенерировать выпуск по туру (ИИ)</button>
            <button class="btn sm alt" id="mtv_replay_live_srv" style="white-space:nowrap">${pb.isPosterWaiting ? "Запустить этот выпуск в эфир" : "Перезапустить прямой эфир"}</button>
          </div>
          ${renderScheduleRowHtml()}
          <label style="display:inline-flex;align-items:center;gap:6px;margin:0;color:#e2e8f0;font-weight:500;font-size:12.5px;width:auto">
            <input type="checkbox" id="mtv_pub_tg" style="width:auto" checked> Дублировать в Telegram «ТВ»
          </label>
          ${genErrorMsg ? `<div class="mtv-error-box">${e(genErrorMsg)}</div>` : ""}
        </div>` : ""}
        </div>
      </div>

      <div class="mtv-cast-grid">
        ${(currentEp.cast || []).map((ex: any) => {
          const isSpeaking = pb.currentLine?.speakerId === ex.id && isStreamingNow;
          const isFiltered = speakerFilter === ex.id;
          return `
            <div class="mtv-expert-card ${isSpeaking ? "speaking" : ""} ${isFiltered ? "filtered" : ""}" data-speaker="${e(ex.id)}" title="${e(ex.specialty)}">
              <span class="mtv-ava" style="background:${e(ex.accent)}">${e(ex.initials)}</span>
              <div style="min-width:0">
                <div style="font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(ex.name)}</div>
                <div class="small muted" style="font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(ex.badge)}</div>
              </div>
            </div>
          `;
        }).join("")}
      </div>

      <div class="grid g2" style="grid-template-columns:minmax(0, 1.55fr) minmax(0, 1fr);align-items:start">
        <div>
          ${hideSpoilersInPreShow ? `
            <div class="mtv-preshow-box">
              <div class="mtv-meta-strip" style="margin-bottom:8px">
                <span style="color:#fde047;font-weight:700">АФИША ОПУБЛИКОВАНА</span>
                <span>Скоро старт эфира</span>
              </div>
              <div style="font:700 16px Unbounded,sans-serif;margin-bottom:6px">${e(th.dedicationTitle || "")}</div>
              <div class="small" style="color:#cbd5e1;line-height:1.55">
                Выпуск №${currentEp.episodeNumber} по туру <b>${e(roundTitle)}</b> готов.
                Чтобы сохранить интригу до начала эфира, счёта разобранных матчей и прогнозы экспертов скрыты. Вы можете дождаться эфира или открыть стенограмму досрочно кнопками выше.
              </div>
            </div>
          ` : ""}

          ${pb.currentLine && isStreamingNow ? `
            <div class="mtv-spotlight">
              <div class="mtv-meta-strip" style="margin-bottom:6px">
                <span style="color:#fca5a5;font-weight:700">В СТУДИИ СЕЙЧАС</span>
                <span style="color:#93c5fd">${e(pb.currentLine.actTitle)}</span>
              </div>
              <div style="font-weight:700;font-size:15px;margin-bottom:6px;color:#fde047">${e(pb.currentLine.speakerName)} <span style="font-weight:500;font-size:12px;color:#cbd5e1">(${e(pb.currentLine.speakerBadge)})</span></div>
              <div style="font-size:15px;line-height:1.5">«${e(pb.currentLine.text)}»</div>
            </div>
          ` : ""}

          <div class="panel">
            <div class="row sp" style="margin-bottom:10px;gap:8px;flex-wrap:wrap">
              <h3 style="margin:0">Стенограмма эфира</h3>
              ${speakerFilter ? `<button class="btn sm alt" id="mtv_clear_sp">Сбросить фильтр спикера ✕</button>` : ""}
            </div>

            <div class="mtv-act-tabs">
              <button class="mtv-act-btn ${actFilter === "all" ? "on" : ""}" data-act="all">Все ${(currentEp.acts || []).length || 7} блоков</button>
              ${(currentEp.acts || []).map((a: any) => `
                <button class="mtv-act-btn ${actFilter === a.actIndex ? "on" : ""}" data-act="${a.actIndex}" title="${e(a.subtitle)}">
                  ${a.actIndex + 1}. ${e(String(a.title || "").split(":")[0].slice(0, 24))}
                </button>
              `).join("")}
            </div>

            <div class="mtv-feed">
              ${displayLines.map((ln: any) => {
                const isCur = pb.currentLine?.id === ln.id && isStreamingNow;
                const predObj = ln.predictionId ? predMap.get(ln.predictionId) : null;
                return `
                  <div class="mtv-line ${isCur ? "active-line" : ""}">
                    <div class="row sp" style="margin-bottom:4px;gap:6px;flex-wrap:wrap">
                      <div>
                        <strong style="font-size:13.5px;color:${e(ln.accent || "var(--deep)")}">${e(ln.speakerName)}</strong>
                        <span class="mtv-inline-meta"><span class="mtv-sep">·</span>${e(ln.speakerBadge)}<span class="mtv-sep">·</span>${e(ln.topicTag)}</span>
                      </div>
                    </div>
                    <div style="font-size:14px;line-height:1.52">${e(ln.text)}</div>
                    ${predObj ? `
                      <div style="margin-top:8px;padding:8px 10px;border-radius:7px;background:#ecfdf5;border:1px solid #a7f3d0;font-size:12.5px">
                        <b>Сценарий и прогноз счёта:</b> ${e(predObj.homeName)} — ${e(predObj.awayName)} → <b>${e(predObj.predictedScore)}</b> · <i>${e(predObj.scenarioTitle)}</i>
                      </div>
                    ` : ""}
                  </div>
                `;
              }).join("")}
              ${!displayLines.length ? `<div class="empty">${hideSpoilersInPreShow ? `Афиша программы опубликована. Скоро старт эфира — или нажмите «Показать весь разбор» / «Предпросмотр эфира» выше.` : "Эфир продолжается или реплики не подходят под фильтр."}</div>` : ""}
            </div>
          </div>
        </div>

        <div>
          ${hideSpoilersInPreShow ? `
            <div class="panel">
              <h3>Матчи тура в разборе: ${e(roundTitle)}</h3>
              <div class="small muted" style="margin-bottom:10px">Счёта и переломные моменты откроются в эфире — без спойлеров на афише.</div>
              ${(focusedRound?.matchPairs || []).length ? focusedRound.matchPairs.map((mp: any) => `
                <div class="row sp" style="padding:8px 0;border-bottom:1px solid var(--line);gap:8px">
                  <div style="font-weight:600;font-size:13px">${e(mp.homeName)} — ${e(mp.awayName)}</div>
                  <span class="small muted">${mp.derby ? "Дерби" : "В эфире"}</span>
                </div>
              `).join("") : `<div class="empty">Список матчей тура появится к началу эфира.</div>`}
            </div>

            ${(currentEp.todayMatchesPreview || []).length ? `
            <div class="panel">
              <h3>Анонс следующего тура</h3>
              <div class="small muted" style="margin-bottom:8px">Прогнозы счёта от экспертов прозвучат в финале программы.</div>
              ${currentEp.todayMatchesPreview.map((m: any) => `
                <div class="row sp" style="padding:7px 0;border-bottom:1px solid var(--line);gap:8px">
                  <div>
                    <div style="font-weight:600;font-size:13px"><a href="#/match/${e(m.id)}">${e(m.pair)}</a></div>
                    <div class="small muted">${e(m.compLabel)} · ${e(m.round)}</div>
                  </div>
                  <span class="small muted" style="font-variant-numeric:tabular-nums">${e(m.time)}</span>
                </div>
              `).join("")}
            </div>` : ""}
          ` : `
            <div class="panel">
              <h3>Разбор сыгранного тура: ${e(roundTitle)}</h3>
              ${(currentEp.playedMomentsPreview || []).length ? currentEp.playedMomentsPreview.map((m: any) => `
                <div class="mtv-moment-card">
                  <div class="row sp" style="margin-bottom:4px;gap:6px">
                    <a href="#/match/${e(m.fixtureId)}" style="font-weight:700;font-size:13.5px">${e(m.pair)}</a>
                    <span class="mtv-score-box">${e(m.score)}</span>
                  </div>
                  ${m.motm ? `<div class="small" style="color:var(--deep);font-weight:600;margin-bottom:3px">Лучший игрок: ${e(m.motm)}</div>` : ""}
                  ${(m.keyMoments || []).map((km: string) => `<div class="small muted" style="margin-top:3px">• ${e(km)}</div>`).join("")}
                </div>
              `).join("") : `<div class="empty">В этом выпуске разобран обзор последних туров.</div>`}
            </div>

            <div class="panel">
              <h3>Сценарии и прогнозы счёта (${e(currentEp.upcomingRoundTitle || "следующий тур")})</h3>
              ${(currentEp.predictions || []).length ? currentEp.predictions.map((p: any) => {
                const statusLabel =
                  p.status === "exact"
                    ? `Точный счёт +3 (${e(p.resultScore || "")})`
                    : p.status === "outcome"
                      ? `Угадан исход +1 (${e(p.resultScore || "")})`
                      : p.status === "missed"
                        ? `Мимо (${e(p.resultScore || "")})`
                        : p.status === "void"
                          ? "Отменён"
                          : "Ожидает матча";
                const statusColor =
                  p.status === "exact" ? "#15803d" : p.status === "outcome" ? "#1d4ed8" : p.status === "missed" ? "#b91c1c" : "var(--muted)";
                return `
                  <div class="mtv-pred-card">
                    <div class="row sp" style="margin-bottom:4px;gap:6px">
                      <span style="font-weight:700;color:${e(p.expertAccent || "#1b5c3f")}">${e(p.expertName)}</span>
                      <span class="small" style="font-weight:600;color:${statusColor};font-variant-numeric:tabular-nums">${statusLabel}</span>
                    </div>
                    <div class="row sp" style="gap:8px;align-items:center">
                      <div style="min-width:0">
                        <div style="font-weight:600;font-size:13.5px">
                          <a href="#/match/${e(p.fixtureId)}">${e(p.homeName)} — ${e(p.awayName)}</a>
                        </div>
                        <div class="small muted" style="font-variant-numeric:tabular-nums">${e(p.compLabel)} · ${e(p.matchDate)} ${e(p.matchTime)}</div>
                      </div>
                      <span class="mtv-score-box">${e(p.predictedScore)}</span>
                    </div>
                    <div style="font-weight:600;font-size:12.5px;margin-top:6px;color:var(--deep)">${e(p.scenarioTitle)}</div>
                    <div class="small muted" style="margin-top:2px;line-height:1.42">${e(p.scenarioText)}</div>
                  </div>
                `;
              }).join("") : `<div class="empty">На ближайший игровой день сценариев пока нет.</div>`}
            </div>

            ${(currentEp.todayMatchesPreview || []).length ? `
            <div class="panel">
              <h3>Матчи следующего тура</h3>
              ${currentEp.todayMatchesPreview.map((m: any) => `
                <div class="row sp" style="padding:7px 0;border-bottom:1px solid var(--line);gap:8px">
                  <div>
                    <div style="font-weight:600;font-size:13px"><a href="#/match/${e(m.id)}">${e(m.pair)}</a></div>
                    <div class="small muted">${e(m.compLabel)} · ${e(m.round)}</div>
                  </div>
                  <span class="small muted" style="font-variant-numeric:tabular-nums">${e(m.time)}</span>
                </div>
              `).join("")}
            </div>` : ""}

            ${(currentEp.settledPrevSummary || []).length ? `
            <div class="panel">
              <h3>Проверка прошлых прогнозов в эфире</h3>
              ${currentEp.settledPrevSummary.map((s: any) => `
                <div class="row sp" style="padding:7px 0;border-bottom:1px solid var(--line);font-size:13px;gap:6px">
                  <div>
                    <b>${e(s.expertName)}</b> · ${e(s.matchTitle)}<br>
                    <span class="small muted" style="font-variant-numeric:tabular-nums">Прогноз: <b>${e(s.predictedScore)}</b> · Счёт: <b>${e(s.resultScore)}</b></span>
                  </div>
                  <span style="font-weight:700;font-variant-numeric:tabular-nums;color:${s.status === "exact" ? "#15803d" : s.status === "outcome" ? "#1d4ed8" : "#b91c1c"}">
                    ${s.status === "exact" ? "+3 (точно)" : s.status === "outcome" ? "+1 (исход)" : "0"}
                  </span>
                </div>
              `).join("")}
            </div>` : ""}
          `}

          <div class="panel">
            <h3>Рейтинг точности экспертов</h3>
            <div class="wrap">
              <table style="font-variant-numeric:tabular-nums">
                <thead><tr><th>Эксперт</th><th>Прогнозов</th><th>Точно/Исх</th><th>%</th><th>Очки</th></tr></thead>
                <tbody>
                  ${leaderboard.filter((x) => x.totalPredictions > 0 || x.expertId === "genich" || x.expertId === "arshavin").slice(0, 8).map((row: any) => `
                    <tr>
                      <td><b>${e(row.expertName)}</b></td>
                      <td>${row.totalPredictions}</td>
                      <td>${row.exactHits}/${row.outcomeHits}</td>
                      <td>${row.accuracyPct}%</td>
                      <td style="font-weight:700;color:var(--green)">${row.points}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>

          <div class="panel">
            <h3>Архив выпусков</h3>
            ${archiveMeta.map((ep: any) => {
              const epSlotName = ep.showBrand || (ep.slotType === "daytime" ? "Дневной разбор" : "Ночной разбор");
              return `
              <div class="row sp" style="padding:7px 0;border-bottom:1px solid var(--line);gap:8px">
                <div style="min-width:0">
                  <div style="font-weight:600;font-size:13px">№${ep.episodeNumber} · ${e(ep.dateLabelRu)} · ${e(epSlotName)}${ep.focusedRoundTitle ? ` · ${e(ep.focusedRoundTitle)}` : ""}</div>
                  <div class="small muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(ep.dedicationTitle || "")}</div>
                  <div class="small muted">${e(genMethodLabel(ep.generatedBy))}</div>
                </div>
                <button class="btn sm ${ep.id === currentEp.id ? "" : "alt"}" data-load-ep="${e(ep.id)}" style="white-space:nowrap">${ep.id === currentEp.id ? "Открыт" : "Открыть"}</button>
              </div>
            `;
            }).join("")}
          </div>
        </div>
      </div>
    `;

    bindEvents();
  };

  const bindEvents = () => {
    const roundSelect = document.getElementById("mtv_round_select") as HTMLSelectElement | null;
    if (roundSelect) {
      roundSelect.onchange = () => {
        selectedRoundKey = roundSelect.value;
      };
    }

    const slotSelect = document.getElementById("mtv_slot_select") as HTMLSelectElement | null;
    if (slotSelect) {
      slotSelect.onchange = () => {
        selectedSlotType = slotSelect.value === "daytime" ? "daytime" : "midnight";
      };
    }

    const schedModeEl = document.getElementById("mtv_sched_mode") as HTMLSelectElement | null;
    const schedTimeEl = document.getElementById("mtv_sched_time") as HTMLInputElement | null;
    if (schedModeEl && schedTimeEl) {
      schedModeEl.onchange = () => {
        schedTimeEl.disabled = schedModeEl.value === "disabled";
      };
    }

    const saveSchedBtn = document.getElementById("mtv_save_sched") as HTMLButtonElement | null;
    if (saveSchedBtn) {
      saveSchedBtn.onclick = async () => {
        const modeVal = (document.getElementById("mtv_sched_mode") as HTMLSelectElement | null)?.value || "auto_on_round_or_time";
        const timeVal = (document.getElementById("mtv_sched_time") as HTMLInputElement | null)?.value || "18:00";
        saveSchedBtn.disabled = true;
        try {
          const res = await api("/admin/tv/schedule", {
            secondSlotMode: modeVal,
            secondSlotTime: timeVal,
          });
          schedSaveMsg = "Сохранено";
          toast(res?.message || "График второго выпуска сохранён!");
          data = await api("/tv/current");
          serverOffsetMs = data?.serverNow ? data.serverNow - Date.now() : 0;
          renderAll();
        } catch (err: any) {
          toast(err?.message || "Не удалось сохранить график", true);
          saveSchedBtn.disabled = false;
        }
      };
    }

    const genPosterBtn = document.getElementById("mtv_gen_poster") as HTMLButtonElement | null;
    if (genPosterBtn) {
      genPosterBtn.onclick = async () => {
        const pubTg = Boolean((document.getElementById("mtv_pub_tg") as HTMLInputElement | null)?.checked);
        const rk = (document.getElementById("mtv_round_select") as HTMLSelectElement | null)?.value || selectedRoundKey;
        const st: "midnight" | "daytime" =
          ((document.getElementById("mtv_slot_select") as HTMLSelectElement | null)?.value as any) === "daytime"
            ? "daytime"
            : "midnight";
        const customTime = (document.getElementById("mtv_sched_time") as HTMLInputElement | null)?.value || undefined;
        selectedSlotType = st;
        genErrorMsg = "";
        schedSaveMsg = "";
        genPosterBtn.disabled = true;
        genPosterBtn.textContent = "Генерируем афишу ИИ…";
        try {
          const res = await api("/admin/tv/generate", {
            mode: "poster_only",
            useAi: true,
            airLive: false,
            slotType: st,
            posterTime: st === "daytime" ? customTime : undefined,
            roundKey: rk || undefined,
            publishTelegram: pubTg,
          });
          toast(res?.message || "ИИ-афиша выпуска создана!");
          data = await api("/tv/current");
          currentEp = data?.episode || res?.episode;
          serverOffsetMs = data?.serverNow ? data.serverNow - Date.now() : 0;
          selectedRoundKey = currentEp?.focusedRound?.roundKey || selectedRoundKey;
          viewMode = "live";
          actFilter = "all";
          speakerFilter = "";
          renderAll();
        } catch (err: any) {
          genErrorMsg = err?.message || "Не удалось выпустить афишу через ИИ";
          toast(genErrorMsg, true);
          renderAll();
        }
      };
    }

    const genBtn = document.getElementById("mtv_gen_now") as HTMLButtonElement | null;
    if (genBtn) {
      genBtn.onclick = async () => {
        const pubTg = Boolean((document.getElementById("mtv_pub_tg") as HTMLInputElement | null)?.checked);
        const rk = (document.getElementById("mtv_round_select") as HTMLSelectElement | null)?.value || selectedRoundKey;
        const st: "midnight" | "daytime" =
          ((document.getElementById("mtv_slot_select") as HTMLSelectElement | null)?.value as any) === "daytime"
            ? "daytime"
            : "midnight";
        const customTime = (document.getElementById("mtv_sched_time") as HTMLInputElement | null)?.value || undefined;
        selectedSlotType = st;
        genErrorMsg = "";
        schedSaveMsg = "";
        genBtn.disabled = true;
        genBtn.textContent = "ИИ пишет разбор тура…";
        try {
          const res = await api("/admin/tv/generate", {
            mode: "launch",
            useAi: true,
            airLive: true,
            slotType: st,
            posterTime: st === "daytime" ? customTime : undefined,
            roundKey: rk || undefined,
            publishTelegram: pubTg,
          });
          toast(res?.message || "ИИ-выпуск «ТВ» запущен в эфир!");
          data = await api("/tv/current");
          currentEp = data?.episode || res?.episode;
          serverOffsetMs = data?.serverNow ? data.serverNow - Date.now() : 0;
          selectedRoundKey = currentEp?.focusedRound?.roundKey || selectedRoundKey;
          viewMode = "live";
          actFilter = "all";
          speakerFilter = "";
          renderAll();
        } catch (err: any) {
          genErrorMsg = err?.message || "Не удалось сгенерировать выпуск через ИИ";
          toast(genErrorMsg, true);
          renderAll();
        }
      };
    }

    const replaySrvBtn = document.getElementById("mtv_replay_live_srv") as HTMLButtonElement | null;
    if (replaySrvBtn && currentEp) {
      replaySrvBtn.onclick = async () => {
        const pubTg = Boolean((document.getElementById("mtv_pub_tg") as HTMLInputElement | null)?.checked);
        try {
          const res = await api("/admin/tv/replay-live", { episodeId: currentEp.id, publishTelegram: pubTg });
          toast(res?.message || "Прямой эфир запущен!");
          data = await api("/tv/current");
          currentEp = data?.episode || currentEp;
          serverOffsetMs = data?.serverNow ? data.serverNow - Date.now() : 0;
          viewMode = "live";
          renderAll();
        } catch (err: any) {
          toast(err?.message || "Ошибка запуска эфира", true);
        }
      };
    }

    const btnReplay = document.getElementById("mtv_btn_replay");
    if (btnReplay) {
      btnReplay.onclick = () => {
        if (viewMode === "replay") {
          viewMode = "full";
        } else {
          viewMode = "replay";
          replaySpeed = 1;
          replayStartedClientMs = Date.now();
        }
        renderAll();
      };
    }

    const btnSpeed = document.getElementById("mtv_btn_speed");
    if (btnSpeed) {
      btnSpeed.onclick = () => {
        const prevElapsed = Math.floor(((Date.now() - replayStartedClientMs) / 1000) * replaySpeed);
        replaySpeed = replaySpeed === 1 ? 4 : replaySpeed === 4 ? 12 : 1;
        replayStartedClientMs = Date.now() - Math.floor((prevElapsed / replaySpeed) * 1000);
        renderAll();
      };
    }

    const btnFull = document.getElementById("mtv_btn_full");
    if (btnFull) {
      btnFull.onclick = () => {
        viewMode = viewMode === "full" ? "live" : "full";
        renderAll();
      };
    }

    const clearSp = document.getElementById("mtv_clear_sp");
    if (clearSp) {
      clearSp.onclick = () => {
        speakerFilter = "";
        renderAll();
      };
    }

    appEl.querySelectorAll<HTMLElement>("[data-speaker]").forEach((el) => {
      el.onclick = () => {
        const sid = el.dataset.speaker || "";
        speakerFilter = speakerFilter === sid ? "" : sid;
        renderAll();
      };
    });

    appEl.querySelectorAll<HTMLElement>("[data-act]").forEach((el) => {
      el.onclick = () => {
        const raw = el.dataset.act || "all";
        actFilter = raw === "all" ? "all" : Number(raw);
        renderAll();
      };
    });

    appEl.querySelectorAll<HTMLButtonElement>("[data-load-ep]").forEach((el) => {
      el.onclick = async () => {
        const id = el.dataset.loadEp;
        if (!id) return;
        try {
          const r = await api(`/tv/episodes/${encodeURIComponent(id)}`);
          if (r?.episode) {
            currentEp = r.episode;
            selectedRoundKey = currentEp?.focusedRound?.roundKey || selectedRoundKey;
            viewMode = Number(currentEp.airStartedAt || 0) === 0 ? "live" : "full";
            actFilter = "all";
            speakerFilter = "";
            renderAll();
          }
        } catch (err: any) {
          toast(err?.message || "Не удалось загрузить выпуск", true);
        }
      };
    });

    const openPosterZoom = () => {
      if (!currentEp) return;
      const existing = document.getElementById("mtv_poster_modal");
      if (existing) existing.remove();
      const src = `/api/tv/poster/${encodeURIComponent(currentEp.id)}.png?v=${encodeURIComponent(String(currentEp.posterPublishedAt || currentEp.createdAt || 1))}&r=4`;
      const modal = document.createElement("div");
      modal.id = "mtv_poster_modal";
      modal.className = "mtv-lightbox";
      modal.innerHTML = `
        <div class="mtv-lightbox-inner">
          <div class="row sp" style="color:#f8fafc;gap:10px;flex-wrap:wrap">
            <span style="font-weight:700;font-size:14px">${e(currentEp.title || "Афиша программы")}</span>
            <div class="row" style="gap:8px">
              <a class="btn sm alt" href="${src}" download="afisha-tv-${currentEp.episodeNumber}.png" style="text-decoration:none;white-space:nowrap">Скачать PNG</a>
              <button type="button" class="btn sm" id="mtv_poster_modal_close" style="white-space:nowrap">Закрыть ✕</button>
            </div>
          </div>
          <img class="mtv-lightbox-img" src="${src}" alt="Афиша выпуска крупно" referrerPolicy="no-referrer" />
        </div>
      `;
      document.body.appendChild(modal);
      const closeModal = () => modal.remove();
      document.getElementById("mtv_poster_modal_close")?.addEventListener("click", closeModal);
      modal.addEventListener("click", (ev) => {
        if (ev.target === modal) closeModal();
      });
    };

    const zoomBtn = document.getElementById("mtv_zoom_poster");
    if (zoomBtn) zoomBtn.onclick = openPosterZoom;
    const posterBox = document.getElementById("mtv_poster_open");
    if (posterBox) posterBox.onclick = openPosterZoom;
  };

  renderAll();
  activeTimer = setInterval(() => {
    const pb = computePlaybackState();
    if (pb.isAirLive || viewMode === "replay") {
      renderAll();
    }
  }, 1500);
}

window.__RPL_MATCHTV__ = { renderMatchTvPage };
export { renderMatchTvPage };

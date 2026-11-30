/* Студийная аналитическая программа «ТВ»: архив из 3 последних выпусков, комфортное чтение дискуссии экспертов, портреты студии, прогнозы и админ-настройки */

declare global {
  interface Window {
    __RPL_MATCHTV__?: {
      renderMatchTvPage: (app: HTMLElement) => Promise<void>;
      renderAdminTvTab: (ab: HTMLElement, ov: any, re: () => void) => Promise<void>;
    };
  }
}

const EXPERT_AVATAR_FALLBACK: Record<string, string> = {
  cherdantsev: "/assets/aistudio/Georgiy_Cherdantsev_9f2150de.jpg",
  shnyakin: "/assets/aistudio/2e8ebf1efb61bb6b68f0347d1d691dfe65fe9d61c5cb7404726367_7dd85998.jpg",
  pisarev: "/assets/aistudio/otmazatsya-prosche-pisarev-s_318758e4.jpg",
  shirokov: "/assets/aistudio/roman-shirokov-ne-skazal-by-_8b98b888.jpg",
  lovchev: "/assets/aistudio/22f97f_no_logo_no_text_d0e2cf67.jpg",
  bubnov: "/assets/aistudio/Alexander_Bubnov_in_Moscow_Feb2015__cropped__31082582.jpg",
  lapochkin: "/assets/aistudio/ef5e1606644a9fdce96a8f656365c661660860af8b29c337858698_a856ad03.jpg",
};

function ensureMatchTvStyles() {
  if (typeof document === "undefined") return;
  let st = document.getElementById("rpl_matchtv_styles") as HTMLStyleElement | null;
  if (!st) {
    st = document.createElement("style");
    st.id = "rpl_matchtv_styles";
    document.head.appendChild(st);
  }
  st.textContent = `
    .tv-page {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    /* ─── 3-Episode Archive Switcher ─── */
    .tv-archive-strip {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
    }
    @media (max-width: 780px) {
      .tv-archive-strip {
        grid-template-columns: minmax(0, 1fr);
      }
    }
    .tv-ep-tab {
      text-align: left;
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 12px 14px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 4px;
      transition: border-color 0.16s, background 0.16s, transform 0.16s;
    }
    .tv-ep-tab:hover {
      border-color: var(--green);
      background: #fff;
      transform: translateY(-1px);
    }
    .tv-ep-tab.on {
      background: var(--deep);
      border-color: var(--deep);
      color: #f8fafc;
    }
    .tv-ep-tab-kicker {
      font: 700 11px/1.2 Unbounded, sans-serif;
      letter-spacing: 0.04em;
      color: var(--green);
    }
    .tv-ep-tab.on .tv-ep-tab-kicker {
      color: #f0c419;
    }
    .tv-ep-tab-title {
      font-weight: 700;
      font-size: 13.5px;
      line-height: 1.35;
      color: var(--ink);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .tv-ep-tab.on .tv-ep-tab-title {
      color: #ffffff;
    }
    .tv-ep-tab-sub {
      font-size: 12px;
      color: var(--muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .tv-ep-tab.on .tv-ep-tab-sub {
      color: #cbd5e1;
    }

    /* ─── Editorial Masthead & Studio Portraits ─── */
    .tv-masthead {
      background: var(--panel);
      border: 1px solid var(--line);
      border-top: 3px solid var(--deep);
      border-radius: 12px;
      padding: 22px 24px 20px;
    }
    .tv-mast-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      padding-bottom: 12px;
      margin-bottom: 14px;
      border-bottom: 1px solid var(--line);
    }
    .tv-brand-line {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      font-size: 12.5px;
      color: var(--muted);
    }
    .tv-brand-mark {
      font: 800 12px/1 Unbounded, sans-serif;
      letter-spacing: 0.06em;
      color: var(--deep);
      text-transform: uppercase;
    }
    .tv-mast-actions {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .tv-text-btn {
      background: none;
      border: 1px solid var(--line);
      border-radius: 6px;
      padding: 5px 10px;
      font-size: 12px;
      font-weight: 600;
      color: var(--deep);
      cursor: pointer;
      text-decoration: none;
      transition: background 0.15s, border-color 0.15s;
    }
    .tv-text-btn:hover {
      background: var(--soft);
      border-color: var(--green);
    }
    .tv-title {
      font: 800 clamp(21px, 2.4vw, 29px)/1.22 Unbounded, sans-serif;
      color: var(--deep);
      margin: 0 0 8px;
      text-wrap: balance;
    }
    .tv-lead {
      font-size: 15px;
      line-height: 1.55;
      color: var(--ink);
      max-width: 68ch;
      margin: 0;
    }
    .tv-double-note {
      margin-top: 8px;
      font-size: 13px;
      font-weight: 600;
      color: #92400e;
    }

    /* ─── Studio Cast Strip with Portraits ─── */
    .tv-cast-section {
      margin-top: 18px;
      padding-top: 16px;
      border-top: 1px solid var(--line);
    }
    .tv-cast-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      margin-bottom: 12px;
    }
    .tv-cast-kicker {
      font: 700 11px/1 Unbounded, sans-serif;
      letter-spacing: 0.06em;
      color: var(--muted);
      text-transform: uppercase;
    }
    .tv-cast-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(175px, 1fr));
      gap: 10px;
    }
    .tv-expert-card {
      text-align: left;
      background: var(--soft);
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 8px 10px;
      display: flex;
      align-items: center;
      gap: 10px;
      cursor: pointer;
      transition: background 0.15s, border-color 0.15s;
    }
    .tv-expert-card:hover {
      background: #fff;
      border-color: var(--green);
    }
    .tv-expert-card.on {
      background: #ecfdf5;
      border-color: var(--green);
    }
    .tv-portrait-wrap {
      position: relative;
      width: 48px;
      height: 54px;
      border-radius: 8px;
      overflow: hidden;
      flex-shrink: 0;
      background: var(--deep);
      border: 1px solid rgba(15, 23, 42, 0.1);
    }
    .tv-portrait-wrap.sm {
      width: 40px;
      height: 44px;
      border-radius: 7px;
    }
    .tv-portrait-wrap.xs {
      width: 28px;
      height: 30px;
      border-radius: 6px;
    }
    .tv-portrait-wrap.lg {
      width: 72px;
      height: 84px;
      border-radius: 10px;
    }
    .tv-portrait-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 20%;
      display: block;
    }
    .tv-portrait-fallback {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font: 700 12px Unbounded, sans-serif;
    }
    .tv-expert-name {
      font-weight: 700;
      font-size: 13px;
      line-height: 1.25;
      color: var(--ink);
    }
    .tv-expert-sub {
      font-size: 11.5px;
      line-height: 1.3;
      color: var(--muted);
      margin-top: 2px;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    /* ─── Main Editorial Two-Column Reader ─── */
    .tv-layout {
      display: grid;
      grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
      gap: 20px;
      align-items: start;
    }
    @media (max-width: 920px) {
      .tv-layout {
        grid-template-columns: minmax(0, 1fr);
      }
    }

    .tv-reader-card {
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 20px 24px 24px;
    }
    .tv-reader-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      margin-bottom: 12px;
    }
    .tv-reader-title {
      font: 700 17px/1.3 Unbounded, sans-serif;
      color: var(--deep);
      margin: 0;
    }
    .tv-section-tabs {
      display: flex;
      gap: 14px;
      flex-wrap: wrap;
      border-bottom: 1px solid var(--line);
      padding-bottom: 10px;
      margin-bottom: 6px;
    }
    .tv-sec-tab {
      background: none;
      border: 0;
      padding: 4px 0;
      font-size: 13px;
      font-weight: 600;
      color: var(--muted);
      cursor: pointer;
      border-bottom: 2px solid transparent;
      transition: color 0.15s, border-color 0.15s;
    }
    .tv-sec-tab:hover {
      color: var(--deep);
    }
    .tv-sec-tab.on {
      color: var(--deep);
      border-bottom-color: var(--green);
    }

    .tv-chapter-divider {
      margin: 22px 0 8px;
      padding: 10px 0 8px;
      border-top: 2px solid var(--deep);
      border-bottom: 1px solid var(--line);
    }
    .tv-chapter-divider:first-child {
      margin-top: 8px;
      border-top: 0;
    }
    .tv-chapter-title {
      font: 700 14.5px/1.35 Unbounded, sans-serif;
      color: var(--deep);
    }
    .tv-chapter-sub {
      font-size: 12.5px;
      color: var(--muted);
      margin-top: 2px;
    }

    .tv-replica {
      display: flex;
      align-items: flex-start;
      gap: 14px;
      padding: 15px 0;
      border-bottom: 1px solid var(--line);
    }
    .tv-replica:last-child {
      border-bottom: 0;
      padding-bottom: 0;
    }
    .tv-replica-content {
      min-width: 0;
      flex: 1;
    }
    .tv-replica-meta {
      display: flex;
      align-items: baseline;
      gap: 8px;
      flex-wrap: wrap;
      margin-bottom: 5px;
    }
    .tv-replica-speaker {
      font-weight: 700;
      font-size: 14px;
    }
    .tv-replica-topic {
      font-size: 12px;
      color: var(--muted);
    }
    .tv-replica-text {
      font-size: 15px;
      line-height: 1.65;
      color: var(--ink);
      max-width: 65ch;
      margin: 0;
    }
    .tv-pred-inline {
      margin-top: 10px;
      padding: 9px 12px;
      border-radius: 8px;
      background: var(--soft);
      border: 1px solid var(--line);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      max-width: 65ch;
    }

    /* ─── Right Editorial Sidebar ─── */
    .tv-rail {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .tv-rail-card {
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 16px 18px;
    }
    .tv-rail-card h3 {
      font: 700 14.5px/1.3 Unbounded, sans-serif;
      color: var(--deep);
      margin: 0 0 10px;
    }
    .tv-rail-row {
      padding: 11px 0;
      border-bottom: 1px solid var(--line);
    }
    .tv-rail-row:last-child {
      border-bottom: 0;
      padding-bottom: 0;
    }
    .tv-rail-row:first-of-type {
      padding-top: 2px;
    }
    .tv-score-box {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font: 800 13px/1 Unbounded, sans-serif;
      font-variant-numeric: tabular-nums;
      padding: 5px 9px;
      border-radius: 6px;
      background: var(--deep);
      color: #f0c419;
      letter-spacing: 0.04em;
      white-space: nowrap;
      flex-shrink: 0;
    }

    /* ─── Lightbox Poster Modal ─── */
    .tv-lightbox {
      position: fixed;
      inset: 0;
      z-index: 9999;
      background: rgba(5, 10, 16, 0.88);
      backdrop-filter: blur(6px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .tv-lightbox-inner {
      max-width: 1080px;
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .tv-lightbox-img {
      width: 100%;
      height: auto;
      max-height: 82vh;
      object-fit: contain;
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    /* ─── Admin TV Studio Tab ─── */
    .tv-admin-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
      gap: 12px;
    }
    .tv-admin-expert-card {
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 14px;
      display: flex;
      gap: 12px;
      align-items: flex-start;
    }

    @media (max-width: 640px) {
      .tv-masthead,
      .tv-reader-card {
        padding: 16px;
      }
      .tv-cast-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .tv-replica {
        gap: 10px;
      }
    }
  `;
}

function renderPortraitHtml(
  e: (s: any) => string,
  person: { id?: string; speakerId?: string; name?: string; speakerName?: string; avatarUrl?: string; accent?: string; initials?: string },
  size: "xs" | "sm" | "md" | "lg" = "md"
): string {
  const pid = person.id || person.speakerId || "";
  const fullName = person.name || person.speakerName || "Эксперт";
  const src = person.avatarUrl || EXPERT_AVATAR_FALLBACK[pid] || "";
  const initials =
    person.initials ||
    fullName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || "")
      .join("") ||
    "ТВ";
  const accent = person.accent || "#1b5c3f";
  const sizeClass = size === "md" ? "" : ` ${size}`;
  if (!src) {
    return `
      <div class="tv-portrait-wrap${sizeClass}">
        <div class="tv-portrait-fallback" style="background:${e(accent)}">${e(initials)}</div>
      </div>
    `;
  }
  return `
    <div class="tv-portrait-wrap${sizeClass}">
      <img
        class="tv-portrait-img"
        src="${e(src)}"
        alt="${e(fullName)}"
        loading="lazy"
        referrerPolicy="no-referrer"
        onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex';"
      />
      <div class="tv-portrait-fallback" style="display:none;background:${e(accent)}">${e(initials)}</div>
    </div>
  `;
}

function slotDisplayLabel(ep: any): string {
  return String(ep?.showBrand || (ep?.slotType === "daytime" ? "Дневной разбор" : "Ночной разбор"));
}

function expertRoleHint(ex: any): string {
  if (ex?.id === "lapochkin" || ex?.poolKind === "referee") {
    return "Судейство · экс-арбитр ФИФА";
  }
  if (ex?.poolKind === "veteran_random") {
    return ex?.id === "bubnov" ? "Гость эфира · ТТД и дисциплина" : "Гость эфира · характер и школа";
  }
  return ex?.specialty ? String(ex.specialty).split(",")[0] : "Участник студии";
}

async function renderMatchTvPage(appEl: HTMLElement) {
  const APP = (window as any).__RPL_APP__;
  if (!APP) return;
  const { api, e, toast, S } = APP;
  ensureMatchTvStyles();
  (S as any).matchCleanup = null;

  let data = await api("/tv/current").catch((err: any) => ({ ok: 0, error: err?.message || "Ошибка загрузки" }));
  if (!appEl.isConnected) return;

  let currentEp: any = data?.episode || null;
  let actFilter: number | "all" = "all";
  let speakerFilter = "";
  let selectedRoundKey = currentEp?.focusedRound?.roundKey || data?.availablePlayedRounds?.[0]?.roundKey || "";
  let selectedSlotType: "midnight" | "daytime" =
    currentEp?.slotType === "daytime" || (data?.doubleRoundInfo?.isDoubleRoundDay && data?.scheduleConfig?.secondSlotMode !== "disabled")
      ? "daytime"
      : "midnight";
  let adminOpen = false;
  let genErrorMsg = "";
  const isAdmin = S.me?.role === "admin";

  const catalogById = new Map<string, any>(
    (Array.isArray(data?.expertsCatalog) ? data.expertsCatalog : []).map((x: any) => [x.id, x])
  );

  const openPosterZoom = () => {
    if (!currentEp) return;
    const existing = document.getElementById("tv_poster_modal");
    if (existing) existing.remove();
    const src = `/api/tv/poster/${encodeURIComponent(currentEp.id)}.png?v=${encodeURIComponent(String(currentEp.posterPublishedAt || currentEp.createdAt || 1))}&r=5`;
    const modal = document.createElement("div");
    modal.id = "tv_poster_modal";
    modal.className = "tv-lightbox";
    modal.innerHTML = `
      <div class="tv-lightbox-inner">
        <div class="row sp" style="color:#f8fafc;gap:10px;flex-wrap:wrap">
          <span style="font-weight:700;font-size:14px">${e(currentEp.title || "Афиша программы ТВ")}</span>
          <div class="row" style="gap:8px">
            <a class="btn sm alt" href="${src}" download="afisha-tv-${currentEp.episodeNumber}.png" style="text-decoration:none;white-space:nowrap">Скачать PNG</a>
            <button type="button" class="btn sm" id="tv_poster_modal_close" style="white-space:nowrap">Закрыть ✕</button>
          </div>
        </div>
        <img class="tv-lightbox-img" src="${src}" alt="Афиша выпуска ТВ" referrerPolicy="no-referrer" />
      </div>
    `;
    document.body.appendChild(modal);
    const closeModal = () => modal.remove();
    document.getElementById("tv_poster_modal_close")?.addEventListener("click", closeModal);
    modal.addEventListener("click", (ev) => {
      if (ev.target === modal) closeModal();
    });
  };

  const renderAll = () => {
    if (!appEl.isConnected) return;

    const archiveMeta: any[] = (Array.isArray(data?.archiveMeta) ? data.archiveMeta : []).slice(0, 3);
    const leaderboard: any[] = Array.isArray(data?.expertLeaderboard) ? data.expertLeaderboard : [];
    const availableRounds: any[] = Array.isArray(data?.availablePlayedRounds) ? data.availablePlayedRounds : [];
    const expertsCatalog: any[] = Array.isArray(data?.expertsCatalog) ? data.expertsCatalog : [];
    const sc = data?.scheduleConfig || { secondSlotMode: "auto_on_round_or_time", secondSlotTime: "18:00" };
    const doubleInfo = data?.doubleRoundInfo || { isDoubleRoundDay: false };

    if (availableRounds.length && !availableRounds.some((r) => r.roundKey === selectedRoundKey)) {
      selectedRoundKey = availableRounds[0].roundKey;
    }

    if (!currentEp) {
      appEl.innerHTML = `
        <div class="tv-page">
          <div class="tv-masthead">
            <div class="tv-mast-top">
              <div class="tv-brand-line">
                <span class="tv-brand-mark">ТВ</span>
                <span>Аналитическая студия · разборы туров и прогнозы</span>
              </div>
              ${isAdmin ? `<button type="button" class="tv-text-btn" id="tv_open_admin_panel">Настройки ТВ в админке</button>` : ""}
            </div>
            <h1 class="tv-title">Студия «ТВ»</h1>
            <p class="tv-lead">
              Здесь выходят три свежих выпуска с разбором сыгранных туров, судейских эпизодов с Сергеем Лапочкиным и точными прогнозами экспертов.
              ${sc.secondSlotMode !== "disabled" ? "При двух турах в день предусмотрен дополнительный дневной выпуск." : ""}
            </p>
            ${doubleInfo.isDoubleRoundDay ? `<div class="tv-double-note">Сегодня 2 тура в один день — активен двойной график выпусков.</div>` : ""}

            <div class="tv-cast-section">
              <div class="tv-cast-head">
                <span class="tv-cast-kicker">Эксперты и гости студии</span>
              </div>
              <div class="tv-cast-grid">
                ${expertsCatalog.map((ex: any) => `
                  <div class="tv-expert-card" style="cursor:default">
                    ${renderPortraitHtml(e, ex, "md")}
                    <div style="min-width:0">
                      <div class="tv-expert-name">${e(ex.name)}</div>
                      <div class="tv-expert-sub">${e(expertRoleHint(ex))}</div>
                    </div>
                  </div>
                `).join("")}
              </div>
            </div>
          </div>

          ${isAdmin ? `
            <div class="tv-rail-card">
              <h3 style="margin-bottom:8px">Выпустить первый разбор «ТВ»</h3>
              <div class="row" style="gap:8px;flex-wrap:wrap">
                <select id="tv_quick_round" style="width:auto;min-width:220px">
                  ${availableRounds.length
                    ? availableRounds.map((r: any) => `<option value="${e(r.roundKey)}" ${r.roundKey === selectedRoundKey ? "selected" : ""}>${e(r.displayTitle)} (${r.playedCount}/${r.totalInRound})</option>`).join("")
                    : `<option value="">Нет сыгранных туров</option>`}
                </select>
                <select id="tv_quick_slot" style="width:auto">
                  <option value="midnight" ${selectedSlotType === "midnight" ? "selected" : ""}>Ночной разбор</option>
                  <option value="daytime" ${selectedSlotType === "daytime" ? "selected" : ""}>Дневной разбор</option>
                </select>
                <button type="button" class="btn sm red" id="tv_quick_gen">Сгенерировать выпуск (ИИ)</button>
              </div>
              ${genErrorMsg ? `<div class="small" style="color:#b91c1c;margin-top:8px">${e(genErrorMsg)}</div>` : ""}
            </div>
          ` : `<div class="empty">Выпуски ещё не опубликованы — свежие разборы появятся после ближайшего тура.</div>`}
        </div>
      `;
      bindEvents();
      return;
    }

    const th = currentEp.theme || {};
    const epBrand = slotDisplayLabel(currentEp);
    const focusedRound = currentEp.focusedRound || null;
    const roundTitle = focusedRound?.displayTitle || currentEp.snapshotMeta?.focusedRoundTitle || "Сыгранный тур";
    const castList: any[] = (currentEp.cast || []).map((c: any) => {
      const cat = catalogById.get(c.id);
      return cat ? { ...cat, ...c, avatarUrl: c.avatarUrl || cat.avatarUrl } : c;
    });

    const allLines: any[] = Array.isArray(currentEp.lines) ? currentEp.lines : [];
    const filteredLines = allLines.filter((ln) => {
      if (actFilter !== "all" && ln.actIndex !== actFilter) return false;
      if (speakerFilter && ln.speakerId !== speakerFilter) return false;
      return true;
    });

    const actsByIndex = new Map<number, any>((currentEp.acts || []).map((a: any) => [a.actIndex, a]));
    const predMap = new Map<string, any>((currentEp.predictions || []).map((p: any) => [p.id, p]));
    const castById = new Map<string, any>(castList.map((c: any) => [c.id, c]));

    let lastRenderedAct = -1;
    const transcriptHtml = filteredLines.map((ln: any) => {
      const spProf = castById.get(ln.speakerId) || catalogById.get(ln.speakerId) || {};
      const predObj = ln.predictionId ? predMap.get(ln.predictionId) : null;
      const showChapter = actFilter === "all" && ln.actIndex !== lastRenderedAct;
      if (showChapter) lastRenderedAct = ln.actIndex;
      const actMeta = actsByIndex.get(ln.actIndex);
      const chapterBlock = showChapter
        ? `
          <div class="tv-chapter-divider">
            <div class="tv-chapter-title">${e(actMeta?.title || ln.actTitle)}</div>
            ${actMeta?.subtitle ? `<div class="tv-chapter-sub">${e(actMeta.subtitle)}</div>` : ""}
          </div>
        `
        : "";

      return `
        ${chapterBlock}
        <article class="tv-replica">
          ${renderPortraitHtml(e, {
            id: ln.speakerId,
            name: ln.speakerName,
            avatarUrl: spProf.avatarUrl,
            accent: ln.accent || spProf.accent,
            initials: spProf.initials,
          }, "sm")}
          <div class="tv-replica-content">
            <div class="tv-replica-meta">
              <span class="tv-replica-speaker" style="color:${e(ln.accent || "var(--deep)")}">${e(ln.speakerName)}</span>
              ${ln.topicTag ? `<span class="tv-replica-topic">· ${e(ln.topicTag)}</span>` : ""}
            </div>
            <p class="tv-replica-text">${e(ln.text)}</p>
            ${predObj ? `
              <div class="tv-pred-inline">
                <div style="font-size:13px">
                  <b>Прогноз:</b> <a href="#/match/${e(predObj.fixtureId)}" style="font-weight:600">${e(predObj.homeName)} — ${e(predObj.awayName)}</a>
                  <span class="muted"> · ${e(predObj.scenarioTitle)}</span>
                </div>
                <span class="tv-score-box">${e(predObj.predictedScore)}</span>
              </div>
            ` : ""}
          </div>
        </article>
      `;
    }).join("");

    appEl.innerHTML = `
      <div class="tv-page">
        ${archiveMeta.length ? `
          <nav class="tv-archive-strip" aria-label="Последние 3 выпуска ТВ">
            ${archiveMeta.map((ep: any, idx: number) => {
              const isSelected = ep.id === currentEp.id;
              const slotName = slotDisplayLabel(ep);
              return `
                <button type="button" class="tv-ep-tab ${isSelected ? "on" : ""}" data-load-ep="${e(ep.id)}">
                  <span class="tv-ep-tab-kicker">Выпуск №${ep.episodeNumber} · ${e(ep.dateLabelRu)}${idx === 0 ? " · Свежий" : ""}</span>
                  <span class="tv-ep-tab-title">${e(ep.focusedRoundTitle || ep.dedicationTitle || ep.title)}</span>
                  <span class="tv-ep-tab-sub">${e(slotName)}${ep.dedicationTitle ? ` · ${e(ep.dedicationTitle)}` : ""}</span>
                </button>
              `;
            }).join("")}
          </nav>
        ` : ""}

        <header class="tv-masthead" style="${th.accentPrimary ? `border-top-color:${e(th.accentPrimary)}` : ""}">
          <div class="tv-mast-top">
            <div class="tv-brand-line">
              <span class="tv-brand-mark">ТВ · ${e(epBrand)}</span>
              <span>${e(currentEp.dateLabelRu)}</span>
              <span>·</span>
              <span><b>${e(roundTitle)}</b></span>
            </div>
            <div class="tv-mast-actions">
              <button type="button" class="tv-text-btn" id="tv_zoom_poster">Афиша выпуска</button>
              ${isAdmin ? `<button type="button" class="tv-text-btn" id="tv_toggle_admin">${adminOpen ? "Скрыть пульт" : "Новый выпуск"}</button>` : ""}
              ${isAdmin ? `<button type="button" class="tv-text-btn" id="tv_open_admin_panel">Настройки ТВ</button>` : ""}
            </div>
          </div>

          <h1 class="tv-title">${e(currentEp.title)}</h1>
          <p class="tv-lead">
            ${e(th.dedicationTitle || currentEp.subtitle || "")}${th.dedicationSubtitle ? ` — ${e(th.dedicationSubtitle)}` : ""}
          </p>
          ${doubleInfo.isDoubleRoundDay ? `<div class="tv-double-note">Двойной игровой день: при 2 турах в один день выходят дневной и ночной выпуски.</div>` : ""}

          ${isAdmin && adminOpen ? `
            <div style="margin-top:14px;padding:12px 14px;background:var(--soft);border:1px solid var(--line);border-radius:10px">
              <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center">
                <select id="tv_quick_round" style="width:auto;min-width:220px">
                  ${availableRounds.length
                    ? availableRounds.map((r: any) => `<option value="${e(r.roundKey)}" ${r.roundKey === selectedRoundKey ? "selected" : ""}>${e(r.displayTitle)} (${r.playedCount}/${r.totalInRound})</option>`).join("")
                    : `<option value="">Нет сыгранных туров</option>`}
                </select>
                <select id="tv_quick_slot" style="width:auto">
                  <option value="midnight" ${selectedSlotType === "midnight" ? "selected" : ""}>Ночной разбор</option>
                  <option value="daytime" ${selectedSlotType === "daytime" ? "selected" : ""}>Дневной разбор</option>
                </select>
                <label style="display:inline-flex;align-items:center;gap:6px;margin:0;font-size:12.5px;width:auto">
                  <input type="checkbox" id="tv_quick_tg" style="width:auto" checked> Отправить в Telegram «ТВ»
                </label>
                <button type="button" class="btn sm red" id="tv_quick_gen">Сгенерировать выпуск (ИИ)</button>
              </div>
              ${genErrorMsg ? `<div class="small" style="color:#b91c1c;margin-top:8px">${e(genErrorMsg)}</div>` : ""}
            </div>
          ` : ""}

          <div class="tv-cast-section">
            <div class="tv-cast-head">
              <span class="tv-cast-kicker">Участники выпуска — нажмите на портрет эксперта</span>
              ${speakerFilter ? `<button type="button" class="tv-text-btn" id="tv_clear_sp">Показать всю студию ✕</button>` : ""}
            </div>
            <div class="tv-cast-grid">
              ${castList.map((ex: any) => {
                const on = speakerFilter === ex.id;
                return `
                  <button type="button" class="tv-expert-card ${on ? "on" : ""}" data-speaker="${e(ex.id)}" title="${e(ex.specialty || "")}">
                    ${renderPortraitHtml(e, ex, "md")}
                    <div style="min-width:0">
                      <div class="tv-expert-name">${e(ex.name)}</div>
                      <div class="tv-expert-sub">${e(expertRoleHint(ex))}</div>
                    </div>
                  </button>
                `;
              }).join("")}
            </div>
          </div>
        </header>

        <div class="tv-layout">
          <section class="tv-reader-card">
            <div class="tv-reader-head">
              <h2 class="tv-reader-title">Разговор в студии</h2>
            </div>

            <div class="tv-section-tabs">
              <button type="button" class="tv-sec-tab ${actFilter === "all" ? "on" : ""}" data-act="all">Весь выпуск</button>
              ${(currentEp.acts || []).map((a: any) => {
                const shortLabel =
                  a.actIndex === 0
                    ? "Студия и итоги"
                    : a.actIndex === 1
                      ? "Разбор матчей"
                      : a.actIndex === 2
                        ? "Судейство (Лапочкин)"
                        : a.actIndex === 3
                          ? "Таблицы и рынок"
                          : "Прогнозы";
                return `
                  <button type="button" class="tv-sec-tab ${actFilter === a.actIndex ? "on" : ""}" data-act="${a.actIndex}" title="${e(a.subtitle || a.title)}">
                    ${e(shortLabel)}
                  </button>
                `;
              }).join("")}
            </div>

            <div>
              ${transcriptHtml || `<div class="empty">По выбранному фильтру мнений пока нет.</div>`}
            </div>
          </section>

          <aside class="tv-rail">
            <div class="tv-rail-card">
              <h3>Прогнозы на ${e(currentEp.upcomingRoundTitle || "следующий тур")}</h3>
              ${(currentEp.predictions || []).length ? currentEp.predictions.map((p: any) => {
                const prof = catalogById.get(p.expertId) || castById.get(p.expertId) || {};
                const statusLabel =
                  p.status === "exact"
                    ? `Точный счёт +3 (${e(p.resultScore || "")})`
                    : p.status === "outcome"
                      ? `Исход +1 (${e(p.resultScore || "")})`
                      : p.status === "missed"
                        ? `Мимо (${e(p.resultScore || "")})`
                        : p.status === "void"
                          ? "Отменён"
                          : "Ожидает матча";
                const statusColor =
                  p.status === "exact" ? "#15803d" : p.status === "outcome" ? "#1d4ed8" : p.status === "missed" ? "#b91c1c" : "var(--muted)";
                return `
                  <div class="tv-rail-row">
                    <div class="row sp" style="gap:8px;margin-bottom:8px;align-items:center">
                      <div class="row" style="gap:8px;align-items:center;min-width:0">
                        ${renderPortraitHtml(e, {
                          id: p.expertId,
                          name: p.expertName,
                          avatarUrl: prof.avatarUrl,
                          accent: p.expertAccent || prof.accent,
                        }, "xs")}
                        <span style="font-weight:700;font-size:13px;color:${e(p.expertAccent || "var(--deep)")}">${e(p.expertName)}</span>
                      </div>
                      <span class="small" style="font-weight:600;color:${statusColor}">${statusLabel}</span>
                    </div>
                    <div class="row sp" style="gap:8px;align-items:center">
                      <div style="min-width:0">
                        <div style="font-weight:600;font-size:13.5px"><a href="#/match/${e(p.fixtureId)}">${e(p.homeName)} — ${e(p.awayName)}</a></div>
                        <div class="small muted">${e(p.compLabel)} · ${e(p.matchDate)}</div>
                      </div>
                      <span class="tv-score-box">${e(p.predictedScore)}</span>
                    </div>
                    <div style="font-weight:600;font-size:12.5px;margin-top:6px;color:var(--deep)">${e(p.scenarioTitle)}</div>
                    <div class="small muted" style="margin-top:2px;line-height:1.45">${e(p.scenarioText)}</div>
                  </div>
                `;
              }).join("") : `<div class="empty">На ближайший тур прогнозов пока нет.</div>`}
            </div>

            <div class="tv-rail-card">
              <h3>Матчи тура: ${e(roundTitle)}</h3>
              ${(currentEp.playedMomentsPreview || []).length ? currentEp.playedMomentsPreview.map((m: any) => `
                <div class="tv-rail-row">
                  <div class="row sp" style="gap:8px;margin-bottom:4px">
                    <a href="#/match/${e(m.fixtureId)}" style="font-weight:700;font-size:13.5px">${e(m.pair)}</a>
                    <span class="tv-score-box">${e(m.score)}</span>
                  </div>
                  ${m.motm ? `<div class="small" style="color:var(--deep);font-weight:600;margin-bottom:3px">Лучший игрок: ${e(m.motm)}</div>` : ""}
                  ${(m.keyMoments || []).slice(0, 3).map((km: string) => `<div class="small muted" style="margin-top:2px;line-height:1.4">• ${e(km)}</div>`).join("")}
                </div>
              `).join("") : `<div class="empty">Список матчей обновляется после тура.</div>`}
            </div>

            ${(currentEp.settledPrevSummary || []).length ? `
              <div class="tv-rail-card">
                <h3>Итоги прошлых прогнозов</h3>
                ${currentEp.settledPrevSummary.map((s: any) => `
                  <div class="tv-rail-row row sp" style="font-size:13px;gap:8px">
                    <div>
                      <b>${e(s.expertName)}</b> · ${e(s.matchTitle)}<br>
                      <span class="small muted" style="font-variant-numeric:tabular-nums">Прогноз: <b>${e(s.predictedScore)}</b> · Итог: <b>${e(s.resultScore)}</b></span>
                    </div>
                    <span style="font-weight:700;font-variant-numeric:tabular-nums;color:${s.status === "exact" ? "#15803d" : s.status === "outcome" ? "#1d4ed8" : "#b91c1c"}">
                      ${s.status === "exact" ? "+3 (точно)" : s.status === "outcome" ? "+1 (исход)" : "0"}
                    </span>
                  </div>
                `).join("")}
              </div>
            ` : ""}

            <div class="tv-rail-card">
              <h3>Точность прогнозов</h3>
              <div class="wrap">
                <table style="font-variant-numeric:tabular-nums">
                  <thead><tr><th>Эксперт</th><th>Прогн.</th><th>Точно/Исх</th><th>%</th><th>Очки</th></tr></thead>
                  <tbody>
                    ${leaderboard.map((row: any) => {
                      const prof = catalogById.get(row.expertId) || {};
                      return `
                        <tr>
                          <td>
                            <div class="row" style="gap:7px;align-items:center">
                              ${renderPortraitHtml(e, {
                                id: row.expertId,
                                name: row.expertName,
                                avatarUrl: prof.avatarUrl,
                                accent: prof.accent,
                              }, "xs")}
                              <b>${e(row.expertName)}</b>
                            </div>
                          </td>
                          <td>${row.totalPredictions}</td>
                          <td>${row.exactHits}/${row.outcomeHits}</td>
                          <td>${row.accuracyPct}%</td>
                          <td style="font-weight:700;color:var(--green)">${row.points}</td>
                        </tr>
                      `;
                    }).join("")}
                  </tbody>
                </table>
              </div>
            </div>

            ${(currentEp.todayMatchesPreview || []).length ? `
              <div class="tv-rail-card">
                <h3>Ближайшие игры</h3>
                ${currentEp.todayMatchesPreview.map((m: any) => `
                  <div class="tv-rail-row row sp" style="gap:8px">
                    <div>
                      <div style="font-weight:600;font-size:13.5px"><a href="#/match/${e(m.id)}">${e(m.pair)}</a></div>
                      <div class="small muted">${e(m.compLabel)} · ${e(m.round)}</div>
                    </div>
                    <span class="small muted">${e(String(m.time || "").split(" ")[0] || "")}</span>
                  </div>
                `).join("")}
              </div>
            ` : ""}
          </aside>
        </div>
      </div>
    `;

    bindEvents();
  };

  const bindEvents = () => {
    const zoomBtn = document.getElementById("tv_zoom_poster");
    if (zoomBtn) zoomBtn.onclick = openPosterZoom;

    const clearSp = document.getElementById("tv_clear_sp");
    if (clearSp) {
      clearSp.onclick = () => {
        speakerFilter = "";
        renderAll();
      };
    }

    const toggleAdm = document.getElementById("tv_toggle_admin");
    if (toggleAdm) {
      toggleAdm.onclick = () => {
        adminOpen = !adminOpen;
        renderAll();
      };
    }

    const openAdmPanel = document.getElementById("tv_open_admin_panel");
    if (openAdmPanel) {
      openAdmPanel.onclick = () => {
        if (typeof APP.openAdminTab === "function") {
          APP.openAdminTab("tv");
        } else {
          location.hash = "#/admin";
        }
      };
    }

    const quickGen = document.getElementById("tv_quick_gen") as HTMLButtonElement | null;
    if (quickGen) {
      quickGen.onclick = async () => {
        const rk = (document.getElementById("tv_quick_round") as HTMLSelectElement | null)?.value || selectedRoundKey;
        const st: "midnight" | "daytime" =
          ((document.getElementById("tv_quick_slot") as HTMLSelectElement | null)?.value as any) === "daytime" ? "daytime" : "midnight";
        const pubTg = Boolean((document.getElementById("tv_quick_tg") as HTMLInputElement | null)?.checked);
        selectedRoundKey = rk;
        selectedSlotType = st;
        genErrorMsg = "";
        quickGen.disabled = true;
        quickGen.textContent = "ИИ готовит выпуск…";
        try {
          const res = await api("/admin/tv/generate", {
            mode: "launch",
            useAi: true,
            airLive: true,
            slotType: st,
            roundKey: rk || undefined,
            publishTelegram: pubTg,
          });
          toast(res?.message || "Выпуск «ТВ» готов!");
          data = await api("/tv/current");
          currentEp = data?.episode || res?.episode;
          actFilter = "all";
          speakerFilter = "";
          adminOpen = false;
          renderAll();
        } catch (err: any) {
          genErrorMsg = err?.message || "Не удалось сгенерировать выпуск";
          toast(genErrorMsg, true);
          renderAll();
        }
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
        if (!id || id === currentEp?.id) return;
        try {
          const r = await api(`/tv/episodes/${encodeURIComponent(id)}`);
          if (r?.episode) {
            currentEp = r.episode;
            selectedRoundKey = currentEp?.focusedRound?.roundKey || selectedRoundKey;
            actFilter = "all";
            speakerFilter = "";
            renderAll();
          }
        } catch (err: any) {
          toast(err?.message || "Не удалось загрузить выпуск", true);
        }
      };
    });
  };

  renderAll();
}

async function renderAdminTvTab(ab: HTMLElement, _ov: any, _re: () => void) {
  const APP = (window as any).__RPL_APP__;
  if (!APP) return;
  const { api, e, toast } = APP;
  ensureMatchTvStyles();

  ab.innerHTML = `<div class="card">Загрузка настроек «ТВ»…</div>`;

  let data = await api("/tv/current").catch((err: any) => ({ ok: 0, error: err?.message || "Ошибка загрузки" }));
  if (!ab.isConnected) return;

  if (!data?.ok) {
    ab.innerHTML = `<div class="card"><div class="empty">${e(data?.error || "Не удалось загрузить раздел ТВ")}</div></div>`;
    return;
  }

  let genErrorMsg = "";

  const drawAdmin = () => {
    if (!ab.isConnected) return;
    const sc = data?.scheduleConfig || { secondSlotMode: "auto_on_round_or_time", secondSlotTime: "18:00", posterLeadMinutes: 4 };
    const doubleInfo = data?.doubleRoundInfo || { isDoubleRoundDay: false };
    const expertsCatalog: any[] = Array.isArray(data?.expertsCatalog) ? data.expertsCatalog : [];
    const leaderboard: any[] = Array.isArray(data?.expertLeaderboard) ? data.expertLeaderboard : [];
    const statsById = new Map<string, any>(leaderboard.map((r: any) => [r.expertId, r]));
    const availableRounds: any[] = Array.isArray(data?.availablePlayedRounds) ? data.availablePlayedRounds : [];
    const archiveMeta: any[] = (Array.isArray(data?.archiveMeta) ? data.archiveMeta : []).slice(0, 3);
    const defaultRoundKey = availableRounds[0]?.roundKey || "";

    ab.innerHTML = `
      <div class="card" style="margin-bottom:14px">
        <div class="row sp" style="gap:10px;flex-wrap:wrap;margin-bottom:10px">
          <div>
            <h2 style="margin:0">📺 Студия «ТВ» — расписание и выпуски</h2>
            <div class="small muted" style="margin-top:3px">
              В системе хранятся <b>3 последних выпуска</b>. При 2 турах в один день срабатывает настройка второго выпуска.
            </div>
          </div>
          <a class="btn sm alt" href="#/tv" style="text-decoration:none">Открыть страницу «ТВ»</a>
        </div>

        <div style="padding:12px 14px;background:var(--soft);border:1px solid var(--line);border-radius:10px;margin-bottom:12px">
          <div style="font-weight:700;font-size:13.5px;color:var(--deep);margin-bottom:8px">
            Настройка выпусков при 2 турах в день
            ${doubleInfo.isDoubleRoundDay ? `<span style="color:#b45309;font-weight:600"> · сегодня двойной игровой день</span>` : ""}
          </div>
          <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center">
            <select id="adm_tv_sched_mode" style="width:auto;min-width:250px">
              <option value="auto_on_round_or_time" ${sc.secondSlotMode === "auto_on_round_or_time" ? "selected" : ""}>Авто: после 1-го тура или в указанное время</option>
              <option value="fixed_time" ${sc.secondSlotMode === "fixed_time" ? "selected" : ""}>Строго по указанному времени МСК</option>
              <option value="disabled" ${sc.secondSlotMode === "disabled" ? "selected" : ""}>Отключено (только 1 выпуск в день)</option>
            </select>
            <label style="display:inline-flex;align-items:center;gap:6px;margin:0;width:auto;font-size:13px">
              Время 2-го выпуска (МСК):
              <input type="time" id="adm_tv_sched_time" value="${e(sc.secondSlotTime || "18:00")}" style="width:auto" ${sc.secondSlotMode === "disabled" ? "disabled" : ""} />
            </label>
            <button type="button" class="btn sm" id="adm_tv_save_sched">Сохранить расписание</button>
          </div>
        </div>

        <div style="padding:12px 14px;background:var(--soft);border:1px solid var(--line);border-radius:10px">
          <div style="font-weight:700;font-size:13.5px;color:var(--deep);margin-bottom:8px">Сгенерировать новый выпуск (ИИ)</div>
          <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center">
            <select id="adm_tv_round" style="width:auto;min-width:240px">
              ${availableRounds.length
                ? availableRounds.map((r: any) => `<option value="${e(r.roundKey)}" ${r.roundKey === defaultRoundKey ? "selected" : ""}>${e(r.displayTitle)} (${r.playedCount}/${r.totalInRound} матчей)</option>`).join("")
                : `<option value="">Нет сыгранных туров</option>`}
            </select>
            <select id="adm_tv_slot" style="width:auto">
              <option value="midnight">Основной выпуск (Ночной разбор)</option>
              <option value="daytime" ${doubleInfo.isDoubleRoundDay ? "selected" : ""}>Второй выпуск дня (Дневной разбор)</option>
            </select>
            <label style="display:inline-flex;align-items:center;gap:6px;margin:0;width:auto;font-size:12.5px">
              <input type="checkbox" id="adm_tv_tg" style="width:auto" checked> Отправить в Telegram «ТВ»
            </label>
            <button type="button" class="btn sm red" id="adm_tv_gen">Сгенерировать выпуск</button>
          </div>
          ${genErrorMsg ? `<div class="small" style="color:#b91c1c;margin-top:8px">${e(genErrorMsg)}</div>` : ""}
        </div>

        ${archiveMeta.length ? `
          <div style="margin-top:14px">
            <div style="font-weight:700;font-size:13.5px;color:var(--deep);margin-bottom:8px">Последние сохранённые выпуски (макс. 3)</div>
            ${archiveMeta.map((ep: any) => `
              <div class="row sp" style="padding:8px 0;border-bottom:1px solid var(--line);gap:10px">
                <div>
                  <b>Выпуск №${ep.episodeNumber}</b> · ${e(ep.dateLabelRu)} · ${e(slotDisplayLabel(ep))}
                  ${ep.focusedRoundTitle ? ` · <b>${e(ep.focusedRoundTitle)}</b>` : ""}
                  <div class="small muted">${e(ep.dedicationTitle || "")}${Array.isArray(ep.castNames) && ep.castNames.length ? ` · В студии: ${e(ep.castNames.join(", "))}` : ""}</div>
                </div>
                <a class="btn sm alt" href="#/tv" style="text-decoration:none;white-space:nowrap">Читать</a>
              </div>
            `).join("")}
          </div>
        ` : ""}
      </div>

      <div class="card">
        <h3 style="margin:0 0 6px">Состав экспертов «ТВ» и портреты</h3>
        <div class="small muted" style="margin-bottom:12px">
          Основная четвёрка участвует в каждом выпуске, Евгений Ловчев или Александр Бубнов выбираются случайно, а Сергей Лапочкин включается на разбор судейских эпизодов.
        </div>
        <div class="tv-admin-grid">
          ${expertsCatalog.map((ex: any) => {
            const st = statsById.get(ex.id);
            const poolLabel =
              ex.poolKind === "referee"
                ? "Включение: судейский разбор (экс-арбитр ФИФА)"
                : ex.poolKind === "veteran_random"
                  ? "Случайный выбор в выпуск (Ловчев или Бубнов)"
                  : "Постоянный участник студии";
            return `
              <div class="tv-admin-expert-card">
                ${renderPortraitHtml(e, ex, "lg")}
                <div style="min-width:0;flex:1">
                  <div style="font-weight:700;font-size:14.5px;color:var(--deep)">${e(ex.name)}</div>
                  <div class="small" style="color:${e(ex.accent || "var(--green)")};font-weight:600;margin-top:2px">${e(poolLabel)}</div>
                  <div class="small muted" style="margin-top:5px;line-height:1.45">${e(ex.speechStyle || ex.bio || "")}</div>
                  ${st ? `<div class="small" style="margin-top:6px;font-weight:600;color:var(--ink)">Прогнозы: ${st.totalPredictions} · Очки: ${st.points} (${st.accuracyPct}%)</div>` : ""}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;

    const modeEl = document.getElementById("adm_tv_sched_mode") as HTMLSelectElement | null;
    const timeEl = document.getElementById("adm_tv_sched_time") as HTMLInputElement | null;
    if (modeEl && timeEl) {
      modeEl.onchange = () => {
        timeEl.disabled = modeEl.value === "disabled";
      };
    }

    const saveBtn = document.getElementById("adm_tv_save_sched") as HTMLButtonElement | null;
    if (saveBtn) {
      saveBtn.onclick = async () => {
        const secondSlotMode = modeEl?.value || "auto_on_round_or_time";
        const secondSlotTime = timeEl?.value || "18:00";
        saveBtn.disabled = true;
        try {
          const res = await api("/admin/tv/schedule", { secondSlotMode, secondSlotTime });
          toast(res?.message || "Настройки расписания «ТВ» сохранены!");
          data = await api("/tv/current");
          drawAdmin();
        } catch (err: any) {
          toast(err?.message || "Ошибка сохранения настроек", true);
          saveBtn.disabled = false;
        }
      };
    }

    const genBtn = document.getElementById("adm_tv_gen") as HTMLButtonElement | null;
    if (genBtn) {
      genBtn.onclick = async () => {
        const rk = (document.getElementById("adm_tv_round") as HTMLSelectElement | null)?.value || "";
        const st = ((document.getElementById("adm_tv_slot") as HTMLSelectElement | null)?.value === "daytime" ? "daytime" : "midnight") as "midnight" | "daytime";
        const pubTg = Boolean((document.getElementById("adm_tv_tg") as HTMLInputElement | null)?.checked);
        genErrorMsg = "";
        genBtn.disabled = true;
        genBtn.textContent = "ИИ генерирует…";
        try {
          const res = await api("/admin/tv/generate", {
            mode: "launch",
            useAi: true,
            airLive: true,
            slotType: st,
            posterTime: st === "daytime" ? (timeEl?.value || undefined) : undefined,
            roundKey: rk || undefined,
            publishTelegram: pubTg,
          });
          toast(res?.message || "Новый выпуск «ТВ» сформирован!");
          data = await api("/tv/current");
          drawAdmin();
        } catch (err: any) {
          genErrorMsg = err?.message || "Ошибка генерации выпуска";
          toast(genErrorMsg, true);
          drawAdmin();
        }
      };
    }
  };

  drawAdmin();
}

window.__RPL_MATCHTV__ = { renderMatchTvPage, renderAdminTvTab };
export { renderMatchTvPage, renderAdminTvTab };

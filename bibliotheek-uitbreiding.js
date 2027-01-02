const STORAGE_KEY = "jkb_extra_v1";
const LILAC_PURPLE = "#5c54a4";
const LILAC_BORDER = "rgba(92, 84, 164, 0.35)";
const LILAC_BG = "rgba(92, 84, 164, 0.08)";
const LILAC_GLOW = "rgba(92, 84, 164, 0.22)";

function ensureExtensionStyles() {
  if (document.getElementById("jkbExtensionStyles")) return;
  const style = document.createElement("style");
  style.id = "jkbExtensionStyles";
  style.textContent = `
    .jkb-card-highlighted {
      outline: 3px solid ${LILAC_PURPLE} !important;
      outline-offset: 2px !important;
      box-shadow: 0 0 0 6px ${LILAC_GLOW} !important;
      border-radius: 12px !important;
      transition: box-shadow 0.2s ease, outline-color 0.2s ease;
    }
    .jkb-card-latest-anchor,
    .jkb-card-audio-progress {
      margin: 0.35rem 0 0;
      font-size: 0.85rem;
      opacity: 0.92;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      display: flex;
      align-items: center;
      gap: 0.3rem;
    }
    .jkb-card-latest-anchor {
      cursor: pointer;
    }
    .jkb-card-latest-anchor:hover {
      text-decoration: underline;
      text-decoration-color: ${LILAC_PURPLE};
    }
    .jkb-pencil-icon {
      width: 14px;
      height: 14px;
      flex: 0 0 14px;
      color: ${LILAC_PURPLE};
    }
    .jkb-inline-anchor-editor {
      margin-top: 0.5rem;
      padding: 0.6rem;
      border: 1px solid ${LILAC_BORDER};
      border-radius: 8px;
      background: ${LILAC_BG};
      display: flex;
      gap: 0.4rem;
      flex-wrap: wrap;
      align-items: center;
    }
    #jkbTopbarRecapNotice {
      margin: 0.75rem auto;
      max-width: 720px;
      padding: 0.7rem 0.9rem;
      border: 1px solid ${LILAC_BORDER};
      border-left: 4px solid ${LILAC_PURPLE};
      border-radius: 8px;
      background: ${LILAC_BG};
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      font-size: 0.95rem;
    }
    #jkbOwnBookCard {
      box-sizing: border-box;
    }
    #jkbFormatFilterBar {
      display: flex;
      gap: 0.45rem;
      flex-wrap: wrap;
      align-items: center;
      margin: 0.5rem 0 0.9rem;
    }
    .jkb-format-filter-btn {
      padding: 0.35rem 0.75rem;
      border: 1px solid rgba(0, 0, 0, 0.14);
      border-radius: 999px;
      background: transparent;
      color: #4b4856;
      cursor: pointer;
      font-size: 0.88rem;
      font-weight: 400;
    }
    .jkb-format-filter-btn[aria-pressed="true"] {
      background: #5c54a4;
      border-color: #5c54a4;
      color: #ffffff;
    }
    .jkb-audio-progress-wrap {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      margin: 0.35rem 0 0;
    }
    .jkb-audio-progress-track {
      flex: 1;
      height: 6px;
      border-radius: 999px;
      background: rgba(92, 84, 164, 0.14);
      overflow: hidden;
    }
    .jkb-audio-progress-fill {
      height: 100%;
      border-radius: 999px;
      background: #5c54a4;
      transition: width 0.2s ease;
    }
    .jkb-audio-progress-pct {
      font-size: 0.8rem;
      color: #4b4856;
      min-width: 2.5rem;
      text-align: right;
    }
    .jkb-inline-anchor-history {
      flex: 1 0 100%;
      margin: 0 0 0.35rem;
      padding: 0 0 0.45rem;
      border-bottom: 1px solid ${LILAC_BORDER};
      list-style: none;
      max-height: 180px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 0.3rem;
      font-size: 0.85rem;
    }
    .jkb-inline-anchor-history li {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.4rem;
    }
    .jkb-inline-anchor-history-text {
      flex: 1;
      min-width: 0;
      overflow-wrap: anywhere;
    }
    .jkb-inline-anchor-history-actions {
      display: flex;
      gap: 0.25rem;
      flex-shrink: 0;
    }
.jkb-extra-fields,
.jkb-extra-fields *,
.jkb-format-section,
.jkb-format-section *,
.jkb-inline-anchor-editor,
.jkb-inline-anchor-editor *,
#jkbTopbarRecapNotice,
#jkbOwnBookCard,
#jkbFormatFilterBar {
  box-sizing: border-box;
}

.jkb-summary-jump-btn,
.jkb-anchor-open-btn {
  margin-left: 0;
}

.jkb-card-action-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  align-items: center;
}

.jkb-form-anchor-row {
  display: flex;
  gap: 0.4rem;
  flex-wrap: wrap;
  margin-top: 0.4rem;
  align-items: center;
}

@media (max-width: 600px) {
  #jkbTopbarRecapNotice {
    width: calc(100% - 1.5rem);
    margin: 0.75rem auto;
    flex-direction: column;
    align-items: stretch;
    gap: 0.5rem;
  }

  #jkbTopbarRecapNotice button {
    align-self: flex-end;
  }

  .jkb-card-latest-anchor,
  .jkb-card-audio-progress {
    white-space: normal;
    align-items: flex-start;
    line-height: 1.35;
  }

  .jkb-inline-anchor-editor {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 0.45rem;
  }

  .jkb-inline-anchor-history,
  .jkb-inline-anchor-editor input[type="text"]:not([aria-label*="Tijdstip"]) {
    grid-column: 1 / -1;
    width: 100% !important;
    min-width: 0 !important;
  }

  .jkb-inline-anchor-editor input,
  .jkb-inline-anchor-editor select,
  .jkb-inline-anchor-editor button {
    width: 100% !important;
    min-height: 38px;
  }

  .jkb-inline-anchor-history li {
    flex-direction: column;
    align-items: flex-start;
  }

  .jkb-inline-anchor-history-actions {
    width: 100%;
    justify-content: flex-end;
  }

  .jkb-inline-anchor-history-actions button {
    width: auto !important;
    min-height: 34px;
  }

  #jkbFormatFilterBar {
    gap: 0.4rem;
  }

  .jkb-format-filter-btn {
    flex: 1 1 auto;
    text-align: center;
    padding: 0.45rem 0.65rem;
  }

  #jkbOwnBookCard {
    width: calc(100% - 1.5rem) !important;
    margin-left: auto !important;
    margin-right: auto !important;
    padding: 1rem 1.05rem;
    line-height: 1.65;
    overflow-wrap: anywhere;
  }

  .jkb-form-anchor-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 0.45rem;
  }

  .jkb-form-anchor-row #jkbAnchorPage,
  .jkb-form-anchor-row #jkbAnchorType,
  .jkb-form-anchor-row #jkbAnchorText,
  .jkb-form-anchor-row #jkbAnchorAdd,
  .jkb-form-anchor-row #jkbAnchorCancel {
    width: 100% !important;
    min-width: 0 !important;
    min-height: 38px;
  }

  .jkb-form-anchor-row #jkbAnchorText {
    grid-column: 1 / -1;
  }

  .jkb-inline-anchor-editor input,
  .jkb-inline-anchor-editor select,
  .jkb-extra-fields input,
  .jkb-extra-fields select,
  .jkb-format-section input,
  .jkb-format-section select {
    font-size: 16px;
  }
}
  `;
  document.head.appendChild(style);
}

function createPencilIconElement() {
  const svgNS = ["http://www", "w3", "org/2000/svg"].join(".");
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("jkb-pencil-icon");

  const p1 = document.createElementNS(svgNS, "path");
  p1.setAttribute("d", "M12 20h9");
  const p2 = document.createElementNS(svgNS, "path");
  p2.setAttribute(
    "d",
    "M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"
  );
  svg.appendChild(p1);
  svg.appendChild(p2);
  return svg;
}

function parseDurationToMinutes(value) {
  if (value == null) return null;
  if (typeof value === "number") {
    return Number.isFinite(value) && value >= 0 ? Math.round(value) : null;
  }
  const clean = String(value).trim().toLowerCase();
  if (!clean) return null;

  const hmsMatch = clean.match(/^(\d+):(\d{1,2})(?::(\d{1,2}))?$/);
  if (hmsMatch) {
    const hours = Number(hmsMatch[1]) || 0;
    const mins = Number(hmsMatch[2]) || 0;
    const secs = Number(hmsMatch[3]) || 0;
    return Math.max(0, Math.round(hours * 60 + mins + secs / 60));
  }

  const unitMatch = clean.match(/(?:(\d+)\s*(?:u|uur|h))?\s*(?:(\d+)\s*(?:m|min))?/);
  if (unitMatch && (unitMatch[1] || unitMatch[2])) {
    const hours = Number(unitMatch[1]) || 0;
    const mins = Number(unitMatch[2]) || 0;
    return Math.max(0, hours * 60 + mins);
  }

  const numeric = Number(clean.replace(",", "."));
  if (Number.isFinite(numeric) && numeric >= 0) {
    return Math.round(numeric);
  }
  return null;
}

function formatClockTime(totalMinutes) {
  const safe = Math.max(0, Math.round(Number(totalMinutes) || 0));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  return `${hours}:${String(mins).padStart(2, "0")}`;
}

function formatReadableDuration(totalMinutes) {
  const safe = Math.max(0, Math.round(Number(totalMinutes) || 0));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hours > 0 && mins > 0) return `${hours}u ${mins}m`;
  if (hours > 0) return `${hours}u`;
  return `${mins}m`;
}

function normalizePlaybackSpeed(value) {
  const num = Number(value);
  return Number.isFinite(num) && num >= 0.5 && num <= 3 ? num : 1;
}

function formatSpeedTag(speed) {
  const clean = normalizePlaybackSpeed(speed);
  return clean === 1 ? "" : " op " + clean + "x";
}

function formatAudioProgressLabel(listenedMinutes, totalMinutes, playbackSpeed = 1) {
  const listened = Math.max(0, Math.round(Number(listenedMinutes) || 0));
  const speed = normalizePlaybackSpeed(playbackSpeed);
  const total =
    totalMinutes != null && Number.isFinite(Number(totalMinutes)) && Number(totalMinutes) > 0
      ? Math.round(Number(totalMinutes))
      : null;

  if (total != null) {
    const rawRemaining = Math.max(0, total - listened);
    const effectiveRemaining = Math.round(rawRemaining / speed);
    return (
      "Luisterboek · " +
      formatReadableDuration(listened) +
      " van " +
      formatReadableDuration(total) +
      " (nog " +
      formatReadableDuration(effectiveRemaining) +
      formatSpeedTag(speed) +
      ")"
    );
  }
  return "Luisterboek · " + formatReadableDuration(listened) + formatSpeedTag(speed);
}


function loadStore() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function saveStore(store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function makeBookKey(title, author) {
  return `${(title || "").trim().toLowerCase()}::${(author || "").trim().toLowerCase()}`;
}

function makeAnchorId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatDisplayLabel(text) {
  const clean = (text || "").trim();
  if (!clean) return "";
  return clean.replace(/\S+/g, (word) => word.charAt(0).toUpperCase() + word.slice(1));
}

function normalizeEntry(raw) {
  const anchors = Array.isArray(raw?.anchors)
    ? raw.anchors
        .filter((item) => item && typeof item.text === "string" && item.text.trim())
        .map((item, idx) => ({
          id:
            typeof item.id === "string" && item.id
              ? item.id
              : `legacy-${idx}-${Number(item.page) || 0}`,
          page: Math.max(0, Number(item.page) || 0),
          type: item.type === "personage" ? "personage" : "anker",
          text: item.text.trim(),
        }))
    : [];
  
return {
    format: raw?.format === "luisterboek" ? "luisterboek" : "boek",
    listenedMinutes:
      raw?.listenedMinutes != null && Number.isFinite(Number(raw.listenedMinutes))
        ? Math.max(0, Math.round(Number(raw.listenedMinutes)))
        : null,
    totalMinutes:
      raw?.totalMinutes != null && Number.isFinite(Number(raw.totalMinutes))
        ? Math.max(0, Math.round(Number(raw.totalMinutes)))
        : null,
    playbackSpeed: normalizePlaybackSpeed(raw?.playbackSpeed),
    sourceNote: typeof raw?.sourceNote === "string" ? raw.sourceNote.trim() : "",
    savedMood: ["licht", "meeslepend", "nadenken"].includes(raw?.savedMood)
      ? raw.savedMood
      : "",
    displayTitle: typeof raw?.displayTitle === "string" ? raw.displayTitle.trim() : "",
    displayAuthor: typeof raw?.displayAuthor === "string" ? raw.displayAuthor.trim() : "",
    lastTrackedPage:
      raw?.lastTrackedPage != null && Number.isFinite(Number(raw.lastTrackedPage))
        ? Math.max(0, Number(raw.lastTrackedPage))
        : null,
    pageUpdatedAt: Number(raw?.pageUpdatedAt) || 0,
    anchors,
  };
}

function formatAnchorPosition(entry, value) {
  if (entry.format === "luisterboek") {
    return formatClockTime(value);
  }
  return `p. ${value}`;
}

function getLatestAnchor(entry, maxPosition = null) {
  const valid = entry.anchors
    .filter((item) => maxPosition == null || item.page <= maxPosition)
    .sort((a, b) => a.page - b.page);
  return valid.length > 0 ? valid[valid.length - 1] : null;
}

function findEntryForBook(store, title, author) {
  const exactKey = makeBookKey(title, author);
  if (store[exactKey]) return normalizeEntry(store[exactKey]);

  const cleanTitle = (title || "").trim().toLowerCase();
  if (!cleanTitle) return normalizeEntry(null);

  const fallbackKey = Object.keys(store).find((key) => {
    if (!key.includes("::")) return false;
    const [storedTitle] = key.split("::");
    return storedTitle === cleanTitle;
  });
  return fallbackKey ? normalizeEntry(store[fallbackKey]) : normalizeEntry(null);
}

function mergeImportedStore(existingStore, importedPayload) {
  const merged = { ...existingStore };
  const source =
    importedPayload &&
    typeof importedPayload.data === "object" &&
    !Array.isArray(importedPayload.data)
      ? importedPayload.data
      : importedPayload;

  if (!source || typeof source !== "object" || Array.isArray(source)) {
    throw new Error("Ongeldig JSON-formaat.");
  }

  Object.entries(source).forEach(([key, rawEntry]) => {
    if (!key.includes("::")) return;
    const clean = normalizeEntry(rawEntry);
    const current = normalizeEntry(merged[key]);
    const seen = new Set(
      current.anchors.map((a) => `${a.page}|${a.type}|${a.text.toLowerCase()}`)
    );

    clean.anchors.forEach((anchor) => {
      const sig = `${anchor.page}|${anchor.type}|${anchor.text.toLowerCase()}`;
      if (!seen.has(sig)) {
        seen.add(sig);
        current.anchors.push(anchor);
      }
    });

    const useCleanProgress = clean.pageUpdatedAt >= current.pageUpdatedAt;
    merged[key] = {
      format:
        clean.format === "luisterboek" || current.format === "luisterboek"
          ? useCleanProgress
            ? clean.format
            : current.format
          : "boek",
      listenedMinutes: useCleanProgress
        ? clean.listenedMinutes ?? current.listenedMinutes
        : current.listenedMinutes ?? clean.listenedMinutes,
      totalMinutes: clean.totalMinutes ?? current.totalMinutes,
      playbackSpeed: useCleanProgress
        ? clean.playbackSpeed
        : current.playbackSpeed || clean.playbackSpeed,
      sourceNote: clean.sourceNote || current.sourceNote,
      savedMood: clean.savedMood || current.savedMood,
      displayTitle: clean.displayTitle || current.displayTitle,
      displayAuthor: clean.displayAuthor || current.displayAuthor,
      lastTrackedPage: useCleanProgress
        ? clean.lastTrackedPage ?? current.lastTrackedPage
        : current.lastTrackedPage,
      pageUpdatedAt: Math.max(clean.pageUpdatedAt, current.pageUpdatedAt),
      anchors: current.anchors.sort((a, b) => a.page - b.page),
    };
  });

  return merged;
}

function exportExtraNotes() {
  const payload = {
    app: "Jouw kleine bibliotheek",
    storageKey: STORAGE_KEY,
    exportedAt: new Date().toISOString(),
    data: loadStore(),
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `jkb-extra-notities-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
function findFieldByLabel(container, labelPart) {
  const needle = labelPart.toLowerCase();
  const labels = [...container.querySelectorAll("label")];
  const match = labels.find((el) => {
    const txt = el.textContent.toLowerCase();
    return txt.includes(needle) && !txt.includes("open library") && !txt.includes("zoek");
  });

  if (match) {
    if (match.htmlFor) {
      const byId = document.getElementById(match.htmlFor);
      if (byId && container.contains(byId)) return byId;
    }
    const nested = match.querySelector("input, select, textarea");
    if (nested) return nested;

    let sibling = match.nextElementSibling;
    while (sibling) {
      if (sibling.matches("input, select, textarea")) return sibling;
      const inner = sibling.querySelector("input, select, textarea");
      if (inner) return inner;
      if (sibling.tagName === "LABEL") break;
      sibling = sibling.nextElementSibling;
    }

    if (match.parentElement && match.parentElement !== container) {
      const groupField = match.parentElement.querySelector("input, select, textarea");
      if (groupField) return groupField;
    }
  }

  return (
    [...container.querySelectorAll("input, select, textarea")].find((field) => {
      const hint = `${field.name || ""} ${field.id || ""} ${field.placeholder || ""} ${
        field.getAttribute("aria-label") || ""
      }`.toLowerCase();
      return hint.includes(needle);
    }) || null
  );
}

function findDirectSaveButton(container) {
  const buttons = [...container.querySelectorAll("button")].filter(
    (btn) => btn.textContent.trim().toLowerCase() === "opslaan"
  );
  if (buttons.length <= 1) return buttons[0] || null;
  return (
    buttons.find((btn) => {
      const section = btn.closest("form, dialog, section");
      return section === container || !section;
    }) || buttons[0]
  );
}

function findBookFormContainer() {
  const heading = [...document.querySelectorAll("h1, h2, h3, h4")].find((el) => {
    const txt = el.textContent.trim().toLowerCase();
    return txt === "boek toevoegen" || txt === "boek bewerken";
  });
  if (!heading) return null;

  let node = heading.parentElement;
  while (node && node !== document.body) {
    const headingsCount = node.querySelectorAll("h1, h2, h3, h4").length;
    const hasSave = [...node.querySelectorAll("button")].some(
      (btn) => btn.textContent.trim().toLowerCase() === "opslaan"
    );
    const hasPage = [...node.querySelectorAll("label")].some((el) =>
      el.textContent.toLowerCase().includes("huidige pagina")
    );
    if (hasSave && hasPage) return node;
    if (headingsCount > 2) break;
    node = node.parentElement;
  }
  return heading.closest("dialog, form, section, div");
}

function hasCardBorderOrBackground(el) {
  const style = window.getComputedStyle(el);
  const bw =
    parseFloat(style.borderTopWidth) +
    parseFloat(style.borderRightWidth) +
    parseFloat(style.borderBottomWidth) +
    parseFloat(style.borderLeftWidth);
  const bg = style.backgroundColor || "";
  const hasVisibleBg =
    bg !== "" && bg !== "transparent" && bg !== "rgba(0, 0, 0, 0)";
  const hasShadow = style.boxShadow && style.boxShadow !== "none";
  return bw >= 1 || hasVisibleBg || hasShadow;
}

function findCardContainer(triggerEl) {
  let innerCard = null;
  let node = triggerEl.parentElement;

  while (node && node !== document.body) {
    const multipleCards = node.querySelectorAll(".jkb-summary-jump-btn").length > 1;
    if (multipleCards) break;

    const headings = [...node.querySelectorAll("h1, h2, h3, h4, strong, b")];
    const hasTitle = headings.some((el) => {
      const t = el.textContent.trim();
      return (
        t.length > 0 &&
        t.length < 140 &&
        !/^(review|waar was ik|waar was ik\?|ankerzin|boek toevoegen|boek bewerken|omslag aanpassen|inloggen \/ registreren|privacyverklaring|jouw kleine bibliotheek)$/i.test(
          t
        )
      );
    });

    if (hasTitle && !innerCard) {
      innerCard = node;
    }

    if (innerCard && node.querySelector("img") && hasCardBorderOrBackground(node)) {
      return node;
    }

    node = node.parentElement;
  }

  return innerCard;
}

function parsePageNumberFromCard(card, rawText) {
  const numberInputs = [
    ...card.querySelectorAll('input[type="number"], input[inputmode="numeric"]'),
  ].filter((inp) => !inp.closest(".jkb-inline-anchor-editor"));

  if (numberInputs.length > 0) {
    const val = Number(numberInputs[0].value);
    if (Number.isFinite(val) && val >= 0) return val;
  }

  const patterns = [
    /(?:p\.|pag\.|pagina|blz\.|bladzijde)\s*(\d+)/i,
    /(\d+)\s*(?:van|\/)\s*\d+/i,
  ];
  for (const regex of patterns) {
    const match = rawText.match(regex);
    if (match) {
      const parsed = Number(match[1]);
      if (Number.isFinite(parsed) && parsed >= 0) return parsed;
    }
  }
  return null;
}

function extractBookFromCard(triggerEl) {
  const card = findCardContainer(triggerEl);
  if (!card) return null;

  const titleEl = card.querySelector("h1, h2, h3, h4, .book-title, [class*='title']");
  const title = titleEl ? titleEl.textContent.trim() : "";

  const authorEl = card.querySelector(".book-author, [class*='author']");
  let author = authorEl
    ? authorEl.textContent.replace(/^door\s+/i, "").trim()
    : "";

  const rawText = card.innerText || card.textContent || "";
  if (!author && title) {
    const lines = rawText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const titleIdx = lines.findIndex((l) => l === title);
    if (titleIdx >= 0 && lines[titleIdx + 1]) {
      const candidate = lines[titleIdx + 1].replace(/^door\s+/i, "").trim();
      if (!/^(review|waar was ik|ankerzin|bewerk|p\.|pagina|luisterboek|\d+|☆|★)/i.test(candidate)) {
        author = candidate;
      }
    }
  }

  const currentPage = parsePageNumberFromCard(card, rawText);
  if (!title) return null;
  return { title, author, currentPage, card };
}

function deleteBookFromStore(title, author) {
  const store = loadStore();
  const exactKey = makeBookKey(title, author);
  const cleanTitle = (title || "").trim().toLowerCase();
  let changed = false;

  if (store[exactKey]) {
    delete store[exactKey];
    changed = true;
  } else if (cleanTitle) {
    Object.keys(store).forEach((key) => {
      if (!key.includes("::")) return;
      const [storedTitle] = key.split("::");
      if (storedTitle === cleanTitle) {
        delete store[key];
        changed = true;
      }
    });
  }

  if (changed) saveStore(store);
  return changed;
}

function bindCardDeleteButtons() {
  const buttons = [...document.querySelectorAll("button")];
  buttons.forEach((btn) => {
    if (
      btn.closest(".jkb-extra-fields") ||
      btn.closest(".jkb-inline-anchor-editor") ||
      btn.dataset.jkbDeleteBound === "1"
    ) {
      return;
    }
    const label = `${btn.textContent} ${btn.getAttribute("aria-label") || ""} ${
      btn.title || ""
    }`
      .trim()
      .toLowerCase();
    if (!/verwijder|wis\b|delete/.test(label)) return;
    if (/omslag/.test(label)) return;

    const cardInfo = extractBookFromCard(btn);
    if (!cardInfo) return;

    btn.dataset.jkbDeleteBound = "1";
    btn.addEventListener("click", () => {
      const targetTitle = cardInfo.title;
      const targetAuthor = cardInfo.author;
      setTimeout(() => {
        const stillPresent = [...document.querySelectorAll(".jkb-summary-jump-btn")].some(
          (jumpBtn) => {
            const info = extractBookFromCard(jumpBtn);
            return (
              info &&
              makeBookKey(info.title, info.author) ===
                makeBookKey(targetTitle, targetAuthor)
            );
          }
        );
        if (!stillPresent) {
          deleteBookFromStore(targetTitle, targetAuthor);
        }
      }, 250);
    });
  });
}

function getKnownBooks() {
  const booksMap = new Map();
  document.querySelectorAll(".jkb-summary-jump-btn").forEach((btn) => {
    const info = extractBookFromCard(btn);
    if (!info) return;
    const key = makeBookKey(info.title, info.author);
    booksMap.set(key, {
      title: info.title,
      author: info.author,
      currentPage: info.currentPage,
      card: info.card,
    });
  });
  return [...booksMap.entries()].map(([key, info]) => ({ key, ...info }));
}

function syncActiveCardPageTimestamps() {
  const books = getKnownBooks();
  if (books.length === 0) return;

  const store = loadStore();
  let changed = false;
  const now = Date.now();

  books.forEach((book, idx) => {
    const current = normalizeEntry(store[book.key]);
    if (current.format === "luisterboek") return;
    const page = book.currentPage;
    if (page == null || !Number.isFinite(page)) return;
    if (page === 0 && current.lastTrackedPage != null && current.lastTrackedPage > 0) {
      return;
    }
    if (current.lastTrackedPage !== page || !current.displayTitle) {
      current.displayTitle = book.title;
      if (book.author) current.displayAuthor = book.author;
      current.lastTrackedPage = page;
      current.pageUpdatedAt = now + idx;
      store[book.key] = current;
      changed = true;
    }
  });

  if (changed) saveStore(store);
}

function resolveBestBookPage(book, entry) {
  if (entry.format === "luisterboek") {
    if (entry.listenedMinutes != null && entry.listenedMinutes > 0) {
      return entry.listenedMinutes;
    }
    const latestAudio = getLatestAnchor(entry);
    if (latestAudio && latestAudio.page > 0) return latestAudio.page;
    return entry.listenedMinutes ?? 0;
  }
  if (book.currentPage != null && book.currentPage > 0) return book.currentPage;
  if (entry.lastTrackedPage != null && entry.lastTrackedPage > 0) {
    return entry.lastTrackedPage;
  }
  const latest = getLatestAnchor(entry);
  if (latest && latest.page > 0) return latest.page;
  if (book.currentPage != null) return book.currentPage;
  if (entry.lastTrackedPage != null) return entry.lastTrackedPage;
  return latest ? latest.page : 0;
}

function findHeaderStatusElement() {
  const existing = document.querySelector('[data-jkb-header-status="1"]');
  if (existing && existing.isConnected) return existing;

  const candidates = [...document.querySelectorAll("p, div, span, small")];
  const match = candidates.find((el) => {
    if (el.children.length > 0) return false;
    if (el.closest(".jkb-extra-fields, #jkbTopbarRecapNotice, #jkbOwnBookCard")) {
      return false;
    }
    const text = el.textContent.trim();
    return (
      /^.+\s+[—–-]\s+pagina\s+\d+(?:\s+van\s+\d+)?$/i.test(text) ||
      /^.+\s+[—–-]\s+luisterboek\s+·\s+.+$/i.test(text)
    );
  });

  if (match) {
    match.setAttribute("data-jkb-header-status", "1");
  }
  return match || null;
}

function getHeaderStatusBookItem() {
  const statusEl = findHeaderStatusElement();
  if (!statusEl) return null;
  const match = statusEl.textContent
    .trim()
    .match(/^(.+?)\s+[—–-]\s+pagina\s+(\d+)(?:\s+van\s+(\d+))?$/i);
  if (!match) return null;
  return {
    title: match[1].trim(),
    author: "",
    format: "boek",
    page: Number(match[2]) || 0,
    totalPages: match[3] ? Number(match[3]) : null,
    totalMinutes: null,
    playbackSpeed: 1,
    card: null,
  };
}

function getMostRecentBookPageItem() {
  const store = loadStore();
  const activeBooks = getKnownBooks();

  if (activeBooks.length > 0) {
    const items = activeBooks.map((book, idx) => {
      const entry = findEntryForBook(store, book.title, book.author);
      return {
        title: book.title,
        author: book.author,
        format: entry.format,
        page: resolveBestBookPage(book, entry),
        totalMinutes: entry.totalMinutes,
        playbackSpeed: entry.playbackSpeed,
        updatedAt: entry.pageUpdatedAt || 0,
        order: idx,
        card: book.card,
      };
    });

    items.sort((a, b) => {
      const aPositive = a.page > 0 ? 1 : 0;
      const bPositive = b.page > 0 ? 1 : 0;
      if (aPositive !== bPositive) return bPositive - aPositive;
      if (b.updatedAt !== a.updatedAt) return b.updatedAt - a.updatedAt;
      return a.order - b.order;
    });

    return items[0];
  }

  const headerItem = getHeaderStatusBookItem();
  if (headerItem) return headerItem;

  const stored = Object.entries(store)
    .filter(([k]) => k.includes("::"))
    .map(([k, raw]) => {
      const [storedTitle, storedAuthor] = k.split("::");
      const entry = normalizeEntry(raw);
      return {
        title: entry.displayTitle || formatDisplayLabel(storedTitle),
        author: entry.displayAuthor || formatDisplayLabel(storedAuthor || ""),
        format: entry.format,
        page: resolveBestBookPage({ currentPage: null }, entry),
        totalMinutes: entry.totalMinutes,
        playbackSpeed: entry.playbackSpeed,
        updatedAt: entry.pageUpdatedAt || 0,
        card: null,
      };
    })
    .sort((a, b) => b.updatedAt - a.updatedAt);

  return stored[0] || null;
}

function updateHeaderStatusLine(preferredTotal = null) {
  const statusEl = findHeaderStatusElement();
  if (!statusEl) return;
  const item = getMostRecentBookPageItem();
  if (!item) return;

  if (item.format === "luisterboek") {
    const nextAudioText =
      item.title +
      " — " +
      formatAudioProgressLabel(item.page, item.totalMinutes, item.playbackSpeed);
    if (statusEl.textContent.trim() !== nextAudioText) {
      statusEl.textContent = nextAudioText;
    }
    return;
  }

  const existingMatch = statusEl.textContent
    .trim()
    .match(/^(.+?)\s+[—–-]\s+pagina\s+\d+(?:\s+van\s+(\d+))?$/i);
  const existingTitle = existingMatch ? existingMatch[1].trim().toLowerCase() : "";
  const existingTotal = existingMatch && existingMatch[2] ? Number(existingMatch[2]) : null;

  const total =
    preferredTotal != null && preferredTotal > 0
      ? preferredTotal
      : existingTitle === item.title.toLowerCase()
      ? existingTotal
      : null;

  const suffix = total ? " van " + total : "";
  const nextText = item.title + " — pagina " + item.page + suffix;
  if (statusEl.textContent.trim() !== nextText) {
    statusEl.textContent = nextText;
  }
}


let highlightTimer = null;

function clearCardHighlight() {
  if (highlightTimer) {
    clearTimeout(highlightTimer);
    highlightTimer = null;
  }
  document.querySelectorAll(".jkb-card-highlighted").forEach((el) => {
    el.classList.remove("jkb-card-highlighted");
  });
}

function highlightBookCard(card) {
  clearCardHighlight();
  if (!card || !card.isConnected) return;
  card.classList.add("jkb-card-highlighted");
  card.scrollIntoView({ behavior: "smooth", block: "center" });
  highlightTimer = setTimeout(() => {
    card.classList.remove("jkb-card-highlighted");
    highlightTimer = null;
  }, 5000);
}

function showTopBarRecapNotice(anchorButton, specificItem = null) {
  ensureExtensionStyles();
  const item = specificItem || getMostRecentBookPageItem();

  let notice = document.getElementById("jkbTopbarRecapNotice");
  if (!notice) {
    notice = document.createElement("div");
    notice.id = "jkbTopbarRecapNotice";
    notice.setAttribute("role", "status");
    const host =
      anchorButton?.closest("header, nav, div") || document.body.firstElementChild;
    if (host && host.parentElement) {
      host.insertAdjacentElement("afterend", notice);
    } else {
      document.body.prepend(notice);
    }
  }

  notice.innerHTML = "";
  const msg = document.createElement("span");
  if (item) {
    const titlePart = item.author ? item.title + " (" + item.author + ")" : item.title;
    if (item.format === "luisterboek") {
      msg.textContent =
        titlePart +
        " — " +
        formatAudioProgressLabel(item.page, item.totalMinutes, item.playbackSpeed);
    } else {
      msg.textContent = titlePart + " — pagina " + item.page;
    }
  } else {
    msg.textContent = "Je hebt nog geen opgeslagen voortgang bij je huidige boeken.";
  }

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.textContent = "Sluiten";
  closeBtn.addEventListener("click", () => {
    notice.remove();
    clearCardHighlight();
  });

  notice.appendChild(msg);
  notice.appendChild(closeBtn);

  if (item?.card) {
    highlightBookCard(item.card);
  }
}


function toggleInlineAnchorEditor(triggerBtn, editAnchorId = null) {
  ensureExtensionStyles();
  const info = extractBookFromCard(triggerBtn);
  if (!info || !info.card) return;

  const existing = info.card.querySelector(".jkb-inline-anchor-editor");
  if (existing) {
    const sameMode = (existing.dataset.editId || "") === (editAnchorId || "");
    existing.remove();
    if (sameMode) return;
  }

  const store = loadStore();
  const key = makeBookKey(info.title, info.author);
  const entry = normalizeEntry(store[key]);
  const isAudio = entry.format === "luisterboek";
  let activeEditId = editAnchorId || null;

  const editor = document.createElement("div");
  editor.className = "jkb-inline-anchor-editor";
  editor.dataset.editId = activeEditId || "";

  const historyList = document.createElement("ul");
  historyList.className = "jkb-inline-anchor-history";

  const posField = document.createElement("input");
  posField.style.width = isAudio ? "82px" : "72px";
  posField.style.padding = "0.3rem";

  const typeField = document.createElement("select");
  typeField.ariaLabel = "Type notitie";
  typeField.innerHTML = `<option value="anker">Ankerzin</option><option value="personage">Personage</option>`;

  const textField = document.createElement("input");
  textField.type = "text";
  textField.placeholder = isAudio
    ? "Korte herinnering voor dit tijdstip"
    : "Korte herinnering voor deze pagina";
  textField.style.flex = "1";
  textField.style.minWidth = "160px";
  textField.style.padding = "0.3rem";

  const saveBtn = document.createElement("button");
  saveBtn.type = "button";

  const newBtn = document.createElement("button");
  newBtn.type = "button";
  newBtn.textContent = "Nieuwe";

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.textContent = "Sluiten";

  function loadFormForItem(item, currentEntry) {
    activeEditId = item ? item.id : null;
    editor.dataset.editId = activeEditId || "";
    const defaultPos = item ? item.page : resolveBestBookPage(info, currentEntry);

    if (isAudio) {
      posField.type = "text";
      posField.placeholder = "u:mm";
      posField.ariaLabel = "Tijdstip (u:mm)";
      posField.value = formatClockTime(defaultPos);
    } else {
      posField.type = "number";
      posField.min = "0";
      posField.ariaLabel = "Paginanummer";
      posField.value = String(defaultPos);
    }

    typeField.value = item ? item.type : "anker";
    textField.value = item ? item.text : "";
    saveBtn.textContent = item ? "Bijwerken" : "Vastpinnen";
    newBtn.style.display = item ? "inline-block" : "none";
  }

  function renderHistory() {
    const freshStore = loadStore();
    const current = normalizeEntry(freshStore[key]);
    const currentPos = isAudio ? current.listenedMinutes : info.currentPage;
    const sorted = [...current.anchors].sort((a, b) => a.page - b.page);

    historyList.innerHTML = "";
    if (sorted.length === 0) {
      historyList.style.display = "none";
      return;
    }

    historyList.style.display = "flex";
    sorted.forEach((item) => {
      const li = document.createElement("li");
      const label = item.type === "personage" ? "Personage" : "Ankerzin";
      const aheadTag =
        currentPos != null && item.page > currentPos ? " (verderop)" : "";

      const span = document.createElement("span");
      span.className = "jkb-inline-anchor-history-text";
      span.textContent =
        formatAnchorPosition(current, item.page) +
        " · " +
        label +
        aheadTag +
        ": " +
        item.text;
      if (item.id === activeEditId) {
        span.style.fontWeight = "600";
      }

      const actions = document.createElement("span");
      actions.className = "jkb-inline-anchor-history-actions";

      const editItemBtn = document.createElement("button");
      editItemBtn.type = "button";
      editItemBtn.textContent = "Bewerk";
      editItemBtn.addEventListener("click", () => {
        loadFormForItem(item, current);
        renderHistory();
        textField.focus();
      });

      const delItemBtn = document.createElement("button");
      delItemBtn.type = "button";
      delItemBtn.textContent = "Wis";
      delItemBtn.addEventListener("click", () => {
        const nextStore = loadStore();
        const updated = normalizeEntry(nextStore[key]);
        updated.anchors = updated.anchors.filter((a) => a.id !== item.id);
        nextStore[key] = updated;
        saveStore(nextStore);
        if (activeEditId === item.id) {
          loadFormForItem(null, updated);
        }
        renderHistory();
        renderCardLatestAnchors();
      });

      actions.appendChild(editItemBtn);
      actions.appendChild(delItemBtn);
      li.appendChild(span);
      li.appendChild(actions);
      historyList.appendChild(li);
    });
  }

  function commitInlineSave() {
    const cleanText = textField.value.trim();
    if (!cleanText) return;
    const posNum = isAudio
      ? parseDurationToMinutes(posField.value) ?? 0
      : Math.max(0, Number(posField.value) || 0);
    const noteType = typeField.value === "personage" ? "personage" : "anker";

    const freshStore = loadStore();
    const current = normalizeEntry(freshStore[key]);
    current.displayTitle = info.title;
    if (info.author) current.displayAuthor = info.author;
    if (current.format === "luisterboek") {
      current.listenedMinutes = posNum;
    } else {
      current.lastTrackedPage = posNum;
    }
    current.pageUpdatedAt = Date.now();

    if (activeEditId) {
      current.anchors = current.anchors.map((a) =>
        a.id === activeEditId
          ? { ...a, page: posNum, type: noteType, text: cleanText }
          : a
      );
    } else {
      current.anchors.push({
        id: makeAnchorId(),
        page: posNum,
        type: noteType,
        text: cleanText,
      });
    }

    current.anchors.sort((a, b) => a.page - b.page);
    freshStore[key] = current;
    saveStore(freshStore);
    loadFormForItem(null, current);
    renderHistory();
    renderCardLatestAnchors();
    updateHeaderStatusLine();
  }

  saveBtn.addEventListener("click", commitInlineSave);
  newBtn.addEventListener("click", () => {
    const freshEntry = normalizeEntry(loadStore()[key]);
    loadFormForItem(null, freshEntry);
    renderHistory();
    textField.focus();
  });
  closeBtn.addEventListener("click", () => editor.remove());

  [posField, textField].forEach((inp) => {
    inp.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        commitInlineSave();
      } else if (event.key === "Escape") {
        event.preventDefault();
        editor.remove();
      }
    });
  });

  const initialItem = activeEditId
    ? entry.anchors.find((a) => a.id === activeEditId) || null
    : null;
  loadFormForItem(initialItem, entry);
  renderHistory();

  editor.appendChild(historyList);
  editor.appendChild(posField);
  editor.appendChild(typeField);
  editor.appendChild(textField);
  editor.appendChild(saveBtn);
  editor.appendChild(newBtn);
  editor.appendChild(closeBtn);

  const anchorLine = info.card.querySelector(".jkb-card-latest-anchor");
  const mountAfter =
    anchorLine ||
    info.card.querySelector(".jkb-card-audio-progress") ||
    triggerBtn.parentElement ||
    info.card;
  mountAfter.insertAdjacentElement("afterend", editor);
  textField.focus();
}

function syncCardNativePageDisplay(card, isAudio) {
  card.querySelectorAll("input, label, p, span, div, small").forEach((el) => {
    if (
      el.closest(
        ".jkb-extra-fields, .jkb-inline-anchor-editor, .jkb-card-audio-progress, .jkb-card-latest-anchor"
      )
    ) {
      return;
    }

    const rowText = (el.textContent || "").replace(/\s+/g, " ").trim();
    const isPageProgressRow =
      el.querySelectorAll('input[type="number"], input[inputmode="numeric"]').length >= 1 &&
      /\bpagina\b/i.test(rowText) &&
      rowText.length < 60 &&
      !el.querySelector("h1, h2, h3, h4, button, img");

    const isNumericInput =
      el.tagName === "INPUT" &&
      (el.type === "number" || el.getAttribute("inputmode") === "numeric");

    const isLeafText =
      el.children.length === 0 &&
      /^(?:pagina|van|p\.|pag\.|blz\.|bladzijde|\d+\s*%)$/i.test(rowText);

    const rect = el.getBoundingClientRect();
    const isNativeProgressBar =
      el.tagName === "DIV" &&
      !el.classList.contains("jkb-audio-progress-wrap") &&
      !el.classList.contains("jkb-audio-progress-track") &&
      !el.classList.contains("jkb-audio-progress-fill") &&
      el.textContent.trim() === "" &&
      rect.height >= 2 &&
      rect.height <= 12 &&
      rect.width >= 80 &&
      !el.querySelector("button, input, img");

    if (!isPageProgressRow && !isNumericInput && !isLeafText && !isNativeProgressBar) {
      return;
    }

    if (isAudio) {
      if (el.dataset.jkbHiddenPageUi !== "1") {
        el.dataset.jkbPrevDisplay = el.style.display || "";
        el.dataset.jkbHiddenPageUi = "1";
        el.style.display = "none";
      }
    } else if (el.dataset.jkbHiddenPageUi === "1") {
      el.style.display = el.dataset.jkbPrevDisplay || "";
      delete el.dataset.jkbHiddenPageUi;
      delete el.dataset.jkbPrevDisplay;
    }
  });
}

function renderCardLatestAnchors() {
  ensureExtensionStyles();
  const store = loadStore();

  document.querySelectorAll(".jkb-summary-jump-btn").forEach((btn) => {
    const info = extractBookFromCard(btn);
    if (!info || !info.card) return;

    const entry = findEntryForBook(store, info.title, info.author);
    const actionRow = btn.parentElement || info.card;

    const isAudioCard = entry.format === "luisterboek";
    syncCardNativePageDisplay(info.card, isAudioCard);

    const existingAudio = info.card.querySelector(".jkb-card-audio-progress");
    const existingBar = info.card.querySelector(".jkb-audio-progress-wrap");
    if (isAudioCard) {
      const listened = Math.max(0, Number(entry.listenedMinutes) || 0);
      const total =
        entry.totalMinutes != null && Number(entry.totalMinutes) > 0
          ? Number(entry.totalMinutes)
          : null;
      const pct = total ? Math.min(100, Math.round((listened / total) * 100)) : 0;

      const audioText = formatAudioProgressLabel(
        listened,
        entry.totalMinutes,
        entry.playbackSpeed
      );
      const audioLine = existingAudio || document.createElement("p");
      audioLine.className = "jkb-card-audio-progress";
      audioLine.textContent = audioText;
      if (!existingAudio) {
        actionRow.insertAdjacentElement("beforebegin", audioLine);
      }

      const barWrap = existingBar || document.createElement("div");
      barWrap.className = "jkb-audio-progress-wrap";
      barWrap.innerHTML =
        '<div class="jkb-audio-progress-track"><div class="jkb-audio-progress-fill" style="width:' +
        pct +
        '%"></div></div><span class="jkb-audio-progress-pct">' +
        pct +
        "%</span>";
      if (!existingBar) {
        audioLine.insertAdjacentElement("afterend", barWrap);
      }
    } else {
      if (existingAudio) existingAudio.remove();
      if (existingBar) existingBar.remove();
    }

    const existingLine = info.card.querySelector(".jkb-card-latest-anchor");
    const maxPos =
      entry.format === "luisterboek" ? entry.listenedMinutes : info.currentPage;
    const latest = getLatestAnchor(entry, maxPos);

    if (!latest) {
      if (existingLine) existingLine.remove();
      return;
    }

    const label = latest.type === "personage" ? "Personage" : "Ankerzin";
    const text =
      formatAnchorPosition(entry, latest.page) + " · " + label + ": " + latest.text;

    if (
      existingLine &&
      existingLine.dataset.anchorText === text &&
      existingLine.dataset.anchorId === latest.id
    ) {
      return;
    }

    const line = existingLine || document.createElement("p");
    line.className = "jkb-card-latest-anchor";
    line.dataset.anchorId = latest.id;
    line.dataset.anchorText = text;
    line.title = text + " (klik om te bewerken)";
    line.tabIndex = 0;
    line.setAttribute("role", "button");
    line.innerHTML = "";

    line.appendChild(createPencilIconElement());
    const span = document.createElement("span");
    span.textContent = text;
    span.style.overflow = "hidden";
    span.style.textOverflow = "ellipsis";
    line.appendChild(span);

    if (!existingLine) {
      line.addEventListener("click", (event) => {
        event.stopPropagation();
        toggleInlineAnchorEditor(btn, line.dataset.anchorId);
      });
      line.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggleInlineAnchorEditor(btn, line.dataset.anchorId);
        }
      });
      const anchorHost =
        info.card.querySelector(".jkb-audio-progress-wrap") ||
        info.card.querySelector(".jkb-card-audio-progress") ||
        actionRow;
anchorHost.insertAdjacentElement(
  anchorHost === actionRow ? "beforebegin" : "afterend",
  line
);

    }
  });
}

function bindTopBarWhereWasIButton() {
  const buttons = [...document.querySelectorAll("button")];
  buttons.forEach((btn) => {
    if (
      btn.classList.contains("jkb-summary-jump-btn") ||
      btn.classList.contains("jkb-anchor-open-btn") ||
      btn.dataset.jkbTopbarBound === "1"
    ) {
      return;
    }
    const text = btn.textContent.trim().toLowerCase();
    if (text !== "waar was ik?" && text !== "waar was ik") return;

    btn.dataset.jkbTopbarBound = "1";
    btn.addEventListener(
      "click",
      (event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (document.activeElement && typeof document.activeElement.blur === "function") {
          document.activeElement.blur();
        }
        showTopBarRecapNotice(btn, null);
      },
      true
    );
  });
}

function bindTopBarExportAndImport() {
  const buttons = [...document.querySelectorAll("button")];
  buttons.forEach((btn) => {
    if (
      btn.closest(".jkb-extra-fields") ||
      btn.dataset.jkbUnifiedTransferBound === "1"
    ) {
      return;
    }

    const label = btn.textContent.trim().toLowerCase();
    if (label === "exporteren") {
      btn.dataset.jkbUnifiedTransferBound = "1";
      btn.addEventListener("click", () => {
        setTimeout(() => {
          exportExtraNotes();
        }, 250);
      });
    }
  });

  document.querySelectorAll('input[type="file"]').forEach((fileInput) => {
    if (
      fileInput.id === "jkbImportFile" ||
      fileInput.dataset.jkbUnifiedImportBound === "1"
    ) {
      return;
    }

    fileInput.dataset.jkbUnifiedImportBound = "1";
    fileInput.addEventListener("change", async () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        const source =
          parsed && typeof parsed.data === "object" && !Array.isArray(parsed.data)
            ? parsed.data
            : parsed;
        const hasExtraKeys =
          source &&
          typeof source === "object" &&
          !Array.isArray(source) &&
          Object.keys(source).some((k) => k.includes("::"));
        if (!hasExtraKeys) return;

        const merged = mergeImportedStore(loadStore(), parsed);
        saveStore(merged);
        renderCardLatestAnchors();
        renderFormatFilterBar();
        updateHeaderStatusLine();
      } catch {
        // Geen extra notities in dit bestand; hoofdapp handelt eigen import af
      }
    });
  });
}

function injectReviewShortcutButtons() {
  const buttons = [...document.querySelectorAll("button")];
  buttons.forEach((btn) => {
    if (
      btn.classList.contains("jkb-summary-jump-btn") ||
      btn.classList.contains("jkb-anchor-open-btn")
    ) {
      return;
    }
    const label = btn.textContent.trim().toLowerCase();
    if (label !== "review" && label !== "reviews") return;
    if (btn.nextElementSibling?.classList.contains("jkb-summary-jump-btn")) return;
if (btn.parentElement) {
  btn.parentElement.classList.add("jkb-card-action-row");
}
    const shortcut = document.createElement("button");
    shortcut.type = "button";
    shortcut.className = (btn.className + " jkb-summary-jump-btn").trim();
    shortcut.textContent = "Waar was ik?";
    shortcut.title = "Toon melding met voortgang en laat deze tegel oplichten";
    shortcut.addEventListener(
      "click",
      (event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (document.activeElement && typeof document.activeElement.blur === "function") {
          document.activeElement.blur();
        }
        const info = extractBookFromCard(btn);
        if (info) {
          const store = loadStore();
          const entry = findEntryForBook(store, info.title, info.author);
          showTopBarRecapNotice(shortcut, {
            title: info.title,
            author: info.author,
            format: entry.format,
            page: resolveBestBookPage(info, entry),
            totalMinutes: entry.totalMinutes,
            playbackSpeed: entry.playbackSpeed,
            card: info.card,
          });
        } else {
          showTopBarRecapNotice(shortcut, null);
        }
      },
      true
    );

    const anchorBtn = document.createElement("button");
    anchorBtn.type = "button";
    anchorBtn.className = (btn.className + " jkb-anchor-open-btn").trim();
    anchorBtn.textContent = "Ankerzin";
    anchorBtn.title = "Schrijf een korte ankerzin bij dit boek";
    anchorBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      toggleInlineAnchorEditor(shortcut, null);
    });

    btn.insertAdjacentElement("afterend", shortcut);
    shortcut.insertAdjacentElement("afterend", anchorBtn);
  });
}

function injectBookFormFields() {
  const container = findBookFormContainer();
  if (!container || container.querySelector("#jkbSourceNote")) return;

  const saveButton = findDirectSaveButton(container);
  if (!saveButton) return;

  const wrapper = document.createElement("div");
  wrapper.className = "jkb-extra-fields";
  wrapper.innerHTML = `
    <div style="margin: 0.75rem 0;">
      <label for="jkbSourceNote" style="display:block;font-weight:600;">
        Waarom op je lijst? (optioneel)
      </label>
      <input
        id="jkbSourceNote"
        type="text"
        placeholder="Bijv. tip van Lotte tijdens etentje"
        style="width:100%;padding:0.45rem;margin-top:0.25rem;"
      />
    </div>
    <div style="margin: 0.75rem 0;">
      <label for="jkbSavedMood" style="display:block;font-weight:600;">
        Stemming (optioneel)
      </label>
      <select id="jkbSavedMood" style="width:100%;padding:0.45rem;margin-top:0.25rem;">
        <option value="">Geen voorkeur</option>
        <option value="licht">Licht</option>
        <option value="meeslepend">Meeslepend</option>
        <option value="nadenken">Iets om over na te denken</option>
      </select>
    </div>
    <details id="jkbAnchorBox" style="margin: 0.75rem 0;">
      <summary style="cursor:pointer;font-weight:600;">
        Waar was ik ook alweer? - klik om een korte samenvatting te schrijven
      </summary>
      <div style="margin: 0.5rem 0;">
        <label for="jkbBookPicker" style="display:block;font-size:0.875rem;margin-bottom:0.2rem;">
          Kies een bestaand boek:
        </label>
        <select id="jkbBookPicker" style="width:100%;padding:0.4rem;">
          <option value="">— Gebruik ingevulde titel hierboven —</option>
        </select>
      </div>
      <div
        id="jkbLatestAnchorBanner"
        style="display:none;margin:0.5rem 0;padding:0.55rem 0.7rem;border-left:3px solid ${LILAC_PURPLE};background:${LILAC_BG};border-radius:4px;font-size:0.92rem;"
      ></div>
      <ul id="jkbAnchorList" style="margin:0.5rem 0;padding-left:1.2rem;"></ul>
<div class="jkb-form-anchor-row">
        <input
          id="jkbAnchorPage"
          type="text"
          aria-label="Pagina of tijdstip"
          style="width:84px;padding:0.35rem;"
        />
        <select id="jkbAnchorType" aria-label="Type notitie">
          <option value="anker">Ankerzin</option>
          <option value="personage">Personage</option>
        </select>
        <input
          id="jkbAnchorText"
          type="text"
          placeholder="Korte herinnering voor dit moment"
          style="flex:1;min-width:160px;padding:0.35rem;"
        />
        <button id="jkbAnchorAdd" type="button">Vastpinnen</button>
        <button id="jkbAnchorCancel" type="button" style="display:none;">Annuleren</button>
      </div>
    </details>
  `;

  const titleInput = findFieldByLabel(container, "titel");
  const authorInput = findFieldByLabel(container, "auteur");
  const pageInput = findFieldByLabel(container, "huidige pagina");
  const totalPagesInput =
    findFieldByLabel(container, "totaal aantal pagina") ||
    findFieldByLabel(container, "aantal pagina");

  const formatSection = document.createElement("div");
  formatSection.className = "jkb-format-section";
  formatSection.innerHTML = `
    <div style="margin: 0.75rem 0;">
      <label for="jkbBookFormat" style="display:block;font-weight:600;">
        Type uitgave
      </label>
      <select id="jkbBookFormat" style="width:100%;padding:0.45rem;margin-top:0.25rem;">
        <option value="boek">Boek (pagina's)</option>
        <option value="luisterboek">Luisterboek (tijd)</option>
      </select>
    </div>
    <div
      id="jkbAudioFields"
      style="display:none;margin:0.75rem 0;padding:0.65rem;border:1px solid ${LILAC_BORDER};border-radius:8px;background:${LILAC_BG};"
    >
      <div style="display:flex;gap:0.6rem;flex-wrap:wrap;">
        <div style="flex:1;min-width:140px;">
          <label for="jkbAudioListened" style="display:block;font-weight:600;font-size:0.9rem;">
            Geluisterde tijd (u:mm)
          </label>
          <input
            id="jkbAudioListened"
            type="text"
            placeholder="Bijv. 2:15 of 135"
            style="width:100%;padding:0.4rem;margin-top:0.2rem;"
          />
        </div>
        <div style="flex:1;min-width:140px;">
          <label for="jkbAudioTotal" style="display:block;font-weight:600;font-size:0.9rem;">
            Totale duur (u:mm)
          </label>
          <input
            id="jkbAudioTotal"
            type="text"
            placeholder="Bijv. 8:30 of 510"
            style="width:100%;padding:0.4rem;margin-top:0.2rem;"
          />
        </div>
      </div>
      <div style="margin-top:0.5rem;">
        <label for="jkbAudioSpeed" style="display:block;font-weight:600;font-size:0.9rem;">
          Afspeelsnelheid
        </label>
        <select id="jkbAudioSpeed" style="width:100%;padding:0.4rem;margin-top:0.2rem;">
          <option value="0.75">0.75x</option>
          <option value="1" selected>1x (normaal)</option>
          <option value="1.15">1.15x</option>
          <option value="1.25">1.25x</option>
          <option value="1.5">1.5x</option>
          <option value="1.75">1.75x</option>
          <option value="2">2x</option>
        </select>
      </div>
      <p
        id="jkbAudioRemaining"
        style="margin:0.45rem 0 0;font-size:0.875rem;font-weight:600;color:${LILAC_PURPLE};"
      ></p>
    </div>
  `;

  saveButton.parentElement.insertBefore(wrapper, saveButton);

  const pageRow =
    pageInput &&
    pageInput.parentElement &&
    pageInput.parentElement !== container &&
    pageInput.parentElement.querySelectorAll("input, select, textarea").length === 1
      ? pageInput.parentElement
      : pageInput;

  if (pageRow && pageRow.parentElement) {
    pageRow.parentElement.insertBefore(formatSection, pageRow);
  } else {
    wrapper.prepend(formatSection);
  }

  const formatSelect = formatSection.querySelector("#jkbBookFormat");
  const audioFields = formatSection.querySelector("#jkbAudioFields");
  const audioListened = formatSection.querySelector("#jkbAudioListened");
  const audioTotal = formatSection.querySelector("#jkbAudioTotal");
  const audioSpeed = formatSection.querySelector("#jkbAudioSpeed");
  const audioRemaining = formatSection.querySelector("#jkbAudioRemaining");
  const bookPicker = wrapper.querySelector("#jkbBookPicker");
  const latestBanner = wrapper.querySelector("#jkbLatestAnchorBanner");
  const anchorBox = wrapper.querySelector("#jkbAnchorBox");
  const sourceInput = wrapper.querySelector("#jkbSourceNote");
  const moodSelect = wrapper.querySelector("#jkbSavedMood");
  const anchorList = wrapper.querySelector("#jkbAnchorList");
  const anchorPage = wrapper.querySelector("#jkbAnchorPage");
  const anchorType = wrapper.querySelector("#jkbAnchorType");
  const anchorText = wrapper.querySelector("#jkbAnchorText");
  const anchorAdd = wrapper.querySelector("#jkbAnchorAdd");
  const anchorCancel = wrapper.querySelector("#jkbAnchorCancel");

  let editingAnchorId = null;

  let lastTypedTitle = titleInput?.value?.trim() || "";
  let lastTypedAuthor = authorInput?.value?.trim() || "";

  titleInput?.addEventListener("input", () => {
    if (titleInput.value.trim()) lastTypedTitle = titleInput.value.trim();
  });
  authorInput?.addEventListener("input", () => {
    if (authorInput.value.trim()) lastTypedAuthor = authorInput.value.trim();
  });

  function activeKey() {
    if (bookPicker.value) return bookPicker.value;
    const t = titleInput?.value?.trim() || lastTypedTitle;
    const a = authorInput?.value?.trim() || lastTypedAuthor;
    return makeBookKey(t, a);
  }

  function isAudioSelected() {
    return formatSelect.value === "luisterboek";
  }

  function toggleNativePageFields(hide) {
    [pageInput, totalPagesInput].forEach((field) => {
      if (!field) return;
      const label = field.id
        ? container.querySelector('label[for="' + field.id + '"]')
        : field.closest("label");
      const row = field.parentElement;
      const onlyThisFieldInRow =
        row &&
        row !== container &&
        row.querySelectorAll("input, select, textarea").length === 1;

      if (onlyThisFieldInRow) {
        row.style.display = hide ? "none" : "";
      } else {
        field.style.display = hide ? "none" : "";
        if (label) label.style.display = hide ? "none" : "";
      }
    });
  }

  function updateAudioRemainingPreview() {
    const audio = isAudioSelected();
    audioFields.style.display = audio ? "block" : "none";
    toggleNativePageFields(audio);
    anchorPage.placeholder = audio ? "u:mm" : "Pagina";
    if (!audio) return;

    const listened = parseDurationToMinutes(audioListened.value);
    const total = parseDurationToMinutes(audioTotal.value);
    const speed = normalizePlaybackSpeed(audioSpeed.value);
    if (total != null && total > 0) {
      const done = listened ?? 0;
      const left = Math.round(Math.max(0, total - done) / speed);
      audioRemaining.textContent =
        "Resterende tijd: " + formatReadableDuration(left) + formatSpeedTag(speed);
    } else if (listened != null) {
      audioRemaining.textContent =
        "Geluisterd: " +
        formatReadableDuration(listened) +
        " (vul totale duur in voor resterende tijd)";
    } else {
      audioRemaining.textContent = "Vul tijd in als u:mm (bijv. 2:15) of losse minuten.";
    }
  }

  function currentProgressValue() {
    if (isAudioSelected()) {
      return parseDurationToMinutes(audioListened.value) ?? 0;
    }
    return Math.max(0, Number(pageInput?.value) || 0);
  }

  function populateBookPicker() {
    const known = getKnownBooks();
    const currentSelection = bookPicker.value;
    bookPicker.innerHTML = `<option value="">— Gebruik ingevulde titel hierboven —</option>`;

    known.forEach((book) => {
      const opt = document.createElement("option");
      opt.value = book.key;
      opt.textContent = book.author ? `${book.title} — ${book.author}` : book.title;
      bookPicker.appendChild(opt);
    });

    if (currentSelection && known.some((b) => b.key === currentSelection)) {
      bookPicker.value = currentSelection;
    }
  }

  function resetEditor() {
    editingAnchorId = null;
    anchorPage.value = isAudioSelected()
      ? formatClockTime(currentProgressValue())
      : String(currentProgressValue());
    anchorType.value = "anker";
    anchorText.value = "";
    anchorAdd.textContent = "Vastpinnen";
    anchorCancel.style.display = "none";
  }

  function renderAnchors() {
    const store = loadStore();
    const key = activeKey();
    const currentPos = currentProgressValue();
    const storedEntry = normalizeEntry(store[key]);
    const viewEntry = {
      ...storedEntry,
      format: isAudioSelected() ? "luisterboek" : "boek",
    };

    const visible = viewEntry.anchors
      .filter((item) => item.page <= currentPos)
      .sort((a, b) => a.page - b.page);

    const latest = visible.length > 0 ? visible[visible.length - 1] : null;
    if (latest) {
      const latestLabel = latest.type === "personage" ? "Personage" : "Ankerzin";
      latestBanner.textContent = `Laatste ankerzin (${formatAnchorPosition(
        viewEntry,
        latest.page
      )} · ${latestLabel}): ${latest.text}`;
      latestBanner.style.display = "block";
    } else {
      latestBanner.style.display = "none";
    }

    anchorList.innerHTML = "";
    visible.forEach((item) => {
      const li = document.createElement("li");
      li.style.marginBottom = "0.35rem";
      const label = item.type === "personage" ? "Personage" : "Anker";
      const span = document.createElement("span");
      span.textContent =
        formatAnchorPosition(viewEntry, item.page) + " · " + label + ": " + item.text + " ";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.textContent = "Bewerken";
      editBtn.style.marginLeft = "0.35rem";
      editBtn.addEventListener("click", () => {
        editingAnchorId = item.id;
        anchorPage.value = isAudioSelected()
          ? formatClockTime(item.page)
          : String(item.page);
        anchorType.value = item.type;
        anchorText.value = item.text;
        anchorAdd.textContent = "Bijwerken";
        anchorCancel.style.display = "inline-block";
        anchorText.focus();
      });

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.textContent = "Verwijderen";
      deleteBtn.style.marginLeft = "0.25rem";
      deleteBtn.addEventListener("click", () => {
        const freshStore = loadStore();
        const current = normalizeEntry(freshStore[key]);
        current.anchors = current.anchors.filter((a) => a.id !== item.id);
        freshStore[key] = current;
        saveStore(freshStore);
        if (editingAnchorId === item.id) resetEditor();
        renderAnchors();
        renderCardLatestAnchors();
      });

      li.appendChild(span);
      li.appendChild(editBtn);
      li.appendChild(deleteBtn);
      anchorList.appendChild(li);
    });
  }

   function hydrateBook() {
    const store = loadStore();
    const key = activeKey();
    const entry = normalizeEntry(store[key]);
    formatSelect.value = entry.format;
    audioListened.value =
      entry.listenedMinutes != null ? formatClockTime(entry.listenedMinutes) : "";
    audioTotal.value =
      entry.totalMinutes != null ? formatClockTime(entry.totalMinutes) : "";
    audioSpeed.value = String(entry.playbackSpeed);
    sourceInput.value = entry.sourceNote;
    moodSelect.value = entry.savedMood;
    updateAudioRemainingPreview();
    if (!editingAnchorId) {
      anchorPage.value =
        entry.format === "luisterboek"
          ? formatClockTime(entry.listenedMinutes ?? 0)
          : String(Math.max(0, Number(pageInput?.value) || 0));
    }
    renderAnchors();
  }

  formatSelect.addEventListener("change", () => {
    updateAudioRemainingPreview();
    if (!editingAnchorId) resetEditor();
    renderAnchors();
  });

  [audioListened, audioTotal, audioSpeed].forEach((el) => {
    ["input", "change"].forEach((eventName) => {
      el.addEventListener(eventName, () => {
        updateAudioRemainingPreview();
        if (!editingAnchorId && isAudioSelected()) {
          anchorPage.value = formatClockTime(currentProgressValue());
        }
        renderAnchors();
      });
    });
  });

  bookPicker.addEventListener("change", hydrateBook);

  anchorBox.addEventListener("toggle", () => {
    if (anchorBox.open) {
      populateBookPicker();
      hydrateBook();
    }
  });

  anchorAdd.addEventListener("click", () => {
    const text = anchorText.value.trim();
    const key = activeKey();
    if (!text || key === "::") return;

    const audio = isAudioSelected();
    const targetPos = audio
      ? parseDurationToMinutes(anchorPage.value) ?? currentProgressValue()
      : Math.max(0, Number(anchorPage.value) || 0);
    const targetType = anchorType.value === "personage" ? "personage" : "anker";
    const store = loadStore();
    const current = normalizeEntry(store[key]);

    current.format = audio ? "luisterboek" : "boek";
    if (titleInput?.value?.trim()) {
      current.displayTitle = titleInput.value.trim();
    }
    if (authorInput?.value?.trim()) {
      current.displayAuthor = authorInput.value.trim();
    }
    if (audio) {
      current.listenedMinutes = targetPos;
      current.totalMinutes = parseDurationToMinutes(audioTotal.value);
      current.playbackSpeed = normalizePlaybackSpeed(audioSpeed.value);
    } else {
      current.lastTrackedPage = targetPos;
    }

    current.pageUpdatedAt = Date.now();

    if (editingAnchorId) {
      current.anchors = current.anchors.map((a) =>
        a.id === editingAnchorId
          ? { ...a, page: targetPos, type: targetType, text }
          : a
      );
    } else {
      current.anchors.push({
        id: makeAnchorId(),
        page: targetPos,
        type: targetType,
        text,
      });
    }

    current.anchors.sort((a, b) => a.page - b.page);
    store[key] = current;
    saveStore(store);
    populateBookPicker();
    resetEditor();
    renderAnchors();
    renderCardLatestAnchors();
    updateHeaderStatusLine(Number(totalPagesInput?.value) || null);
  });

  anchorCancel.addEventListener("click", resetEditor);

  saveButton.addEventListener(
    "click",
    () => {
      const key = activeKey();
      if (key === "::") return;
      const store = loadStore();
      const current = normalizeEntry(store[key]);
      const audio = isAudioSelected();

      current.format = audio ? "luisterboek" : "boek";
      current.sourceNote = sourceInput.value.trim();
      current.savedMood = moodSelect.value;
      const cleanTitle = titleInput?.value?.trim() || lastTypedTitle;
      const cleanAuthor = authorInput?.value?.trim() || lastTypedAuthor;
      if (cleanTitle) current.displayTitle = cleanTitle;
      if (cleanAuthor) current.displayAuthor = cleanAuthor;
      if (audio) {
        current.listenedMinutes = parseDurationToMinutes(audioListened.value) ?? 0;
        current.totalMinutes = parseDurationToMinutes(audioTotal.value);
        current.playbackSpeed = normalizePlaybackSpeed(audioSpeed.value);
      } else {
        current.lastTrackedPage = Math.max(0, Number(pageInput?.value) || 0);
      }
      current.pageUpdatedAt = Date.now();
      store[key] = current;
      saveStore(store);
      setTimeout(() => {
        renderCardLatestAnchors();
        renderFormatFilterBar();
        updateHeaderStatusLine(Number(totalPagesInput?.value) || null);
      }, 150);
    },
    true
  );

  [titleInput, authorInput].forEach((el) => {
    el?.addEventListener("input", hydrateBook);
    el?.addEventListener("change", hydrateBook);
  });
  [pageInput].forEach((el) => {
    el?.addEventListener("input", () => {
      if (!isAudioSelected()) hydrateBook();
    });
    el?.addEventListener("change", () => {
      if (!isAudioSelected()) hydrateBook();
    });
  });

  populateBookPicker();
  hydrateBook();
  resetEditor();
}

function findFilterTabsContainer() {
  const allBooksTab = [...document.querySelectorAll("button, a, [role='tab']")].find(
    (el) => /^alle boeken\b/i.test(el.textContent.trim())
  );
  if (!allBooksTab) return null;

  let node = allBooksTab.parentElement;
  while (node && node !== document.body) {
    const text = node.textContent || "";
    if (
      /alle boeken/i.test(text) &&
      (/aan het lezen/i.test(text) || /nog te lezen/i.test(text) || /gelezen/i.test(text))
    ) {
      return node;
    }
    node = node.parentElement;
  }
  return allBooksTab.parentElement;
}

function syncOwnBookCardDimensions(card) {
  if (!card || !card.isConnected) return;

  const filterRow = findFilterTabsContainer();
  const refWidth =
    filterRow && filterRow.parentElement
      ? filterRow.parentElement.getBoundingClientRect().width
      : 0;

  card.style.width = refWidth > 0 ? "100%" : "calc(100% - 1.5rem)";
  card.style.maxWidth = "720px";
  card.style.marginLeft = "auto";
  card.style.marginRight = "auto";
  card.style.marginTop = "0.75rem";
  card.style.marginBottom = "1rem";
}

function placeOwnBookCard(card) {
  const filterRow = findFilterTabsContainer();
  if (filterRow && filterRow.parentElement) {
    if (card.nextElementSibling !== filterRow) {
      filterRow.parentElement.insertBefore(card, filterRow);
    }
    syncOwnBookCardDimensions(card);
    return;
  }
  if (!card.isConnected) {
    document.body.prepend(card);
  }
  syncOwnBookCardDimensions(card);
}

async function loadOwnBookRecommendation() {
  ensureExtensionStyles();
  const existing = document.getElementById("jkbOwnBookCard");
  if (existing) {
    placeOwnBookCard(existing);
    return;
  }
  try {
    const res = await fetch("./aanbeveling-eigenboek.json", { cache: "no-cache" });
    if (!res.ok) return;
    const data = await res.json();
    if (data?.type !== "aanbeveling-eigenboek" || !data.titel) return;

    const card = document.createElement("aside");
    card.id = "jkbOwnBookCard";
    card.setAttribute(
      "aria-label",
      data.label || "Geschreven door de maker van deze app"
    );
    card.style.padding = "1.25rem 1.4rem";
    card.style.border = "1px solid rgba(92, 84, 164, 0.28)";
    card.style.borderRadius = "12px";
    card.style.background = "rgba(92, 84, 164, 0.05)";
    card.style.lineHeight = "1.6";

    const badge = document.createElement("p");
    badge.textContent = data.label || "Geschreven door de maker van deze app";
    badge.style.margin = "0 0 0.25rem";
    badge.style.fontSize = "0.8rem";
    badge.style.fontWeight = "600";
    badge.style.color = LILAC_PURPLE;

    const heading = document.createElement("strong");
    heading.textContent = data.ondertitel
      ? data.titel + " — " + data.ondertitel
      : data.titel;

    card.appendChild(badge);
    card.appendChild(heading);

    if (data.omschrijving) {
      const desc = document.createElement("p");
      desc.textContent = data.omschrijving;
      desc.style.margin = "0.35rem 0 0";
      desc.style.fontSize = "0.9rem";
      card.appendChild(desc);
    }

    if (data.url && /^https?:\/\//i.test(data.url)) {
      const link = document.createElement("a");
      link.href = data.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = data.linkTekst || "Bekijk het boek";
      link.style.display = "inline-block";
      link.style.marginTop = "0.5rem";
      link.style.color = LILAC_PURPLE;
      link.style.fontWeight = "600";
      card.appendChild(link);
    }

    placeOwnBookCard(card);
  } catch {
    // Stil overslaan als aanbeveling-eigenboek.json ontbreekt of niet leesbaar is
  }
}

let activeFormatFilter = ["alles", "boek", "luisterboek"].includes(localStorage.getItem("jkb_format_filter_v1")) ? localStorage.getItem("jkb_format_filter_v1") : "alles";

function applyFormatFilterToCards() {
  const store = loadStore();
  const counts = { alles: 0, boek: 0, luisterboek: 0 };
  const seenCards = new Set();

  document.querySelectorAll(".jkb-summary-jump-btn").forEach((btn) => {
    const info = extractBookFromCard(btn);
    if (!info || !info.card || seenCards.has(info.card)) return;
    seenCards.add(info.card);

    const entry = findEntryForBook(store, info.title, info.author);
    const fmt = entry.format === "luisterboek" ? "luisterboek" : "boek";
    counts.alles += 1;
    counts[fmt] += 1;

    const visible = activeFormatFilter === "alles" || activeFormatFilter === fmt;
    if (visible) {
      if (info.card.dataset.jkbHiddenByFormat === "1") {
        info.card.style.display = info.card.dataset.jkbPrevDisplay || "";
        delete info.card.dataset.jkbHiddenByFormat;
        delete info.card.dataset.jkbPrevDisplay;
      }
    } else if (info.card.dataset.jkbHiddenByFormat !== "1") {
      info.card.dataset.jkbPrevDisplay = info.card.style.display || "";
      info.card.dataset.jkbHiddenByFormat = "1";
      info.card.style.display = "none";
    }
  });

  return counts;
}

function findLibrarySearchAnchor() {
  const input = [...document.querySelectorAll('input[type="search"], input[type="text"], input:not([type])')].find(
    (el) => {
      if (
        el.closest(".jkb-extra-fields, .jkb-format-section, .jkb-inline-anchor-editor")
      ) {
        return false;
      }
      const hint = (
        (el.placeholder || "") +
        " " +
        (el.getAttribute("aria-label") || "")
      ).toLowerCase();
      return hint.includes("zoek") && !hint.includes("open library") && !hint.includes("isbn");
    }
  );
  if (!input) return null;

  const row = input.parentElement;
  return row && row !== document.body && row.querySelectorAll("input").length === 1
    ? row
    : input;
}

function renderFormatFilterBar() {
  const anchor = findLibrarySearchAnchor() || findFilterTabsContainer();
  const counts = applyFormatFilterToCards();
  if (!anchor || !anchor.parentElement) return;

  let bar = document.getElementById("jkbFormatFilterBar");
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "jkbFormatFilterBar";
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", "Filter op type uitgave");
    anchor.insertAdjacentElement("afterend", bar);
  } else if (bar.previousElementSibling !== anchor) {
    anchor.insertAdjacentElement("afterend", bar);
  }

  const options = [
    { key: "alles", label: "Alles (" + counts.alles + ")" },
    { key: "boek", label: "Boeken (" + counts.boek + ")" },
    { key: "luisterboek", label: "Luisterboeken (" + counts.luisterboek + ")" },
  ];

  const signature = activeFormatFilter + "|" + options.map((o) => o.label).join("|");
  if (bar.dataset.signature === signature) return;
  bar.dataset.signature = signature;
  bar.innerHTML = "";

  options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "jkb-format-filter-btn";
    btn.textContent = opt.label;
    btn.setAttribute("aria-pressed", activeFormatFilter === opt.key ? "true" : "false");
    btn.addEventListener("click", () => {
      activeFormatFilter = opt.key;
      localStorage.setItem("jkb_format_filter_v1", activeFormatFilter);
      renderFormatFilterBar();
    });
    bar.appendChild(btn);
  });
}

let isApplyingEnhancements = false;
let scheduledRefresh = null;

function refreshEnhancements() {
  if (isApplyingEnhancements) return;
  isApplyingEnhancements = true;
  try {
    ensureExtensionStyles();
    bindTopBarWhereWasIButton();
    bindTopBarExportAndImport();
    injectReviewShortcutButtons();
    bindCardDeleteButtons();
    syncActiveCardPageTimestamps();
    renderCardLatestAnchors();
    renderFormatFilterBar();
    updateHeaderStatusLine();
    injectBookFormFields();
    const ownBookCard = document.getElementById("jkbOwnBookCard");
    if (ownBookCard) placeOwnBookCard(ownBookCard);
  } finally {
    isApplyingEnhancements = false;
  }
}

function scheduleRefresh() {
  if (isApplyingEnhancements || scheduledRefresh != null) return;
  scheduledRefresh = requestAnimationFrame(() => {
    scheduledRefresh = null;
    refreshEnhancements();
  });
}

function startObserver() {
  refreshEnhancements();
  loadOwnBookRecommendation();
  window.addEventListener("resize", () => {
    const ownBookCard = document.getElementById("jkbOwnBookCard");
    if (ownBookCard) syncOwnBookCardDimensions(ownBookCard);
  });
  const observer = new MutationObserver(scheduleRefresh);
  observer.observe(document.body, { childList: true, subtree: true });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startObserver);
} else {
  startObserver();
}


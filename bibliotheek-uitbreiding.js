const STORAGE_KEY = "jkb_extra_v1";
const LILAC_PURPLE = "#8b5cf6";
const LILAC_BORDER = "rgba(139, 92, 246, 0.45)";
const LILAC_BG = "rgba(196, 181, 253, 0.16)";
const LILAC_GLOW = "rgba(167, 139, 250, 0.28)";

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
    .jkb-card-latest-anchor {
      margin: 0.35rem 0 0;
      font-size: 0.85rem;
      opacity: 0.92;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 0.3rem;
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
  `;
  document.head.appendChild(style);
}

function createPencilIconElement() {
  const svgNS = "http://www.w3.org/2000/svg";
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

function getLatestAnchor(entry, maxPage = null) {
  const valid = entry.anchors
    .filter((item) => maxPage == null || item.page <= maxPage)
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

    merged[key] = {
      sourceNote: clean.sourceNote || current.sourceNote,
      savedMood: clean.savedMood || current.savedMood,
      displayTitle: clean.displayTitle || current.displayTitle,
      displayAuthor: clean.displayAuthor || current.displayAuthor,
      lastTrackedPage:
        clean.pageUpdatedAt >= current.pageUpdatedAt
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

function setInputValue(input, value) {
  if (!input || value == null) return;
  const proto = Object.getPrototypeOf(input);
  const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
  if (setter) {
    setter.call(input, String(value));
  } else {
    input.value = String(value);
  }
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

function findFieldByLabel(container, labelPart) {
  const needle = labelPart.toLowerCase();
  const labels = [...container.querySelectorAll("label")];
  const match = labels.find((el) => el.textContent.toLowerCase().includes(needle));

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
  let author = authorEl ? authorEl.textContent.trim() : "";

  const rawText = card.innerText || card.textContent || "";
  if (!author && title) {
    const lines = rawText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const titleIdx = lines.findIndex((l) => l === title);
    if (titleIdx >= 0 && lines[titleIdx + 1]) {
      const candidate = lines[titleIdx + 1].replace(/^door\s+/i, "").trim();
      if (!/^(review|waar was ik|ankerzin|bewerk|p\.|pagina|\d+|☆|★)/i.test(candidate)) {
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
    return /^.+\s+[—–-]\s+pagina\s+\d+(?:\s+van\s+\d+)?$/i.test(text);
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
    page: Number(match[2]) || 0,
    totalPages: match[3] ? Number(match[3]) : null,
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
        page: resolveBestBookPage(book, entry),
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
        page: resolveBestBookPage({ currentPage: null }, entry),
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

  const suffix = total ? ` van ${total}` : "";
  const nextText = `${item.title} — pagina ${item.page}${suffix}`;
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
    const titlePart = item.author ? `${item.title} (${item.author})` : item.title;
    msg.textContent = `${titlePart} — pagina ${item.page}`;
  } else {
    msg.textContent = "Je hebt nog geen opgeslagen pagina bij je huidige boeken.";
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
  const editItem = editAnchorId
    ? entry.anchors.find((a) => a.id === editAnchorId) || null
    : null;

  const editor = document.createElement("div");
  editor.className = "jkb-inline-anchor-editor";
  editor.dataset.editId = editItem ? editItem.id : "";

  const pageField = document.createElement("input");
  pageField.type = "number";
  pageField.min = "0";
  pageField.ariaLabel = "Paginanummer";
  pageField.style.width = "72px";
  pageField.style.padding = "0.3rem";
  pageField.value = String(
    editItem ? editItem.page : resolveBestBookPage(info, entry)
  );

  const typeField = document.createElement("select");
  typeField.ariaLabel = "Type notitie";
  typeField.innerHTML = `
    <option value="anker">Ankerzin</option>
    <option value="personage">Personage</option>
  `;
  typeField.value = editItem ? editItem.type : "anker";

  const textField = document.createElement("input");
  textField.type = "text";
  textField.placeholder = "Korte herinnering voor deze pagina";
  textField.style.flex = "1";
  textField.style.minWidth = "160px";
  textField.style.padding = "0.3rem";
  textField.value = editItem ? editItem.text : "";

  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.textContent = editItem ? "Bijwerken" : "Vastpinnen";

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.textContent = "Sluiten";

  function commitInlineSave() {
    const cleanText = textField.value.trim();
    if (!cleanText) return;
    const pageNum = Math.max(0, Number(pageField.value) || 0);
    const noteType = typeField.value === "personage" ? "personage" : "anker";

    const freshStore = loadStore();
    const current = normalizeEntry(freshStore[key]);
    current.displayTitle = info.title;
    if (info.author) current.displayAuthor = info.author;
    current.lastTrackedPage = pageNum;
    current.pageUpdatedAt = Date.now();

    if (editItem) {
      current.anchors = current.anchors.map((a) =>
        a.id === editItem.id
          ? { ...a, page: pageNum, type: noteType, text: cleanText }
          : a
      );
    } else {
      current.anchors.push({
        id: makeAnchorId(),
        page: pageNum,
        type: noteType,
        text: cleanText,
      });
    }

    current.anchors.sort((a, b) => a.page - b.page);
    freshStore[key] = current;
    saveStore(freshStore);
    editor.remove();
    renderCardLatestAnchors();
    updateHeaderStatusLine();
  }

  saveBtn.addEventListener("click", commitInlineSave);
  closeBtn.addEventListener("click", () => editor.remove());

  [pageField, textField].forEach((inp) => {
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

  editor.appendChild(pageField);
  editor.appendChild(typeField);
  editor.appendChild(textField);
  editor.appendChild(saveBtn);

  if (editItem) {
    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.textContent = "Verwijderen";
    delBtn.addEventListener("click", () => {
      const freshStore = loadStore();
      const current = normalizeEntry(freshStore[key]);
      current.anchors = current.anchors.filter((a) => a.id !== editItem.id);
      freshStore[key] = current;
      saveStore(freshStore);
      editor.remove();
      renderCardLatestAnchors();
    });
    editor.appendChild(delBtn);
  }

  editor.appendChild(closeBtn);

  const anchorLine = info.card.querySelector(".jkb-card-latest-anchor");
  const mountAfter = anchorLine || triggerBtn.parentElement || info.card;
  mountAfter.insertAdjacentElement("afterend", editor);
  textField.focus();
}

function renderCardLatestAnchors() {
  ensureExtensionStyles();
  const store = loadStore();

  document.querySelectorAll(".jkb-summary-jump-btn").forEach((btn) => {
    const info = extractBookFromCard(btn);
    if (!info || !info.card) return;

    const existingLine = info.card.querySelector(".jkb-card-latest-anchor");
    const entry = findEntryForBook(store, info.title, info.author);
    const latest = getLatestAnchor(entry, info.currentPage);

    if (!latest) {
      if (existingLine) existingLine.remove();
      return;
    }

    const label = latest.type === "personage" ? "Personage" : "Ankerzin";
    const text = `p. ${latest.page} · ${label}: ${latest.text}`;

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
    line.title = `${text} (klik om te bewerken)`;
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
      const actionRow = btn.parentElement || info.card;
      actionRow.insertAdjacentElement("afterend", line);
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

    const shortcut = document.createElement("button");
    shortcut.type = "button";
    shortcut.className = `${btn.className} jkb-summary-jump-btn`.trim();
    shortcut.textContent = "Waar was ik?";
    shortcut.title = "Toon melding met pagina en laat deze tegel oplichten";
    shortcut.style.marginLeft = "0.35rem";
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
            page: resolveBestBookPage(info, entry),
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
    anchorBtn.className = `${btn.className} jkb-anchor-open-btn`.trim();
    anchorBtn.textContent = "Ankerzin";
    anchorBtn.title = "Schrijf een korte ankerzin bij dit boek";
    anchorBtn.style.marginLeft = "0.35rem";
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
      <div style="display:flex;gap:0.4rem;flex-wrap:wrap;margin-top:0.4rem;align-items:center;">
        <input
          id="jkbAnchorPage"
          type="number"
          min="0"
          aria-label="Paginanummer"
          style="width:76px;padding:0.35rem;"
        />
        <select id="jkbAnchorType" aria-label="Type notitie">
          <option value="anker">Ankerzin</option>
          <option value="personage">Personage</option>
        </select>
        <input
          id="jkbAnchorText"
          type="text"
          placeholder="Korte herinnering voor deze pagina"
          style="flex:1;min-width:160px;padding:0.35rem;"
        />
        <button id="jkbAnchorAdd" type="button">Vastpinnen</button>
        <button id="jkbAnchorCancel" type="button" style="display:none;">Annuleren</button>
      </div>
    </details>
    <div style="margin: 0.75rem 0; display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center;">
      <button id="jkbExportExtra" type="button">Notities exporteren (JSON)</button>
      <button id="jkbImportExtra" type="button">Notities importeren (JSON)</button>
      <input id="jkbImportFile" type="file" accept=".json,application/json" style="display:none;" />
      <span id="jkbTransferStatus" role="status" style="font-size:0.875rem;"></span>
    </div>
  `;

  saveButton.parentElement.insertBefore(wrapper, saveButton);

  const titleInput = findFieldByLabel(container, "titel");
  const authorInput = findFieldByLabel(container, "auteur");
  const pageInput = findFieldByLabel(container, "huidige pagina");
  const totalPagesInput =
    findFieldByLabel(container, "totaal aantal pagina") ||
    findFieldByLabel(container, "aantal pagina");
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
  const exportBtn = wrapper.querySelector("#jkbExportExtra");
  const importBtn = wrapper.querySelector("#jkbImportExtra");
  const importFile = wrapper.querySelector("#jkbImportFile");
  const transferStatus = wrapper.querySelector("#jkbTransferStatus");

  let editingAnchorId = null;

  function activeKey() {
    if (bookPicker.value) return bookPicker.value;
    return makeBookKey(titleInput?.value, authorInput?.value);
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
    anchorPage.value = String(Math.max(0, Number(pageInput?.value) || 0));
    anchorType.value = "anker";
    anchorText.value = "";
    anchorAdd.textContent = "Vastpinnen";
    anchorCancel.style.display = "none";
  }

  function renderAnchors() {
    const store = loadStore();
    const key = activeKey();
    const currentPage = Math.max(0, Number(pageInput?.value) || 0);
    const entry = normalizeEntry(store[key]);

    const visible = entry.anchors
      .filter((item) => item.page <= currentPage)
      .sort((a, b) => a.page - b.page);

    const latest = visible.length > 0 ? visible[visible.length - 1] : null;
    if (latest) {
      const latestLabel = latest.type === "personage" ? "Personage" : "Ankerzin";
      latestBanner.textContent = `Laatste ankerzin (p. ${latest.page} · ${latestLabel}): ${latest.text}`;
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
      span.textContent = `p. ${item.page} · ${label}: ${item.text} `;

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.textContent = "Bewerken";
      editBtn.style.marginLeft = "0.35rem";
      editBtn.addEventListener("click", () => {
        editingAnchorId = item.id;
        anchorPage.value = String(item.page);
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
    sourceInput.value = entry.sourceNote;
    moodSelect.value = entry.savedMood;
    if (!editingAnchorId) {
      anchorPage.value = String(Math.max(0, Number(pageInput?.value) || 0));
    }
    renderAnchors();
  }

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

    const targetPage = Math.max(0, Number(anchorPage.value) || 0);
    const targetType = anchorType.value === "personage" ? "personage" : "anker";
    const store = loadStore();
    const current = normalizeEntry(store[key]);

    if (titleInput?.value?.trim()) {
      current.displayTitle = titleInput.value.trim();
    }
    if (authorInput?.value?.trim()) {
      current.displayAuthor = authorInput.value.trim();
    }
    current.lastTrackedPage = targetPage;
    current.pageUpdatedAt = Date.now();

    if (editingAnchorId) {
      current.anchors = current.anchors.map((a) =>
        a.id === editingAnchorId
          ? { ...a, page: targetPage, type: targetType, text }
          : a
      );
    } else {
      current.anchors.push({
        id: makeAnchorId(),
        page: targetPage,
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

  saveButton.addEventListener("click", () => {
    const key = activeKey();
    if (key === "::") return;
    const store = loadStore();
    const current = normalizeEntry(store[key]);
    current.sourceNote = sourceInput.value.trim();
    current.savedMood = moodSelect.value;
    if (titleInput?.value?.trim()) {
      current.displayTitle = titleInput.value.trim();
    }
    if (authorInput?.value?.trim()) {
      current.displayAuthor = authorInput.value.trim();
    }
    current.lastTrackedPage = Math.max(0, Number(pageInput?.value) || 0);
    current.pageUpdatedAt = Date.now();
    store[key] = current;
    saveStore(store);
    renderCardLatestAnchors();
    updateHeaderStatusLine(Number(totalPagesInput?.value) || null);
  });

  exportBtn.addEventListener("click", () => {
    exportExtraNotes();
    transferStatus.textContent = "Exportbestand gedownload.";
  });

  importBtn.addEventListener("click", () => {
    importFile.click();
  });

  importFile.addEventListener("change", async () => {
    const file = importFile.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const merged = mergeImportedStore(loadStore(), parsed);
      saveStore(merged);
      populateBookPicker();
      hydrateBook();
      renderCardLatestAnchors();
      updateHeaderStatusLine();
      transferStatus.textContent = "Notities samengevoegd en geladen.";
    } catch {
      transferStatus.textContent = "Kon dit JSON-bestand niet lezen.";
    } finally {
      importFile.value = "";
    }
  });

  [titleInput, authorInput, pageInput].forEach((el) => {
    el?.addEventListener("input", hydrateBook);
    el?.addEventListener("change", hydrateBook);
  });

  populateBookPicker();
  resetEditor();
  hydrateBook();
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

  const firstJumpBtn = document.querySelector(".jkb-summary-jump-btn");
  const sampleBookCard = firstJumpBtn ? findCardContainer(firstJumpBtn) : null;
  const filterRow = findFilterTabsContainer();
  const referenceEl = sampleBookCard || filterRow;

  if (!referenceEl) {
    card.style.width = "100%";
    card.style.maxWidth = "none";
    card.style.margin = "0.75rem 0 1rem";
    return;
  }

  const refRect = referenceEl.getBoundingClientRect();
  const parentRect = card.parentElement ? card.parentElement.getBoundingClientRect() : null;

  if (refRect.width > 0) {
    card.style.width = `${Math.round(refRect.width)}px`;
    card.style.maxWidth = "100%";
  } else {
    card.style.width = "100%";
    card.style.maxWidth = "none";
  }

  if (parentRect && refRect.width > 0) {
    const leftOffset = Math.max(0, Math.round(refRect.left - parentRect.left));
    card.style.marginLeft = `${leftOffset}px`;
    card.style.marginRight = "0";
  } else {
    card.style.marginLeft = "0";
    card.style.marginRight = "0";
  }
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
    card.style.padding = "0.85rem 1rem";
    card.style.border = `1px solid ${LILAC_BORDER}`;
    card.style.borderRadius = "8px";
    card.style.background = LILAC_BG;

    const badge = document.createElement("p");
    badge.textContent = data.label || "Geschreven door de maker van deze app";
    badge.style.margin = "0 0 0.25rem";
    badge.style.fontSize = "0.8rem";
    badge.style.fontWeight = "600";
    badge.style.color = LILAC_PURPLE;

    const heading = document.createElement("strong");
    heading.textContent = data.ondertitel
      ? `${data.titel} — ${data.ondertitel}`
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

let isApplyingEnhancements = false;
let scheduledRefresh = null;

function refreshEnhancements() {
  if (isApplyingEnhancements) return;
  isApplyingEnhancements = true;
  try {
    ensureExtensionStyles();
    bindTopBarWhereWasIButton();
    injectReviewShortcutButtons();
    bindCardDeleteButtons();
    syncActiveCardPageTimestamps();
    renderCardLatestAnchors();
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

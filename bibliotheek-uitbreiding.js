const STORAGE_KEY = "jkb_extra_v1";
const LILAC_PURPLE = "#8b5cf6";
const LILAC_GLOW = "rgba(167, 139, 250, 0.28)";
const LILAC_BG = "rgba(196, 181, 253, 0.16)";
const LILAC_BORDER = "rgba(139, 92, 246, 0.45)";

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
    pageUpdatedAt: Math.max(0, Number(raw?.pageUpdatedAt) || 0),
    anchors,
  };
}

function getLatestAnchor(entry, maxPage = null) {
  const valid = entry.anchors
    .filter((item) => maxPage == null || item.page <= maxPage)
    .sort((a, b) => a.page - b.page);
  return valid.length > 0 ? valid[valid.length - 1] : null;
}

function findEntryKeyForBook(store, title, author) {
  const exactKey = makeBookKey(title, author);
  if (store[exactKey]) return exactKey;

  const cleanTitle = (title || "").trim().toLowerCase();
  if (!cleanTitle) return null;

  return (
    Object.keys(store).find((key) => {
      if (!key.includes("::")) return false;
      const [storedTitle] = key.split("::");
      return storedTitle === cleanTitle;
    }) || null
  );
}

function findEntryForBook(store, title, author) {
  const key = findEntryKeyForBook(store, title, author);
  return key ? normalizeEntry(store[key]) : normalizeEntry(null);
}

function resolveBestBookPage(cardPage, entry) {
  const latest = getLatestAnchor(entry);
  const storedPage =
    entry?.lastTrackedPage != null && Number.isFinite(Number(entry.lastTrackedPage))
      ? Number(entry.lastTrackedPage)
      : null;

  if (cardPage != null && cardPage > 0) return cardPage;
  if (storedPage != null && storedPage > 0) return storedPage;
  if (latest && latest.page > 0) return latest.page;
  if (cardPage != null && cardPage >= 0) return cardPage;
  if (storedPage != null && storedPage >= 0) return storedPage;
  if (latest && latest.page >= 0) return latest.page;
  return 0;
}

function ensureHighlightStyles() {
  if (document.getElementById("jkb-card-highlight-style")) return;
  const style = document.createElement("style");
  style.id = "jkb-card-highlight-style";
  style.textContent = `
    .jkb-card-highlighted {
      outline: 3px solid ${LILAC_PURPLE} !important;
      outline-offset: 3px !important;
      box-shadow: 0 0 0 6px ${LILAC_GLOW} !important;
      transition: outline-color 0.25s ease, box-shadow 0.25s ease !important;
    }
    .jkb-card-latest-anchor:hover {
      opacity: 1 !important;
      text-decoration: underline;
      text-decoration-color: ${LILAC_PURPLE};
    }
    .jkb-pencil-icon {
      display: inline-flex;
      align-items: center;
      vertical-align: -0.15em;
      margin-right: 0.3rem;
      color: ${LILAC_PURPLE};
    }
  `;
  document.head.appendChild(style);
}

function createPencilIconElement() {
  const span = document.createElement("span");
  span.className = "jkb-pencil-icon";
  span.setAttribute("aria-hidden", "true");
  span.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>`;
  return span;
}

let highlightClearTimer = null;

function clearCardHighlights() {
  document.querySelectorAll(".jkb-card-highlighted").forEach((el) => {
    el.classList.remove("jkb-card-highlighted");
  });
  if (highlightClearTimer != null) {
    clearTimeout(highlightClearTimer);
    highlightClearTimer = null;
  }
}

function highlightBookCard(title, author) {
  ensureHighlightStyles();
  clearCardHighlights();

  const cleanTitle = (title || "").trim().toLowerCase();
  if (!cleanTitle) return null;

  const targetKey = makeBookKey(title, author);
  const cardInfos = [...document.querySelectorAll(".jkb-summary-jump-btn")]
    .map((btn) => extractBookFromCard(btn))
    .filter((info) => info && info.card);

  const match =
    cardInfos.find((info) => makeBookKey(info.title, info.author) === targetKey) ||
    cardInfos.find((info) => info.title.trim().toLowerCase() === cleanTitle) ||
    null;

  if (!match) return null;

  match.card.classList.add("jkb-card-highlighted");
  match.card.scrollIntoView({ behavior: "smooth", block: "center" });

  highlightClearTimer = setTimeout(() => {
    match.card.classList.remove("jkb-card-highlighted");
    highlightClearTimer = null;
  }, 5000);

  return match.card;
}

function syncActiveCardPageTimestamps() {
  const activeBooks = getKnownBooks();
  if (activeBooks.length === 0) return;

  const store = loadStore();
  let dirty = false;

  activeBooks.forEach((book, idx) => {
    if (book.currentPage == null || book.currentPage < 0) return;
    const key = findEntryKeyForBook(store, book.title, book.author) || book.key;
    const current = normalizeEntry(store[key]);

    if (
      book.currentPage === 0 &&
      current.lastTrackedPage != null &&
      current.lastTrackedPage > 0
    ) {
      return;
    }

    if (current.lastTrackedPage !== book.currentPage) {
      current.lastTrackedPage = book.currentPage;
      current.pageUpdatedAt = Date.now() + idx;
      if (book.title) current.displayTitle = book.title;
      if (book.author) current.displayAuthor = book.author;
      store[key] = current;
      dirty = true;
    }
  });

  if (dirty) saveStore(store);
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

    const useCleanTimestamp = clean.pageUpdatedAt >= current.pageUpdatedAt;
    merged[key] = {
      sourceNote: clean.sourceNote || current.sourceNote,
      savedMood: clean.savedMood || current.savedMood,
      displayTitle: clean.displayTitle || current.displayTitle,
      displayAuthor: clean.displayAuthor || current.displayAuthor,
      lastTrackedPage: useCleanTimestamp
        ? clean.lastTrackedPage ?? current.lastTrackedPage
        : current.lastTrackedPage ?? clean.lastTrackedPage,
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
  const borderTop = parseFloat(style.borderTopWidth) || 0;
  const borderLeft = parseFloat(style.borderLeftWidth) || 0;
  const bg = style.backgroundColor || "";
  const hasSolidBg =
    bg !== "" && bg !== "transparent" && bg !== "rgba(0, 0, 0, 0)";
  return (borderTop >= 1 && borderLeft >= 1) || hasSolidBg;
}

function findCardContainer(triggerEl) {
  let innerMatch = null;
  let card = triggerEl.parentElement;

  while (card && card !== document.body) {
    if (card.querySelectorAll(".jkb-summary-jump-btn").length > 1) {
      break;
    }

    const headings = [...card.querySelectorAll("h1, h2, h3, h4, strong, b")];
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

    if (hasTitle) {
      if (!innerMatch) innerMatch = card;

      const hasCover = Boolean(card.querySelector("img"));
      if (
        hasCover &&
        (card.matches("article, li") || hasCardBorderOrBackground(card))
      ) {
        return card;
      }
      if (hasCover) {
        innerMatch = card;
      }
    }

    card = card.parentElement;
  }

  return innerMatch;
}

function parsePageNumberFromCard(card, rawText) {
  const numberInputs = [...card.querySelectorAll("input[type='number']")];
  for (const input of numberInputs) {
    if (input.closest(".jkb-inline-anchor-editor, .jkb-extra-fields")) continue;
    const val = Number(input.value);
    if (input.value !== "" && Number.isFinite(val) && val >= 0) {
      return val;
    }
  }

  const clone = card.cloneNode(true);
  clone
    .querySelectorAll(".jkb-card-latest-anchor, .jkb-inline-anchor-editor, .jkb-extra-fields")
    .forEach((el) => el.remove());
  const cleanText = clone.textContent || rawText || "";

  const patterns = [
    /(?:blz\.?|bladzijde|pagina|pag\.?)\s*:?\s*(\d+)/i,
    /\bp\.\s*(\d+)/i,
    /(\d+)\s*(?:\/|van)\s*\d+/i,
  ];
  for (const regex of patterns) {
    const match = cleanText.match(regex);
    if (match) {
      return Number(match[1]);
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
      const candidate = lines[titleIdx + 1];
      if (!/^(review|waar was ik|ankerzin|bewerk|p\.|pagina|blz|\d+)/i.test(candidate)) {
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
    if (btn.closest(".jkb-extra-fields, .jkb-inline-anchor-editor")) return;
    if (btn.dataset.jkbDeleteBound === "1") return;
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

function renderCardLatestAnchors() {
  ensureHighlightStyles();
  const store = loadStore();
  document.querySelectorAll(".jkb-summary-jump-btn").forEach((btn) => {
    const info = extractBookFromCard(btn);
    if (!info || !info.card) return;

    const existingLine = info.card.querySelector(".jkb-card-latest-anchor");
    const entry = findEntryForBook(store, info.title, info.author);
    const maxPage = info.currentPage != null && info.currentPage > 0 ? info.currentPage : null;
    const latest = getLatestAnchor(entry, maxPage);

    if (!latest) {
      if (existingLine) existingLine.remove();
      return;
    }

    const label = latest.type === "personage" ? "Personage" : "Ankerzin";
    const text = `p. ${latest.page} · ${label}: ${latest.text}`;

    if (existingLine) {
      existingLine.dataset.anchorId = latest.id;
      if (existingLine.dataset.anchorText !== text) {
        existingLine.dataset.anchorText = text;
        existingLine.textContent = "";
        existingLine.appendChild(createPencilIconElement());
        existingLine.appendChild(document.createTextNode(text));
        existingLine.title = `${text} (klik om te bewerken of verwijderen)`;
      }
      return;
    }

    const line = document.createElement("p");
    line.className = "jkb-card-latest-anchor";
    line.dataset.anchorId = latest.id;
    line.dataset.anchorText = text;
    line.appendChild(createPencilIconElement());
    line.appendChild(document.createTextNode(text));
    line.title = `${text} (klik om te bewerken of verwijderen)`;
    line.setAttribute("role", "button");
    line.tabIndex = 0;
    line.style.margin = "0.35rem 0 0";
    line.style.fontSize = "0.85rem";
    line.style.opacity = "0.9";
    line.style.whiteSpace = "nowrap";
    line.style.overflow = "hidden";
    line.style.textOverflow = "ellipsis";
    line.style.cursor = "pointer";

    line.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      toggleInlineAnchorEditor(line, line.dataset.anchorId || null);
    });
    line.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        event.stopPropagation();
        toggleInlineAnchorEditor(line, line.dataset.anchorId || null);
      }
    });

    const actionRow = btn.parentElement || info.card;
    actionRow.insertAdjacentElement("afterend", line);
  });
}

function getKnownBooks(formTitle, formAuthor, formPage) {
  const booksMap = new Map();

  document.querySelectorAll(".jkb-summary-jump-btn").forEach((btn) => {
    const info = extractBookFromCard(btn);
    if (!info) return;
    const key = makeBookKey(info.title, info.author);
    booksMap.set(key, {
      title: info.title,
      author: info.author,
      currentPage: info.currentPage,
    });
  });

  if (formTitle) {
    const activeKey = makeBookKey(formTitle, formAuthor);
    if (!booksMap.has(activeKey)) {
      booksMap.set(activeKey, {
        title: formTitle.trim(),
        author: (formAuthor || "").trim(),
        currentPage: Number(formPage) || 0,
      });
    }
  }

  return [...booksMap.entries()].map(([key, info]) => ({ key, ...info }));
}

function toggleInlineAnchorEditor(triggerBtn, editAnchorId = null) {
  const info = extractBookFromCard(triggerBtn);
  if (!info || !info.card) return;

  const existing = info.card.querySelector(".jkb-inline-anchor-editor");
  if (existing) {
    const sameMode = (existing.dataset.editAnchorId || "") === (editAnchorId || "");
    existing.remove();
    if (sameMode) return;
  }

  const store = loadStore();
  const key =
    findEntryKeyForBook(store, info.title, info.author) ||
    makeBookKey(info.title, info.author);
  const existingEntry = normalizeEntry(store[key]);
  const anchorToEdit = editAnchorId
    ? existingEntry.anchors.find((a) => a.id === editAnchorId) || null
    : null;

  const defaultPage = Math.max(
    0,
    anchorToEdit
      ? anchorToEdit.page
      : resolveBestBookPage(info.currentPage, existingEntry)
  );

  const editor = document.createElement("div");
  editor.className = "jkb-inline-anchor-editor";
  editor.dataset.editAnchorId = anchorToEdit ? anchorToEdit.id : "";
  editor.style.marginTop = "0.45rem";
  editor.style.padding = "0.5rem";
  editor.style.border = `1px solid ${LILAC_BORDER}`;
  editor.style.borderRadius = "6px";
  editor.style.background = LILAC_BG;
  editor.style.display = "flex";
  editor.style.gap = "0.35rem";
  editor.style.flexWrap = "wrap";
  editor.style.alignItems = "center";

  const pageField = document.createElement("input");
  pageField.type = "number";
  pageField.min = "0";
  pageField.value = String(defaultPage);
  pageField.setAttribute("aria-label", "Paginanummer");
  pageField.style.width = "68px";
  pageField.style.padding = "0.3rem";

  const typeField = document.createElement("select");
  typeField.setAttribute("aria-label", "Type notitie");
  typeField.style.padding = "0.3rem";
  typeField.innerHTML = `
    <option value="anker">Ankerzin</option>
    <option value="personage">Personage</option>
  `;
  if (anchorToEdit) {
    typeField.value = anchorToEdit.type === "personage" ? "personage" : "anker";
  }

  const textField = document.createElement("input");
  textField.type = "text";
  textField.placeholder = "Korte herinnering voor deze pagina";
  textField.setAttribute("aria-label", "Ankerzin");
  textField.value = anchorToEdit ? anchorToEdit.text : "";
  textField.style.flex = "1";
  textField.style.minWidth = "150px";
  textField.style.padding = "0.3rem";

  const pinBtn = document.createElement("button");
  pinBtn.type = "button";
  pinBtn.textContent = anchorToEdit ? "Bijwerken" : "Vastpinnen";
  pinBtn.style.padding = "0.3rem 0.55rem";

  const deleteBtn = anchorToEdit ? document.createElement("button") : null;
  if (deleteBtn) {
    deleteBtn.type = "button";
    deleteBtn.textContent = "Verwijderen";
    deleteBtn.style.padding = "0.3rem 0.5rem";
  }

  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.textContent = "Sluiten";
  cancelBtn.style.padding = "0.3rem 0.5rem";

  function saveInlineAnchor() {
    const text = textField.value.trim();
    if (!text || key === "::") return;

    const targetPage = Math.max(0, Number(pageField.value) || 0);
    const targetType = typeField.value === "personage" ? "personage" : "anker";
    const freshStore = loadStore();
    const resolvedKey =
      findEntryKeyForBook(freshStore, info.title, info.author) || key;
    const current = normalizeEntry(freshStore[resolvedKey]);

    if (info.title) current.displayTitle = info.title;
    if (info.author) current.displayAuthor = info.author;

    if (anchorToEdit) {
      current.anchors = current.anchors.map((a) =>
        a.id === anchorToEdit.id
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
    current.lastTrackedPage = targetPage;
    current.pageUpdatedAt = Date.now();

    freshStore[resolvedKey] = current;
    saveStore(freshStore);
    updateHeaderStatusLine(info.title, targetPage);
    renderCardLatestAnchors();
    editor.remove();
  }

  pinBtn.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    saveInlineAnchor();
  });

  if (deleteBtn && anchorToEdit) {
    deleteBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const freshStore = loadStore();
      const resolvedKey =
        findEntryKeyForBook(freshStore, info.title, info.author) || key;
      const current = normalizeEntry(freshStore[resolvedKey]);
      current.anchors = current.anchors.filter((a) => a.id !== anchorToEdit.id);
      freshStore[resolvedKey] = current;
      saveStore(freshStore);
      renderCardLatestAnchors();
      editor.remove();
    });
  }

  cancelBtn.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    editor.remove();
  });

  textField.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      saveInlineAnchor();
    } else if (event.key === "Escape") {
      event.preventDefault();
      editor.remove();
    }
  });

  editor.appendChild(pageField);
  editor.appendChild(typeField);
  editor.appendChild(textField);
  editor.appendChild(pinBtn);
  if (deleteBtn) editor.appendChild(deleteBtn);
  editor.appendChild(cancelBtn);

  const latestLine = info.card.querySelector(".jkb-card-latest-anchor");
  const insertionTarget = latestLine || triggerBtn.parentElement || info.card;
  insertionTarget.insertAdjacentElement("afterend", editor);

  textField.focus({ preventScroll: true });
}

function findHeaderStatusElement() {
  const marked = document.querySelector("[data-jkb-header-status='1']");
  if (marked && marked.isConnected) return marked;

  const headerLines = [
    ...document.querySelectorAll("header p, header div, header span, nav p, p, div, span"),
  ];
  for (const el of headerLines) {
    if (el.closest(".jkb-extra-fields, #jkbTopbarRecapNotice, .jkb-inline-anchor-editor")) continue;
    if (el.children.length > 2) continue;
    const text = (el.textContent || "").trim();
    if (!text || text.length > 160) continue;
    if (/^(.+?)\s+[—–-]\s+pagina\s+(\d+)(?:\s+van\s+(\d+))?$/i.test(text)) {
      el.dataset.jkbHeaderStatus = "1";
      return el;
    }
  }
  return null;
}

function getHeaderStatusBookItem() {
  const el = findHeaderStatusElement();
  if (!el) return null;
  const text = (el.textContent || "").trim();
  const match = text.match(/^(.+?)\s+[—–-]\s+pagina\s+(\d+)(?:\s+van\s+(\d+))?$/i);
  if (!match) return null;
  return {
    title: match[1].trim(),
    author: "",
    page: Number(match[2]),
    totalPages: match[3] != null ? Number(match[3]) : null,
  };
}

function updateHeaderStatusLine(overrideTitle = null, overridePage = null, overrideTotal = null) {
  const el = findHeaderStatusElement();
  if (!el) return;

  const currentParsed = getHeaderStatusBookItem();
  const recent =
    overrideTitle != null && overridePage != null
      ? {
          title: overrideTitle.trim(),
          page: Math.max(0, Number(overridePage) || 0),
          totalPages: overrideTotal,
        }
      : getMostRecentBookPageItem();

  if (!recent || !recent.title) return;

  let total = recent.totalPages ?? null;
  if (
    total == null &&
    currentParsed &&
    currentParsed.title.trim().toLowerCase() === recent.title.trim().toLowerCase()
  ) {
    total = currentParsed.totalPages;
  }

  const nextText =
    total != null && total > 0
      ? `${recent.title} — pagina ${recent.page} van ${total}`
      : `${recent.title} — pagina ${recent.page}`;

  if (el.textContent.trim() !== nextText) {
    el.textContent = nextText;
  }
}

function getMostRecentBookPageItem() {
  syncActiveCardPageTimestamps();
  const store = loadStore();
  const activeBooks = getKnownBooks();
  const candidates = [];

  activeBooks.forEach((book, idx) => {
    const entry = findEntryForBook(store, book.title, book.author);
    const page = resolveBestBookPage(book.currentPage, entry);

    candidates.push({
      title: book.title,
      author: book.author,
      page,
      updatedAt: entry.pageUpdatedAt || 0,
      order: idx,
    });
  });

  if (candidates.length === 0) {
    const headerFallback = getHeaderStatusBookItem();
    if (headerFallback) return headerFallback;

    const storedCandidates = Object.entries(store)
      .filter(([k]) => k.includes("::"))
      .map(([k, raw], idx) => {
        const [storedTitle, storedAuthor] = k.split("::");
        const entry = normalizeEntry(raw);
        if (!storedTitle) return null;
        return {
          title: entry.displayTitle || formatDisplayLabel(storedTitle),
          author: entry.displayAuthor || formatDisplayLabel(storedAuthor || ""),
          page: resolveBestBookPage(null, entry),
          updatedAt: entry.pageUpdatedAt || 0,
          order: idx,
        };
      })
      .filter(Boolean);

    if (storedCandidates.length === 0) return null;
    storedCandidates.sort(
      (a, b) =>
        (b.page > 0 ? 1 : 0) - (a.page > 0 ? 1 : 0) ||
        b.updatedAt - a.updatedAt ||
        b.order - a.order
    );
    return storedCandidates[0];
  }

  candidates.sort(
    (a, b) =>
      (b.page > 0 ? 1 : 0) - (a.page > 0 ? 1 : 0) ||
      b.updatedAt - a.updatedAt ||
      b.order - a.order
  );
  return candidates[0];
}

function showTopBarRecapNotice(anchorBtn, targetItem = null) {
  const existing = document.getElementById("jkbTopbarRecapNotice");
  if (existing) existing.remove();

  const item = targetItem || getMostRecentBookPageItem();
  const notice = document.createElement("div");
  notice.id = "jkbTopbarRecapNotice";
  notice.setAttribute("role", "status");
  notice.setAttribute("aria-live", "polite");
  notice.style.margin = "0.6rem auto";
  notice.style.maxWidth = "720px";
  notice.style.padding = "0.75rem 0.9rem";
  notice.style.border = `1px solid ${LILAC_BORDER}`;
  notice.style.borderRadius = "8px";
  notice.style.background = LILAC_BG;
  notice.style.fontSize = "0.92rem";

  const header = document.createElement("div");
  header.style.display = "flex";
  header.style.justifyContent = "space-between";
  header.style.alignItems = "center";
  header.style.gap = "0.5rem";

  const heading = document.createElement("strong");
  heading.textContent = "Waar was ik ook alweer?";

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.textContent = "Sluiten";
  closeBtn.style.fontSize = "0.8rem";
  closeBtn.style.padding = "0.2rem 0.5rem";
  closeBtn.addEventListener("click", () => {
    notice.remove();
    clearCardHighlights();
  });

  header.appendChild(heading);
  header.appendChild(closeBtn);
  notice.appendChild(header);

  const bodyLine = document.createElement("p");
  bodyLine.style.margin = "0.45rem 0 0";
  if (!item) {
    bodyLine.textContent = "Je hebt nog geen opgeslagen pagina bij je huidige boeken.";
  } else {
    const bookLabel = item.author ? `${item.title} (${item.author})` : item.title;
    bodyLine.textContent = `${bookLabel} — pagina ${item.page}`;
    highlightBookCard(item.title, item.author);
  }
  notice.appendChild(bodyLine);

  const topTrigger =
    document.querySelector("[data-jkb-topbar-bound='1']") || anchorBtn || document.body;
  const host = topTrigger.closest("header, nav, div") || document.body;
  host.insertAdjacentElement("afterend", notice);
}

function bindTopBarWhereWasIButton() {
  const buttons = [...document.querySelectorAll("button")];
  buttons.forEach((btn) => {
    if (btn.classList.contains("jkb-summary-jump-btn")) return;
    if (btn.classList.contains("jkb-anchor-open-btn")) return;
    if (btn.dataset.jkbTopbarBound === "1") return;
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
        showTopBarRecapNotice(btn);
      },
      true
    );
  });
}

function injectReviewShortcutButtons() {
  const buttons = [...document.querySelectorAll("button")];
  buttons.forEach((btn) => {
    if (btn.classList.contains("jkb-summary-jump-btn")) return;
    if (btn.classList.contains("jkb-anchor-open-btn")) return;
    const label = btn.textContent.trim().toLowerCase();
    if (label !== "review" && label !== "reviews") return;
    if (btn.nextElementSibling?.classList.contains("jkb-summary-jump-btn")) return;

    const shortcut = document.createElement("button");
    shortcut.type = "button";
    shortcut.className = `${btn.className} jkb-summary-jump-btn`.trim();
    shortcut.textContent = "Waar was ik?";
    shortcut.title = "Toon melding bovenin en licht dit boek op";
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
        const entry = info ? findEntryForBook(loadStore(), info.title, info.author) : null;
        const page = info ? resolveBestBookPage(info.currentPage, entry) : 0;
        const target = info
          ? { title: info.title, author: info.author, page }
          : null;
        showTopBarRecapNotice(shortcut, target);
      },
      true
    );

    const anchorBtn = document.createElement("button");
    anchorBtn.type = "button";
    anchorBtn.className = `${btn.className} jkb-anchor-open-btn`.trim();
    anchorBtn.textContent = "Ankerzin";
    anchorBtn.title = "Open een compact invoerveld voor een ankerzin in deze boekkaart";
    anchorBtn.style.marginLeft = "0.35rem";
    anchorBtn.addEventListener(
      "click",
      (event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
        toggleInlineAnchorEditor(anchorBtn, null);
      },
      true
    );

    btn.insertAdjacentElement("afterend", shortcut);
    shortcut.insertAdjacentElement("afterend", anchorBtn);
  });
}

function injectBookFormFields() {
  const container = findBookFormContainer();
  if (!container) return;
  if (container.querySelector("#jkbSourceNote")) return;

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
          Kies een bestaand boek (vult titel, auteur en pagina automatisch aan):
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
    findFieldByLabel(container, "totaal") || findFieldByLabel(container, "pagina's");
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
    const known = getKnownBooks(titleInput?.value, authorInput?.value, pageInput?.value);
    const currentSelection = bookPicker.value;
    bookPicker.innerHTML = `<option value="">— Gebruik ingevulde titel hierboven —</option>`;

    known.forEach((book) => {
      const opt = document.createElement("option");
      opt.value = book.key;
      opt.dataset.title = book.title;
      opt.dataset.author = book.author;
      opt.dataset.page = String(book.currentPage ?? 0);
      opt.textContent = book.author ? `${book.title} — ${book.author}` : book.title;
      bookPicker.appendChild(opt);
    });

    const formKey = makeBookKey(titleInput?.value, authorInput?.value);
    if (currentSelection && known.some((b) => b.key === currentSelection)) {
      bookPicker.value = currentSelection;
    } else if (formKey !== "::" && known.some((b) => b.key === formKey)) {
      bookPicker.value = formKey;
    } else if (known.length === 1 && !titleInput?.value?.trim()) {
      bookPicker.value = known[0].key;
      applySelectedBook(known[0]);
    }
  }

  function applySelectedBook(book) {
    if (!book) return;
    if (titleInput && book.title) setInputValue(titleInput, book.title);
    if (authorInput && book.author) setInputValue(authorInput, book.author);
    if (pageInput && book.currentPage != null && Number(book.currentPage) >= 0) {
      setInputValue(pageInput, book.currentPage);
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
    const selectedOpt = bookPicker.options[bookPicker.selectedIndex];
    const pickerPage =
      selectedOpt && selectedOpt.value ? Number(selectedOpt.dataset.page) : null;
    const currentPage = Math.max(
      0,
      Number.isFinite(pickerPage) ? pickerPage : Number(pageInput?.value) || 0
    );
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
      const activeKeys = new Set(
        getKnownBooks(titleInput?.value, authorInput?.value, pageInput?.value).map(
          (b) => b.key
        )
      );
      const fallbackLatest = getLatestAnchor(entry);
      if (key === "::" || !fallbackLatest) {
        const allSaved = Object.entries(store)
          .filter(([k]) => k.includes("::") && activeKeys.has(k))
          .map(([k, raw]) => {
            const [t] = k.split("::");
            const normalized = normalizeEntry(raw);
            const item = getLatestAnchor(normalized);
            return item
              ? { title: normalized.displayTitle || formatDisplayLabel(t), ...item }
              : null;
          })
          .filter(Boolean);

        if (key === "::" && allSaved.length > 0) {
          const newest = allSaved[allSaved.length - 1];
          latestBanner.textContent = `Laatste ankerzin (${newest.title}, p. ${newest.page}): ${newest.text}`;
          latestBanner.style.display = "block";
        } else {
          latestBanner.style.display = "none";
        }
      } else {
        latestBanner.style.display = "none";
      }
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
      const selectedOpt = bookPicker.options[bookPicker.selectedIndex];
      const pickerPage =
        selectedOpt && selectedOpt.value ? Number(selectedOpt.dataset.page) : null;
      anchorPage.value = String(
        Math.max(0, Number.isFinite(pickerPage) ? pickerPage : Number(pageInput?.value) || 0)
      );
    }
    renderAnchors();
  }

  bookPicker.addEventListener("change", () => {
    hydrateBook();
  });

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
    const selectedOpt = bookPicker.options[bookPicker.selectedIndex];
    const pickerTitle = selectedOpt && selectedOpt.value ? selectedOpt.dataset.title : "";
    const pickerAuthor = selectedOpt && selectedOpt.value ? selectedOpt.dataset.author : "";

    const resolvedTitle =
      pickerTitle || titleInput?.value?.trim() || current.displayTitle || key.split("::")[0];
    if (pickerTitle || titleInput?.value?.trim()) {
      current.displayTitle = pickerTitle || titleInput.value.trim();
    }
    if (pickerAuthor || authorInput?.value?.trim()) {
      current.displayAuthor = pickerAuthor || authorInput.value.trim();
    }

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
    if (targetPage >= 0) {
      current.lastTrackedPage = targetPage;
      current.pageUpdatedAt = Date.now();
    }
    store[key] = current;
    saveStore(store);
    const parsedTotal =
      totalPagesInput && totalPagesInput.value !== "" ? Number(totalPagesInput.value) : null;
    updateHeaderStatusLine(resolvedTitle, targetPage, parsedTotal);
    populateBookPicker();
    resetEditor();
    renderAnchors();
    renderCardLatestAnchors();
  });

  anchorCancel.addEventListener("click", resetEditor);

  saveButton.addEventListener("click", () => {
    const key = activeKey();
    if (key === "::") return;
    const store = loadStore();
    const current = normalizeEntry(store[key]);
    current.sourceNote = sourceInput.value.trim();
    current.savedMood = moodSelect.value;
    const resolvedTitle = titleInput?.value?.trim() || current.displayTitle || key.split("::")[0];
    if (titleInput?.value?.trim()) {
      current.displayTitle = titleInput.value.trim();
    }
    if (authorInput?.value?.trim()) {
      current.displayAuthor = authorInput.value.trim();
    }
    const numericPage = Number(pageInput?.value);
    if (Number.isFinite(numericPage) && numericPage >= 0) {
      current.lastTrackedPage = numericPage;
      current.pageUpdatedAt = Date.now();
      const parsedTotal =
        totalPagesInput && totalPagesInput.value !== "" ? Number(totalPagesInput.value) : null;
      updateHeaderStatusLine(resolvedTitle, numericPage, parsedTotal);
    }
    store[key] = current;
    saveStore(store);
    renderCardLatestAnchors();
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
      updateHeaderStatusLine();
      renderCardLatestAnchors();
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

let isApplyingEnhancements = false;
let scheduledRefresh = null;

function refreshEnhancements() {
  if (isApplyingEnhancements) return;
  isApplyingEnhancements = true;
  try {
    bindTopBarWhereWasIButton();
    injectReviewShortcutButtons();
    bindCardDeleteButtons();
    syncActiveCardPageTimestamps();
    updateHeaderStatusLine();
    renderCardLatestAnchors();
    injectBookFormFields();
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
  const observer = new MutationObserver(scheduleRefresh);
  observer.observe(document.body, { childList: true, subtree: true });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startObserver);
} else {
  startObserver();
}

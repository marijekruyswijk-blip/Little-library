const STORAGE_KEY = "jkb_extra_v1";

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
    recapSummary: typeof raw?.recapSummary === "string" ? raw.recapSummary.trim() : "",
    anchors,
  };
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
      recapSummary: clean.recapSummary || current.recapSummary,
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
  const labels = [...container.querySelectorAll("label")];
  const match = labels.find((el) =>
    el.textContent.toLowerCase().includes(labelPart.toLowerCase())
  );
  if (!match) return null;
  if (match.htmlFor) return document.getElementById(match.htmlFor);
  return match.querySelector("input, select, textarea") || match.nextElementSibling;
}

function openAnchorBoxAndFocus() {
  const box = document.getElementById("jkbAnchorBox");
  if (!box) return false;
  box.open = true;
  box.scrollIntoView({ behavior: "smooth", block: "center" });
  const targetInput =
    document.getElementById("jkbSummaryText") ||
    document.getElementById("jkbAnchorText");
  if (targetInput) {
    setTimeout(() => targetInput.focus({ preventScroll: true }), 120);
  }
  return true;
}

function findEditButtonInCard(card) {
  const buttons = [...card.querySelectorAll("button")];
  return (
    buttons.find((btn) =>
      /bewerk|aanpass|wijzig|edit/i.test(
        `${btn.textContent} ${btn.getAttribute("aria-label") || ""} ${btn.title || ""}`
      )
    ) || null
  );
}

function jumpToSummaryFromCard(reviewBtn) {
  if (openAnchorBoxAndFocus()) return;

  const card = reviewBtn.closest("article, li, section, div");
  const editBtn = card ? findEditButtonInCard(card) : null;
  if (editBtn) {
    editBtn.click();
  } else {
    const addBtn = [...document.querySelectorAll("button")].find((btn) =>
      btn.textContent.toLowerCase().includes("boek toevoegen")
    );
    if (addBtn) addBtn.click();
  }

  let attempts = 0;
  const timer = setInterval(() => {
    attempts += 1;
    injectBookFormFields();
    if (openAnchorBoxAndFocus() || attempts >= 20) {
      clearInterval(timer);
    }
  }, 50);
}

function injectReviewShortcutButtons() {
  const buttons = [...document.querySelectorAll("button")];
  buttons.forEach((btn) => {
    if (btn.classList.contains("jkb-summary-jump-btn")) return;
    const label = btn.textContent.trim().toLowerCase();
    if (label !== "review" && label !== "reviews") return;
    if (btn.nextElementSibling?.classList.contains("jkb-summary-jump-btn")) return;

    const shortcut = document.createElement("button");
    shortcut.type = "button";
    shortcut.className = `${btn.className} jkb-summary-jump-btn`.trim();
    shortcut.textContent = "Waar was ik?";
    shortcut.title = "Ga naar Waar was ik ook alweer?";
    shortcut.style.marginLeft = "0.35rem";
    shortcut.addEventListener("click", (event) => {
      event.stopPropagation();
      jumpToSummaryFromCard(btn);
    });

    btn.insertAdjacentElement("afterend", shortcut);
  });
}

function injectBookFormFields() {
  const heading = [...document.querySelectorAll("h1, h2, h3, h4")].find(
    (el) => el.textContent.trim().toLowerCase() === "boek toevoegen"
  );
  if (!heading) return;

  const container = heading.closest("form, dialog, section, div") || document.body;
  if (container.querySelector("#jkbSourceNote")) return;

  const saveButton = [...container.querySelectorAll("button")].find(
    (btn) => btn.textContent.trim().toLowerCase() === "opslaan"
  );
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
      <div style="margin: 0.6rem 0;">
        <label for="jkbSummaryText" style="display:block;font-weight:600;">
          Korte samenvatting van het gelezen stuk
        </label>
        <textarea
          id="jkbSummaryText"
          rows="3"
          placeholder="Schrijf kort wat er tot nu toe is gebeurd..."
          style="width:100%;padding:0.45rem;margin-top:0.25rem;resize:vertical;"
        ></textarea>
        <div style="margin-top:0.35rem;display:flex;gap:0.5rem;align-items:center;">
          <button id="jkbSummarySave" type="button">Samenvatting opslaan</button>
          <span id="jkbSummaryStatus" role="status" style="font-size:0.85rem;"></span>
        </div>
      </div>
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
  const sourceInput = wrapper.querySelector("#jkbSourceNote");
  const moodSelect = wrapper.querySelector("#jkbSavedMood");
  const summaryText = wrapper.querySelector("#jkbSummaryText");
  const summarySave = wrapper.querySelector("#jkbSummarySave");
  const summaryStatus = wrapper.querySelector("#jkbSummaryStatus");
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

  function persistSummary(showMessage) {
    const key = makeBookKey(titleInput?.value, authorInput?.value);
    if (key === "::") {
      if (showMessage) {
        summaryStatus.textContent = "Vul eerst een titel of auteur in.";
      }
      return;
    }
    const store = loadStore();
    const current = normalizeEntry(store[key]);
    current.recapSummary = summaryText.value.trim();
    store[key] = current;
    saveStore(store);
    if (showMessage) {
      summaryStatus.textContent = "Samenvatting opgeslagen.";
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
    const key = makeBookKey(titleInput?.value, authorInput?.value);
    const currentPage = Math.max(0, Number(pageInput?.value) || 0);
    const entry = normalizeEntry(store[key]);

    anchorList.innerHTML = "";
    entry.anchors
      .filter((item) => item.page <= currentPage)
      .sort((a, b) => a.page - b.page)
      .forEach((item) => {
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
        });

        li.appendChild(span);
        li.appendChild(editBtn);
        li.appendChild(deleteBtn);
        anchorList.appendChild(li);
      });
  }

  function hydrateBook() {
    const store = loadStore();
    const key = makeBookKey(titleInput?.value, authorInput?.value);
    const entry = normalizeEntry(store[key]);
    sourceInput.value = entry.sourceNote;
    moodSelect.value = entry.savedMood;
    summaryText.value = entry.recapSummary;
    summaryStatus.textContent = "";
    if (!editingAnchorId) {
      anchorPage.value = String(Math.max(0, Number(pageInput?.value) || 0));
    }
    renderAnchors();
  }

  summarySave.addEventListener("click", () => persistSummary(true));
  summaryText.addEventListener("blur", () => persistSummary(false));

  anchorAdd.addEventListener("click", () => {
    const text = anchorText.value.trim();
    const key = makeBookKey(titleInput?.value, authorInput?.value);
    if (!text || key === "::") return;

    const targetPage = Math.max(0, Number(anchorPage.value) || 0);
    const targetType = anchorType.value === "personage" ? "personage" : "anker";
    const store = loadStore();
    const current = normalizeEntry(store[key]);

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
    resetEditor();
    renderAnchors();
  });

  anchorCancel.addEventListener("click", resetEditor);

  saveButton.addEventListener("click", () => {
    const key = makeBookKey(titleInput?.value, authorInput?.value);
    if (key === "::") return;
    const store = loadStore();
    const current = normalizeEntry(store[key]);
    current.sourceNote = sourceInput.value.trim();
    current.savedMood = moodSelect.value;
    current.recapSummary = summaryText.value.trim();
    store[key] = current;
    saveStore(store);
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
      hydrateBook();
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

  resetEditor();
  hydrateBook();
}

function refreshEnhancements() {
  injectReviewShortcutButtons();
  injectBookFormFields();
}

function startObserver() {
  refreshEnhancements();
  const observer = new MutationObserver(() => refreshEnhancements());
  observer.observe(document.body, { childList: true, subtree: true });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startObserver);
} else {
  startObserver();
}

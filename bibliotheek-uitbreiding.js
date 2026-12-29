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

function normalizeEntry(raw) {
  const anchors = Array.isArray(raw?.anchors)
    ? raw.anchors
        .filter((item) => item && typeof item.text === "string" && item.text.trim())
        .map((item) => ({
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
    anchors,
  };
}

function mergeImportedStore(existingStore, importedPayload) {
  const merged = { ...existingStore };
  const source =
    importedPayload && typeof importedPayload.data === "object" && !Array.isArray(importedPayload.data)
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
      <summary style="cursor:pointer;font-weight:600;">Waar was ik ook alweer?</summary>
      <ul id="jkbAnchorList" style="margin:0.5rem 0;padding-left:1.2rem;"></ul>
      <div style="display:flex;gap:0.4rem;flex-wrap:wrap;margin-top:0.4rem;">
        <select id="jkbAnchorType" aria-label="Type notitie">
          <option value="anker">Ankerzin</option>
          <option value="personage">Personage</option>
        </select>
        <input
          id="jkbAnchorText"
          type="text"
          placeholder="Korte herinnering voor de huidige pagina"
          style="flex:1;min-width:160px;padding:0.35rem;"
        />
        <button id="jkbAnchorAdd" type="button">Vastpinnen</button>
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
  const anchorList = wrapper.querySelector("#jkbAnchorList");
  const anchorType = wrapper.querySelector("#jkbAnchorType");
  const anchorText = wrapper.querySelector("#jkbAnchorText");
  const anchorAdd = wrapper.querySelector("#jkbAnchorAdd");
  const exportBtn = wrapper.querySelector("#jkbExportExtra");
  const importBtn = wrapper.querySelector("#jkbImportExtra");
  const importFile = wrapper.querySelector("#jkbImportFile");
  const transferStatus = wrapper.querySelector("#jkbTransferStatus");

  function renderAnchors() {
    const store = loadStore();
    const key = makeBookKey(titleInput?.value, authorInput?.value);
    const currentPage = Number(pageInput?.value) || 0;
    const entry = normalizeEntry(store[key]);

    anchorList.innerHTML = "";
    entry.anchors
      .filter((item) => item.page <= currentPage)
      .sort((a, b) => a.page - b.page)
      .forEach((item) => {
        const li = document.createElement("li");
        const label = item.type === "personage" ? "Personage" : "Anker";
        li.textContent = `p. ${item.page} · ${label}: ${item.text}`;
        anchorList.appendChild(li);
      });
  }

  function hydrateBook() {
    const store = loadStore();
    const key = makeBookKey(titleInput?.value, authorInput?.value);
    const entry = normalizeEntry(store[key]);
    sourceInput.value = entry.sourceNote;
    moodSelect.value = entry.savedMood;
    renderAnchors();
  }

  anchorAdd.addEventListener("click", () => {
    const text = anchorText.value.trim();
    const key = makeBookKey(titleInput?.value, authorInput?.value);
    if (!text || key === "::") return;

    const store = loadStore();
    const current = normalizeEntry(store[key]);
    current.anchors.push({
      page: Math.max(0, Number(pageInput?.value) || 0),
      type: anchorType.value === "personage" ? "personage" : "anker",
      text,
    });
    store[key] = current;
    saveStore(store);
    anchorText.value = "";
    renderAnchors();
  });

  saveButton.addEventListener("click", () => {
    const key = makeBookKey(titleInput?.value, authorInput?.value);
    if (key === "::") return;
    const store = loadStore();
    const current = normalizeEntry(store[key]);
    current.sourceNote = sourceInput.value.trim();
    current.savedMood = moodSelect.value;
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

  hydrateBook();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", injectBookFormFields);
} else {
  injectBookFormFields();
}

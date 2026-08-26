let refreshTimer = null;

async function showProvisionalData() {
  STATE.platforms = {};
  for (const id of Object.keys(CONFIG.platforms)) {
    if (!CONFIG.sources.enabled?.[id]) continue;
    STATE.platforms[id] = Api._emptyPlatform();
  }

  const history = await Api.loadHistory();
  const snapshot = history.length ? history[history.length - 1] : null;
  if (!snapshot) return;

  STATE.isProvisional = true;
  STATE.history = history;
  STATE.monthly = history.map((entry) => entry.totalDownloads || 0);
  STATE.lastFullSync = snapshot.timestamp;

  for (const [id, value] of Object.entries(snapshot.platforms || {})) {
    if (!STATE.platforms[id]) continue;
    STATE.platforms[id] = {
      ...STATE.platforms[id],
      total: value,
      error: null,
      lastSync: snapshot.timestamp,
    };
    if (id === "github") {
      STATE.github = {
        ...STATE.github,
        releaseDownloads: value,
        packageDownloads: 0,
        cloneTraffic: 0,
      };
    }
  }

  UI.renderSummary();
  UI.renderPlatformCards();
  Charts.renderPlatformComparison(document.getElementById("chartPlatformComparison"), STATE.platforms);
  Charts.renderMonthlyEvolution(document.getElementById("chartMonthlyEvolution"), STATE.history);
  UI.updateLastUpdated();
}

async function refresh() {
  const btn = UI.els.refreshBtn;
  btn.classList.add("spinning");
  try {
    await Api.refreshAll();
    STATE.isProvisional = false;
    UI.renderAll();
  } catch (e) {
    console.error("[StatsDashboard] Refresh error:", e);
  } finally {
    btn.classList.remove("spinning");
  }
}

function bindEvents() {
  UI.els.themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    STATE.theme = next;
    UI.applyTheme(next);
  });

  UI.els.refreshBtn.addEventListener("click", refresh);

  UI.els.closeDetail.addEventListener("click", () => UI.closePlatformDetail());
  UI.els.platformDetail.addEventListener("click", (e) => {
    if (e.target === UI.els.platformDetail) UI.closePlatformDetail();
  });

  UI.els.navItems.forEach((item) => {
    item.addEventListener("click", () => UI.switchView(item.dataset.view));
  });

  if (UI.els.settingsForm) {
    UI.els.settingsForm.addEventListener("submit", saveSettings);
  }

  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (STATE.theme === "auto") UI.applyTheme("auto");
  });
}

async function init() {
  UI.cacheEls();
  UI.applyTheme(STATE.theme);
  bindEvents();
  await loadRemoteConfig();
  UI.renderSettings(CONFIG.raw);
  if (CONFIG.remoteConfigError) {
    UI.els.lastUpdated.textContent = `Settings load error: ${CONFIG.remoteConfigError}`;
  }
  await showProvisionalData();
  await refresh();
}

document.addEventListener("DOMContentLoaded", init);

function parseCommaList(value) {
  return value.split(",").map((s) => s.trim()).filter(Boolean);
}

function parseVsmarketplacePairs(value) {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((pair) => {
      const [publisher, extension] = pair.split("/").map((s) => (s || "").trim());
      return { publisher, extension };
    })
    .filter((s) => s.publisher && s.extension);
}

async function saveSettings(event) {
  event.preventDefault();
  const payload = {
    github: {
      enabled: UI.els.settingsGithubEnabled.checked,
      token: UI.els.settingsGithubToken.value.trim(),
      owners: parseCommaList(UI.els.settingsGithubOwners.value),
    },
    nuget: {
      enabled: UI.els.settingsNugetEnabled.checked,
      packages: parseCommaList(UI.els.settingsNugetPackages.value),
    },
    huggingface: {
      enabled: UI.els.settingsHFEnabled.checked,
      models: parseCommaList(UI.els.settingsHFModels.value),
    },
    itch: {
      enabled: UI.els.settingsItchEnabled.checked,
      apiKey: UI.els.settingsItchApiKey.value.trim(),
    },
    vsmarketplace: {
      enabled: UI.els.settingsVsmarketplaceEnabled.checked,
      extensions: parseVsmarketplacePairs(UI.els.settingsVsmarketplacePairs.value),
    },
  };

  UI.els.settingsStatus.textContent = "Saving…";
  try {
    const res = await fetch("/api/config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`Error ${res.status}`);
    const saved = await res.json();
    CONFIG.raw = saved;
    UI.renderSettings(saved);
    UI.els.settingsStatus.textContent = "Saved. Synchronizing…";
    await loadRemoteConfig();
    await refresh();
    UI.els.settingsStatus.textContent = "Saved and synchronized.";
  } catch (error) {
    UI.els.settingsStatus.textContent = `Save error: ${error.message}`;
  }
}

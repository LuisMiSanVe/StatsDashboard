let refreshTimer = null;

window.toggleProjectPlatformFilter = (platformId, availablePlatforms) => {
  const selected = new Set(STATE.projectPlatformFilter || []);
  if (selected.has(platformId)) {
    selected.delete(platformId);
  } else {
    selected.add(platformId);
  }

  STATE.projectPlatformFilter =
    selected.size === 0 || selected.size === availablePlatforms.length
      ? []
      : availablePlatforms.filter((id) => selected.has(id));
  UI.renderTopProjects();
  Charts.renderPlatformComparison(document.getElementById("chartPlatformComparison"), STATE.platforms);
};

function applyHistorySnapshot(history, snapshot) {
  STATE.isProvisional = true;
  STATE.projectPlatformFilter = [];
  STATE.history = history;
  STATE.platforms = {};
  for (const id of Object.keys(snapshot.platforms || {})) {
    const value = snapshot.platforms?.[id];
    STATE.platforms[id] = {
      ...Api._emptyPlatform(),
      total: Number(value) || 0,
      error: null,
      lastSync: snapshot.timestamp,
    };
  }

  STATE.projects = Api.buildProjectsFromSources();
  for (const [id, byPlatform] of Object.entries(snapshot.projects || {})) {
    const existing = STATE.projects.find((project) => project.id === id);
    if (existing) {
      existing.byPlatform = { ...byPlatform };
      existing.name = snapshot.projectNames?.[id] || existing.name;
      existing.url = existing.url || snapshot.projectUrls?.[id] || null;
      continue;
    }

    STATE.projects.push({
      id,
      name: snapshot.projectNames?.[id] || id.replace(/^[^-]+-/, '').replace(/-/g, ' '),
      url: snapshot.projectUrls?.[id] || null,
      byPlatform: { ...byPlatform },
    });
  }

  STATE.github = {
    ...STATE.github,
    includeCloneTrafficInTotal: false,
    cloneTraffic: 0,
    releaseDownloads: Number(snapshot.platforms?.github || 0),
    packageDownloads: 0,
  };
  STATE.monthly = history.map((entry) => entry.totalDownloads || 0);
  STATE.snapshotTotal = Number(snapshot.totalDownloads) || 0;
  STATE.weeklyDelta = snapshot.totalDownloads - (history[history.indexOf(snapshot) - 1]?.totalDownloads ?? snapshot.totalDownloads);
  STATE.lastFullSync = snapshot.timestamp;
}

window.previewHistorySnapshot = (index) => {
  const history = STATE.history || [];
  const snapshot = history[index];
  if (!snapshot) return;
  applyHistorySnapshot(history, snapshot);
  UI.renderAll();
};

function recomputeTrends(history) {
  const platforms = Object.entries(STATE.platforms);
  const last = history[history.length - 1];
  const lastIsCurrent = last && platforms.every(([id, p]) => (last.platforms?.[id] || 0) === (p.total || 0));
  const previous = history[history.length - (lastIsCurrent ? 2 : 1)];

  for (const [id, p] of platforms) {
    const current = p.total || 0;
    const before = previous?.platforms?.[id] || 0;
    p.today = previous ? current - before : 0;
    p.trendPct = before > 0 ? ((current - before) / before) * 100 : 0;
  }
  for (const project of STATE.projects) {
    project.todayByPlatform = {};
    for (const [id, value] of Object.entries(project.byPlatform)) {
      project.todayByPlatform[id] = previous ? value - (previous.projects?.[project.id]?.[id] || 0) : 0;
    }
  }
  STATE.weeklyDelta = previous
    ? Utils.sum(platforms.map(([, p]) => p.total || 0)) - previous.totalDownloads
    : 0;
}

async function deleteSnapshot(timestamp) {
  const history = await Api.deleteSnapshot(timestamp);
  STATE.history = history;
  STATE.monthly = history.map((entry) => entry.totalDownloads || 0);

  if (!STATE.isProvisional) {
    recomputeTrends(history);
  } else if (history.length) {
    const viewed = history.find((entry) => entry.timestamp === STATE.lastFullSync);
    applyHistorySnapshot(history, viewed || history[history.length - 1]);
  }
  UI.renderAll();
}

let snapshotMenu = null;

function closeSnapshotMenu() {
  snapshotMenu?.remove();
  snapshotMenu = null;
}

function openSnapshotMenu(event) {
  const chart = Charts._instances.monthlyEvolution;
  if (!chart) return;
  const [point] = chart.getElementsAtEventForMode(event, "index", { intersect: false }, true);
  const snapshot = point && STATE.history[point.index];
  if (!snapshot) return;
  event.preventDefault();
  closeSnapshotMenu();

  const menu = document.createElement("div");
  menu.className = "context-menu";
  menu.innerHTML = `
    <p><strong>${Utils.formatTimestamp(snapshot.timestamp)}</strong>
    <span>${Utils.formatNumber(snapshot.totalDownloads)} downloads</span></p>
    <button type="button">Delete snapshot</button>`;
  document.body.appendChild(menu);
  menu.style.left = `${Math.min(event.clientX, window.innerWidth - menu.offsetWidth - 8)}px`;
  menu.style.top = `${Math.min(event.clientY, window.innerHeight - menu.offsetHeight - 8)}px`;
  snapshotMenu = menu;

  const button = menu.querySelector("button");
  button.focus();
  button.addEventListener("click", async () => {
    if (!button.dataset.armed) {
      button.dataset.armed = "true";
      button.textContent = "Confirm delete";
      return;
    }
    button.disabled = true;
    try {
      await deleteSnapshot(snapshot.timestamp);
      closeSnapshotMenu();
    } catch (error) {
      button.textContent = "Could not delete. Restart the server.";
    }
  });
}

async function showProvisionalData() {
  const history = await Api.loadHistory();
  const snapshot = history.length ? history[history.length - 1] : null;
  if (!snapshot) return;

  applyHistorySnapshot(history, snapshot);

  UI.renderSummary();
  UI.renderPlatformCards();
  UI.renderTopProjects();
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
    UI.renderSummary();
    UI.renderPlatformCards();
    UI.renderCharts();
  });

  document.getElementById("chartMonthlyEvolution").addEventListener("contextmenu", openSnapshotMenu);
  document.addEventListener("pointerdown", (e) => {
    if (snapshotMenu && !snapshotMenu.contains(e.target)) closeSnapshotMenu();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeSnapshotMenu();
  });
  window.addEventListener("resize", closeSnapshotMenu);
  window.addEventListener("scroll", closeSnapshotMenu, true);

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

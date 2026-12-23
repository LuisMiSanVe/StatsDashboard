const UI = {
  els: {},

  cacheEls() {
    this.els = {
      totalDownloads: document.getElementById("totalDownloads"),
      totalDelta: document.getElementById("totalDelta"),
      platformCards: document.getElementById("platformCards"),
      summaryCards: document.getElementById("summaryCards"),
      topProjects: document.getElementById("topProjects"),
      lastUpdated: document.getElementById("lastUpdated"),
      themeToggle: document.getElementById("themeToggle"),
      refreshBtn: document.getElementById("refreshBtn"),
      platformDetail: document.getElementById("platformDetail"),
      platformDetailBody: document.getElementById("platformDetailBody"),
      closeDetail: document.getElementById("closeDetail"),
      navItems: document.querySelectorAll(".nav-item"),
      views: document.querySelectorAll(".view"),
      settingsForm: document.getElementById("settingsForm"),
      settingsGithubToken: document.getElementById("settingsGithubToken"),
      settingsGithubOwners: document.getElementById("settingsGithubOwners"),
      settingsNugetPackages: document.getElementById("settingsNugetPackages"),
      settingsHFModels: document.getElementById("settingsHFModels"),
      settingsItchEnabled: document.getElementById("settingsItchEnabled"),
      settingsItchApiKey: document.getElementById("settingsItchApiKey"),
      settingsVsmarketplacePairs: document.getElementById("settingsVsmarketplacePairs"),
      settingsStatus: document.getElementById("settingsStatus"),
      settingsGithubEnabled: document.getElementById("settingsGithubEnabled"),
      settingsNugetEnabled: document.getElementById("settingsNugetEnabled"),
      settingsHFEnabled: document.getElementById("settingsHFEnabled"),
      settingsVsmarketplaceEnabled: document.getElementById("settingsVsmarketplaceEnabled"),
    };
  },

  iconFor(id) {
    const icons = {
      github:
        '<path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49 0-.24-.01-1.04-.01-1.88-2.78.62-3.37-1.21-3.37-1.21-.45-1.18-1.11-1.49-1.11-1.49-.9-.63.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.31.1-2.73 0 0 .84-.27 2.75 1.05a9.3 9.3 0 0 1 5 0c1.91-1.32 2.75-1.05 2.75-1.05.55 1.42.2 2.47.1 2.73.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.79-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.6.69.49A10.02 10.02 0 0 0 22 12.25C22 6.58 17.52 2 12 2z"/>',
      itch:
        '<path d="M4.32 3.64C3.53 4.1 2 5.94 2 6.4v1.13c0 .95.85 1.84 1.7 1.84.98 0 1.77-.83 1.77-1.83 0 1 .8 1.83 1.76 1.83.97 0 1.7-.83 1.7-1.83.06 1 .85 1.83 1.83 1.83s1.75-.83 1.75-1.83c0 1 .84 1.83 1.75 1.83s1.78-.83 1.78-1.83c0 1 .8 1.83 1.77 1.83.86 0 1.7-.9 1.7-1.84V6.4c0-.46-1.53-2.3-2.32-2.76-1.5-.24-3.5-.35-7.7-.35s-6.2.11-7.7.35zM3.7 9.55v6.42c0 1.87.06 2.05 1.02 2.6 1.65.94 6.14 1.32 7.28 1.32 1.14 0 5.63-.38 7.28-1.32.96-.55 1.02-.73 1.02-2.6V9.55c-.4.24-.83.4-1.3.4a2.75 2.75 0 0 1-1.77-.65 2.75 2.75 0 0 1-1.75.65c-.66 0-1.26-.25-1.75-.65-.49.4-1.1.65-1.76.65s-1.27-.25-1.76-.65a2.75 2.75 0 0 1-1.75.65 2.75 2.75 0 0 1-1.76-.65 2.75 2.75 0 0 1-1.77.65c-.47 0-.9-.16-1.3-.4zM9.4 13.02c1.05-.68 3.15-.68 4.2 0 .53.34 1.4 1.9 1.4 3.02 0 1.13-.02 1.16-1 1.4-.94.24-1.98.34-2.5.34s-1.56-.1-2.5-.34c-.98-.24-1-.27-1-1.4 0-1.12.87-2.68 1.4-3.02z"/>',
      nuget:
        '<path d="M12 2 3 6.5v11L12 22l9-4.5v-11L12 2zm0 2.24 6.66 3.34L12 10.9 5.34 7.58 12 4.24zM5 9.3l6 3v6.9l-6-3V9.3zm8 9.9v-6.9l6-3v6.9l-6 3z"/>',
      vscode:
        '<path d="M17 2.5 8.5 10 4 6.5 2 7.7v8.6L4 17.5l4.5-3.5L17 21.5l4-2V4.5l-4-2zM17 8.2v7.6L11 12l6-3.8z"/>',
      huggingface:
        '<path d="M12 2a10 10 0 1 0 .01 20A10 10 0 0 0 12 2zm-3.5 6.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm7 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zM12 18c-2.2 0-4.1-1.2-5-3h10c-.9 1.8-2.8 3-5 3z"/>',
    };
    return icons[id] || icons.github;
  },

  svgIcon(id, size = 20) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${this.iconFor(id)}</svg>`;
  },

  renderAll() {
    this.renderSummary();
    this.renderPlatformCards();
    this.renderTopProjects();
    this.renderCharts();
    this.updateLastUpdated();
  },

  renderSummary() {
  document.body.classList.toggle('is-provisional', !!STATE.isProvisional);
  const platforms = Object.values(STATE.platforms).filter((p) => !p.error && p.total != null);
  let total = STATE.snapshotTotal ?? Utils.sum(platforms.map((p) => p.total));
  if (STATE.snapshotTotal == null && STATE.github?.includeCloneTrafficInTotal) {
    total += Number(STATE.github.cloneTraffic || 0);
  }
  const hasHistory = (STATE.history?.length || 0) > 1;
  const weeklyDelta = Number.isFinite(STATE.weeklyDelta) ? STATE.weeklyDelta : 0;
  if (!this.els.totalDownloads.dataset.raw) {
    this.els.totalDownloads.dataset.raw = '0';
  }
  Utils.animateCount(this.els.totalDownloads, total);
  this.els.totalDelta.textContent = hasHistory
    ? `${Utils.formatDelta(weeklyDelta)}`
    : 'No history yet';
  if (hasHistory) this.els.totalDelta.textContent;
  this.els.totalDelta.className = `hero-delta ${Utils.trendClass(hasHistory ? weeklyDelta : 0)}`;

  const shares = Object.entries(STATE.platforms)
    .filter(([id, p]) => CONFIG.platforms[id] && !p.error && p.total > 0)
    .sort((a, b) => b[1].total - a[1].total);
  this.els.summaryCards.innerHTML = shares.length
    ? `<div class="share-bar">${shares
        .map(([id, p]) => `<span style="flex-grow:${p.total};background:${CONFIG.platforms[id].color}"></span>`)
        .join('')}</div>
      <ul class="share-legend">${shares
        .map(([id, p]) => `<li style="--accent:${CONFIG.platforms[id].color}">${CONFIG.platforms[id].label} <strong>${Utils.formatNumber(p.total)}</strong></li>`)
        .join('')}</ul>`
    : '';
},

renderSettings(remoteConfig) {
  if (!remoteConfig || !this.els.settingsForm) return;

  this.els.settingsGithubEnabled.checked = !!remoteConfig.github?.enabled;
  this.els.settingsGithubToken.value = remoteConfig.github?.token || "";
  this.els.settingsGithubOwners.value = (remoteConfig.github?.owners || []).join(", ");

  this.els.settingsNugetEnabled.checked = !!remoteConfig.nuget?.enabled;
  this.els.settingsNugetPackages.value = (remoteConfig.nuget?.packages || []).join(", ");

  this.els.settingsHFEnabled.checked = !!remoteConfig.huggingface?.enabled;
  this.els.settingsHFModels.value = (remoteConfig.huggingface?.models || []).join(", ");

  this.els.settingsItchEnabled.checked = !!remoteConfig.itch?.enabled;
  this.els.settingsItchApiKey.value = remoteConfig.itch?.apiKey || "";

  this.els.settingsVsmarketplaceEnabled.checked = !!remoteConfig.vsmarketplace?.enabled;
  this.els.settingsVsmarketplacePairs.value = (remoteConfig.vsmarketplace?.extensions || [])
    .map((s) => `${s.publisher}/${s.extension}`)
    .join(", ");
},

seriesFor(id) {
  return (STATE.history || [])
    .filter((entry) => !STATE.isProvisional || entry.timestamp <= STATE.lastFullSync)
    .map((entry) => entry.platforms?.[id])
    .filter((value) => value != null);
},

renderPlatformCards() {
  const html = Object.entries(STATE.platforms)
    .map(([id, p]) => {
      const meta = CONFIG.platforms[id];
      if (!meta) return '';

      const color = meta.color || '#666';
      const isGithub = id === 'github';
      const githubReleaseDownloads = Number(STATE.github?.releaseDownloads || 0);
      const githubPackageDownloads = Number(STATE.github?.packageDownloads || 0);
      const githubCloneTraffic = Number(STATE.github?.cloneTraffic || 0);
      const githubTotal = githubReleaseDownloads + githubPackageDownloads;

      return `
      <div class="card platform-card" data-platform="${id}" style="--accent:${color}">
        <div class="platform-card-head">
          <span class="platform-icon">${this.svgIcon(meta.icon)}</span>
          <span class="platform-name">${meta.label}</span>
        </div>

        ${isGithub
          ? `<div class="github-platform-body">
              <div class="github-platform-section">
                <span class="github-platform-label">Releases + packages:</span>
                <span class="github-platform-value mono">${Utils.formatNumber(githubTotal)}</span>
              </div>
              <div class="github-platform-section">
                <span class="github-platform-label">Clones of the last 14 days:</span>
                 <label class="github-toggle${STATE.isProvisional ? ' is-disabled' : ''}" title="${STATE.isProvisional ? 'Available when synchronization ends' : ''}">
                   <input type="checkbox" ${STATE.github?.includeCloneTrafficInTotal === true ? 'checked' : ''} ${STATE.isProvisional ? 'disabled' : ''} data-action="toggle-github-total" />
                 <span>Include in the total</span>
                 </label>
                <span class="github-platform-value mono">${Utils.formatNumber(githubCloneTraffic)}</span>
              </div>
              <div class="platform-card-trend ${Utils.trendClass(p.trendPct || 0)}">
                  ${Utils.formatTrend(p.trendPct || 0)} · ${Utils.formatDelta(p.today || 0)}
                </div>
            </div>`
          : `<div class="platform-card-value mono">
              ${p.error ? 'ERROR' : Utils.formatNumber(p.total)}
            </div>
            <div class="platform-card-trend ${Utils.trendClass(p.trendPct || 0)}">
              ${p.error
                ? 'Cannot connect'
                : `${Utils.formatTrend(p.trendPct || 0)} · ${Utils.formatDelta(p.today || 0)}`}
            </div>
            ${this.seriesFor(id).length > 1
              ? `<div class="sparkline-wrap"><canvas data-chart-key="spark-${id}"></canvas></div>`
              : ''}`}

        <div class="platform-card-foot">
          ${p.error
            ? p.error
            : `Synchronized at ${Utils.formatTimestamp(p.lastSync)}`}
        </div>
      </div>`;
    })
    .join('');

  this.els.platformCards.innerHTML = html;

  this.els.platformCards.querySelectorAll('.platform-card').forEach((card) => {
    const id = card.dataset.platform;
    const canvas = card.querySelector('canvas');
    const p = STATE.platforms[id];
    const meta = CONFIG.platforms[id];

    if (canvas) {
      Charts.renderSparkline(canvas, this.seriesFor(id), meta.color);
    }

    const checkbox = card.querySelector('[data-action="toggle-github-total"]');
    if (checkbox) {
      checkbox.addEventListener('change', (event) => {
        if (STATE.isProvisional) return;
        const checked = Boolean(event.target.checked);
        STATE.github = { ...(STATE.github || {}), includeCloneTrafficInTotal: checked };
        this.renderSummary();
      });
    }

    card.addEventListener('click', (event) => {
      if (event.target.closest('[data-action="toggle-github-total"], .github-toggle')) return;
      this.openPlatformDetail(id);
    });
  });
  },

  renderTopProjects() {
    const filter = STATE.projectPlatformFilter || [];
    const allPlatforms = Object.entries(STATE.platforms)
      .filter(([, platform]) => !platform.error && platform.total != null)
      .map(([platformId]) => platformId);
    const hasPlatformFilter = filter.length > 0 && filter.length < allPlatforms.length;
    const projectValue = (project, platformId) => {
      if (platformId === 'github' && project.github) {
        return (project.github.clones || 0) + (project.github.releasePackage || 0);
      }
      return Number(project.byPlatform?.[platformId] || 0);
    };
    const ranked = [...STATE.projects]
      .map((p) => {
        const isGithubRepo = p.github && typeof p.github.clones === 'number';
        const rankTotal = hasPlatformFilter
          ? filter.reduce((total, platformId) => total + projectValue(p, platformId), 0)
          : isGithubRepo
            ? (p.github.clones || 0) + (p.github.releasePackage || 0)
            : Utils.totalForProject(p);
        return { ...p, isGithubRepo, rankTotal };
      })
      .filter((p) => !hasPlatformFilter || p.rankTotal > 0)
      .sort((a, b) => b.rankTotal - a.rankTotal);

    this.els.topProjects.innerHTML = ranked
      .map((p, i) => {
        const githubParts = [];
        if (p.isGithubRepo) {
          if (p.github.clones > 0) {
            githubParts.push(`Clones of the last 14 days: ${Utils.formatNumber(p.github.clones)}`);
          }
          if (p.github.releasePackage > 0) {
            githubParts.push(`Releases + packages: ${Utils.formatNumber(p.github.releasePackage)}`);
          } 
          if (p.github.clones == 0 && p.github.releasePackage == 0) {
            githubParts.push(`No downloads recorded`);
          }
        }
          const breakdown = p.isGithubRepo
          ? `Github: ` + githubParts.join(' | ')
          : Object.entries(p.byPlatform)
            .filter(([platformId, value]) => value > 0 && (!hasPlatformFilter || filter.includes(platformId)))
              .sort((a, b) => b[1] - a[1])
              .slice(0, 3)
              .map(([platformId, value]) => `${CONFIG.platforms[platformId]?.label || platformId}: ${Utils.formatNumber(value)}`)
              .join(' · ');
        const displayName = p.name === "Itch.io" || p.name === "itch.io" ? "My Games" : p.name;
        const projectName = p.url
          ? `<a href="${Utils.escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">${Utils.escapeHtml(displayName)}</a>`
          : Utils.escapeHtml(displayName);
        const platformId = String(p.id).split('-')[0];
        const meta = CONFIG.platforms[platformId];
        const icon = meta
          ? `<span class="platform-icon" style="--accent:${meta.color}" role="img" aria-label="${meta.label}" title="${meta.label}">${this.svgIcon(meta.icon, 18)}</span>`
          : '<span></span>';
        return `
        <li class="ranked-row">
          <span class="ranked-index mono">${i + 1}</span>
          ${icon}
          <div class="ranked-body">
            <span class="ranked-name">${projectName}</span>
            <span class="ranked-meta text-secondary">${breakdown || 'No downloads recorded'}</span>
          </div>
          <span class="ranked-value mono">
            ${Utils.formatNumber(p.rankTotal)}
          </span>
        </li>`;
      })
      .join("");
  },

  renderCharts() {
    Charts.renderPlatformComparison(
      document.getElementById("chartPlatformComparison"),
      STATE.platforms
    );
    Charts.renderMonthlyEvolution(document.getElementById("chartMonthlyEvolution"), STATE.history);
  },

  openPlatformDetail(platformId) {
    const meta = CONFIG.platforms[platformId];
    const p = STATE.platforms[platformId];
    const projectRows = STATE.projects
      .filter((project) => (project.byPlatform[platformId] || 0) > 0)
      .sort((a, b) => (b.byPlatform[platformId] || 0) - (a.byPlatform[platformId] || 0))
      .map((project) => {
        const todayDelta = project.todayByPlatform?.[platformId] || 0;
        return `
          <div class="detail-project-row">
            <span>${project.name}</span>
            <span class="mono">
              ${Utils.formatNumber(project.byPlatform[platformId] || 0)}
              ${todayDelta !== 0
                ? `<span class="text-secondary ${Utils.trendClass(todayDelta)}"> (${Utils.formatDelta(todayDelta)})</span>`
                : ''}
            </span>
          </div>
        `;
      })
      .join('');

    this.els.platformDetailBody.innerHTML = `
      <div class="detail-head" style="--accent:${meta.color}">
        <span class="platform-icon large">${this.svgIcon(meta.icon, 32)}</span>
        <div>
          <h2>${meta.label}</h2>
          <p class="text-secondary">${meta.unit}</p>
        </div>
      </div>
      <div class="detail-stats">
        <div>
          <span class="stat-label">Total downloads</span>
          <span class="stat-value mono">${Utils.formatNumber(p.total)}</span>
        </div>
        <div>
          <span class="stat-label">Today</span>
          <span class="stat-value mono ${Utils.trendClass(p.today)}">${Utils.formatDelta(p.today)}</span>
        </div>
        <div>
          <span class="stat-label">Tendency</span>
          <span class="stat-value mono ${Utils.trendClass(p.trendPct)}">${Utils.formatTrend(p.trendPct)}</span>
        </div>
      </div>
      <h3>Downloads by Project</h3>
      <div class="chart-box tall"><canvas id="chartProjectBreakdown"></canvas></div>
      <div class="detail-project-list">${projectRows || '<p class="text-secondary">There are no projects on this platform.</p>'}</div>
    `;
    Charts.renderProjectBreakdown(
      document.getElementById("chartProjectBreakdown"),
      STATE.projects,
      platformId,
      meta.color
    );
    this.els.platformDetail.classList.add("open");
  },

  closePlatformDetail() {
    this.els.platformDetail.classList.remove("open");
  },

  updateLastUpdated() {
    if (!STATE.lastFullSync) {
      this.els.lastUpdated.textContent = "Unsynchronized";
      return;
    }
    this.els.lastUpdated.textContent = STATE.isProvisional
      ? `Showing snapshot: ${Utils.formatTimestamp(STATE.lastFullSync)}`
      : `Updated at ${Utils.formatTimestamp(STATE.lastFullSync)}`;
  },

  applyTheme(theme) {
    const resolved =
      theme === "auto"
        ? window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light"
        : theme;
    document.documentElement.setAttribute("data-theme", resolved);
    localStorage.setItem("sd_theme", theme);
    if (this.els.themeSelect) this.els.themeSelect.value = theme;
  },

  switchView(viewName) {
    const anchors = ["dashboard", "platforms", "projects"];
    this.els.navItems.forEach((n) => n.classList.toggle("active", n.dataset.view === viewName));

    if (anchors.includes(viewName)) {
      this.els.views.forEach((v) => v.classList.toggle("active", v.dataset.view === "dashboard"));
      if (viewName !== "dashboard") {
        document.getElementById(viewName)?.scrollIntoView({ behavior: "smooth" });
      } else {
        this.els.views[0]?.closest(".main")?.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    this.els.views.forEach((v) => v.classList.toggle("active", v.dataset.view === viewName));
  },

};

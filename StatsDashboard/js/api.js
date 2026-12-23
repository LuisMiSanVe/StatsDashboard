const Api = {
  async fetchGitHub(owner, repo) {
    const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/releases`);
    if (!res.ok) throw new Error(`GitHub API error: ${res.status}`);
    const releases = await res.json();
    let total = 0;
    for (const release of releases) {
      for (const asset of release.assets || []) {
        total += asset.download_count || 0;
      }
    }
    return total;
  },

  async fetchGitHubMetrics(owner) {
    try {
      const res = await fetch(`/api/github?owner=${encodeURIComponent(owner)}`);
      if (!res.ok) {
        throw new Error(`GitHub API error: ${res.status}`);
      }
      const data = await res.json();
      return {
        totalClones: Number(data.totalClones) || 0,
        totalUniqueClones: Number(data.totalUniqueClones) || 0,
        releaseDownloads: Number(data.releaseDownloads) || 0,
        packageDownloads: Number(data.packageDownloads) || 0,
        totalReleaseAndPackageDownloads: Number(data.totalReleaseAndPackageDownloads) || 0,
        repos: Array.isArray(data.repos) ? data.repos : [],
        error: null,
      };
    } catch (error) {
      return {
        totalClones: 0,
        totalUniqueClones: 0,
        releaseDownloads: 0,
        packageDownloads: 0,
        totalReleaseAndPackageDownloads: 0,
        repos: [],
        error: error.message,
      };
    }
  },

  async fetchNuGet(packageId) {
    const url = `https://api-v2v3search-0.nuget.org/query?q=packageid:${encodeURIComponent(packageId)}&prerelease=true`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`NuGet API error: ${res.status}`);
    const data = await res.json();
    const match = data.data?.find((p) => p.id.toLowerCase() === packageId.toLowerCase());
    return match ? match.totalDownloads : 0;
  },

  async fetchHuggingFace(modelId) {
    const res = await fetch(`https://huggingface.co/api/models/${modelId}?expand[]=downloadsAllTime`);
    if (!res.ok) throw new Error(`Hugging Face API error: ${res.status}`);
    const data = await res.json();
    return HuggingFaceUtils.resolveHuggingFaceDownloads(data);
  },

  async fetchItchAllGames() {
    const res = await fetch('/api/itch');
    if (!res.ok) throw new Error(`itch.io error: ${res.status}`);
    const data = await res.json();
    return data.total || 0;
  },

  async fetchVSMarketplace(publisher, extension) {
    const res = await fetch(
      `/api/vsmarketplace?publisher=${encodeURIComponent(publisher)}&extension=${encodeURIComponent(extension)}`
    );
    if (!res.ok) throw new Error(`VS Marketplace error: ${res.status}`);
    const data = await res.json();
    return data.installs || 0;
  },

  _emptyPlatform() {
    return {
      total: null,
      today: null,
      trendPct: null,
      lastSync: null,
      series: [],
      error: 'Not connected',
    };
  },

  displayNameForSource(platformId, source) {
    if (typeof source === 'string') return source;
    if (source && typeof source === 'object') {
      if (source.name) return source.name;
      if (source.displayName) return source.displayName;
      if (source.extension) return source.extension;
      if (source.packageId) return source.packageId;
      if (source.package) return source.package;
      if (source.repo) return source.repo;
      if (source.owner && source.repo) return `${source.owner}/${source.repo}`;
    }
    return platformId;
  },

  urlForSource(platformId, source) {
    if (platformId === 'github' && source?.owner && source?.repo) {
      return `https://github.com/${encodeURIComponent(source.owner)}/${encodeURIComponent(source.repo)}`;
    }
    if (platformId === 'nuget') {
      const packageId = typeof source === 'string' ? source : source?.packageId || source?.package;
      return packageId ? `https://www.nuget.org/packages/${encodeURIComponent(packageId)}` : null;
    }
    if (platformId === 'huggingface') {
      const modelId = typeof source === 'string' ? source : source?.modelId || source?.model;
      return modelId
        ? `https://huggingface.co/${modelId.split('/').map(encodeURIComponent).join('/')}`
        : null;
    }
    if (platformId === 'vsmarketplace' && source?.publisher && source?.extension) {
      return `https://marketplace.visualstudio.com/items?itemName=${encodeURIComponent(`${source.publisher}.${source.extension}`)}`;
    }
    if (platformId === 'itch') return 'https://itch.io/my-games';
    return null;
  },

  buildProjectsFromSources() {
    const projects = [];
    const addProject = (platformId, source) => {
      const name = this.displayNameForSource(platformId, source);
      const id = `${platformId}-${name}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      projects.push({
        id,
        name,
        url: this.urlForSource(platformId, source),
        byPlatform: {},
      });
    };

    const { sources } = CONFIG;
    if (sources.enabled?.github) {
      sources.github?.forEach((source) => {
        if (source.repo) addProject('github', source);
      });
    }
    if (sources.enabled?.nuget) {
      sources.nuget?.forEach((source) => addProject('nuget', source));
    }
    if (sources.enabled?.huggingface) {
      sources.huggingface?.forEach((source) => addProject('huggingface', source));
    }
    if (sources.enabled?.itch) addProject('itch', { name: 'itch.io' });
    if (sources.enabled?.vsmarketplace) {
      sources.vsmarketplace?.forEach((source) => addProject('vsmarketplace', source));
    }
    return projects;
  },

  applyPlatformValue(platformId, source, value) {
    const name = this.displayNameForSource(platformId, source);
    const id = `${platformId}-${name}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    let project = STATE.projects.find((item) => item.id === id);
    if (!project) {
      project = { id, name, url: this.urlForSource(platformId, source), byPlatform: {} };
      STATE.projects.push(project);
    } else if (!project.url) {
      project.url = this.urlForSource(platformId, source);
    }
    project.byPlatform[platformId] = value || 0;
  },

  applyPlatformValues(platformId, sources, values) {
    if (!Array.isArray(sources) || !Array.isArray(values)) return;
    sources.forEach((source, index) => this.applyPlatformValue(platformId, source, values[index] || 0));
  },

  async loadHistory() {
    try {
      const res = await fetch('/api/history');
      if (!res.ok) throw new Error(`History error: ${res.status}`);
      const data = await res.json();
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.warn('[StatsDashboard] History load error:', error.message);
      return [];
    }
  },

  async deleteSnapshot(timestamp) {
    const res = await fetch(`/api/history?timestamp=${encodeURIComponent(timestamp)}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(`History delete error: ${res.status}`);
    return res.json();
  },

  async loadLastSnapshot() {
    const history = await this.loadHistory();
    return history.length ? history[history.length - 1] : null;
  },

  async saveSnapshot(snapshot) {
    try {
      const res = await fetch('/api/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(snapshot),
      });
      if (!res.ok) throw new Error(`History save error: ${res.status}`);
      const data = await res.json();
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.warn('[StatsDashboard] History snapshot save error:', error.message);
      return [];
    }
  },

  async refreshAll() {
    STATE.snapshotTotal = null;
    STATE.projectPlatformFilter = [];
    const history = await this.loadHistory();
    STATE.history = history;
    STATE.projects = this.buildProjectsFromSources();
    STATE.recentChanges = [];
    STATE.monthly = [];

    const { sources } = CONFIG;

    STATE.platforms = {};
    for (const id of Object.keys(CONFIG.platforms)) {
      if (!sources.enabled?.[id]) continue;
      STATE.platforms[id] = this._emptyPlatform();
    }

    try {
      if (sources.enabled.github && sources.github.length) {
        const ownerSources = sources.github.filter((s) => s.owner);
        const repoSources = sources.github.filter((s) => !s.owner);
        const ownerTotals = [];
        const ownerRepoSummaries = [];
        let totalReleaseDownloads = 0;
        let totalPackageDownloads = 0;
        let totalCloneTraffic = 0;

        for (const source of ownerSources) {
          const summary = await this.fetchGitHubMetrics(source.owner);
          const ownerReleasePackageTotal =
            Number(summary.totalReleaseAndPackageDownloads || 0) ||
            Number(summary.releaseDownloads || 0) + Number(summary.packageDownloads || 0);

          ownerTotals.push(ownerReleasePackageTotal);
          totalReleaseDownloads += Number(summary.releaseDownloads || 0);
          totalPackageDownloads += Number(summary.packageDownloads || 0);
          totalCloneTraffic += Number(summary.totalClones || 0);
          if (Array.isArray(summary.repos)) {
            ownerRepoSummaries.push(
              ...summary.repos.map((repo) => ({ ...repo, owner: source.owner }))
            );
          }
        }

        const repoTotals = await Promise.all(
          repoSources.map((s) => this.fetchGitHub(s.owner, s.repo))
        );

        const totals = [...ownerTotals, ...repoTotals];
        STATE.platforms.github.total = Utils.sum(totals);
        STATE.platforms.github.error = null;
        STATE.platforms.github.lastSync = Date.now();
        this.applyPlatformValues('github', repoSources, repoTotals);
        STATE.github = {
          includeCloneTrafficInTotal: STATE.github?.includeCloneTrafficInTotal !== false,
          cloneTraffic: totalCloneTraffic,
          releaseDownloads: totalReleaseDownloads,
          packageDownloads: totalPackageDownloads,
          repos: ownerRepoSummaries,
        };

        if (Array.isArray(STATE.github.repos)) {
          STATE.github.repos.forEach((repo) => {
            const projectId = `github-${String(repo.name || '')}`
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/(^-|-$)/g, '');
            const existing = STATE.projects.find((p) => p.id === projectId);
            const releasePackageTotal = Number(repo.totalReleaseAndPackageDownloads || 0);
            const repoEntry = {
              id: projectId,
              name: String(repo.name || ''),
              url: repo.owner
                ? `https://github.com/${encodeURIComponent(repo.owner)}/${encodeURIComponent(repo.name)}`
                : null,
              byPlatform: { github: releasePackageTotal },
              github: {
                clones: Number(repo.totalClones || 0),
                releasePackage: releasePackageTotal,
              },
            };
            if (existing) {
              existing.byPlatform.github = releasePackageTotal;
              existing.github = repoEntry.github;
              existing.url = repoEntry.url;
            } else {
              STATE.projects.push(repoEntry);
            }
          });
        }
      }
    } catch (e) {
      STATE.platforms.github.error = e.message;
    }

    try {
      if (sources.enabled.nuget && sources.nuget.length) {
        const totals = await Promise.all(sources.nuget.map((id) => this.fetchNuGet(id)));
        STATE.platforms.nuget.total = Utils.sum(totals);
        STATE.platforms.nuget.error = null;
        STATE.platforms.nuget.lastSync = Date.now();
        this.applyPlatformValues('nuget', sources.nuget, totals);
      }
    } catch (e) {
      STATE.platforms.nuget.error = e.message;
    }

    try {
      if (sources.enabled.huggingface && sources.huggingface.length) {
        const totals = await Promise.all(
          sources.huggingface.map((id) => this.fetchHuggingFace(id))
        );
        STATE.platforms.huggingface.total = Utils.sum(totals);
        STATE.platforms.huggingface.error = null;
        STATE.platforms.huggingface.lastSync = Date.now();
        this.applyPlatformValues('huggingface', sources.huggingface, totals);
      }
    } catch (e) {
      STATE.platforms.huggingface.error = e.message;
    }

    try {
      if (sources.enabled.itch) {
        const total = await this.fetchItchAllGames();
        STATE.platforms.itch.total = total;
        STATE.platforms.itch.error = null;
        STATE.platforms.itch.lastSync = Date.now();
        this.applyPlatformValue('itch', { name: 'itch.io' }, total);
      }
    } catch (e) {
      STATE.platforms.itch.error = e.message;
    }

    try {
      if (sources.enabled.vsmarketplace && sources.vsmarketplace.length) {
        const totals = await Promise.all(
          sources.vsmarketplace.map((s) => this.fetchVSMarketplace(s.publisher, s.extension))
        );
        STATE.platforms.vsmarketplace.total = Utils.sum(totals);
        STATE.platforms.vsmarketplace.error = null;
        STATE.platforms.vsmarketplace.lastSync = Date.now();
        this.applyPlatformValues('vsmarketplace', sources.vsmarketplace, totals);
      }
    } catch (e) {
      STATE.platforms.vsmarketplace.error = e.message;
    }

    const currentTotal = Object.values(STATE.platforms).reduce(
      (sum, platform) => sum + (platform.total || 0),
      0
    );
    const snapshot = {
      timestamp: Date.now(),
      totalDownloads: currentTotal,
      platforms: Object.fromEntries(
        Object.entries(STATE.platforms).map(([id, platform]) => [id, platform.total || 0])
      ),
      projects: Object.fromEntries(
        STATE.projects.map((p) => [p.id, { ...p.byPlatform }])
      ),
      projectUrls: Object.fromEntries(
        STATE.projects.filter((p) => p.url).map((p) => [p.id, p.url])
      ),
      projectNames: Object.fromEntries(
        STATE.projects.map((p) => [p.id, p.name])
      ),
    };
    const persistedHistory = await this.saveSnapshot(snapshot);

    STATE.history =
      Array.isArray(persistedHistory) && persistedHistory.length
        ? persistedHistory
        : [...history, snapshot];

    const previousSnapshot =
      STATE.history.length > 1
        ? STATE.history[STATE.history.length - 2]
        : null;

    for (const [platformId, platform] of Object.entries(STATE.platforms)) {

      const current = platform.total || 0;
      const previous = previousSnapshot?.platforms?.[platformId] || 0;

      platform.today = current - previous;

      platform.trendPct =
        previous > 0
          ? ((current - previous) / previous) * 100
          : current > 0
            ? 100
            : 0;
    }
    for (const project of STATE.projects) {
      const previousProjectData = previousSnapshot?.projects?.[project.id] || {};
      project.todayByPlatform = {};
      for (const [platformId, value] of Object.entries(project.byPlatform)) {
        const previous = previousProjectData[platformId] || 0;
        project.todayByPlatform[platformId] = value - previous;
      }
    }
    STATE.weeklyDelta = (() => {
      const previous = STATE.history[STATE.history.length - 2];
      if (!previous) return 0;
      return snapshot.totalDownloads - previous.totalDownloads;
    })();
    STATE.monthly = STATE.history.map((entry) => entry.totalDownloads || 0);
    STATE.recentChanges = STATE.history.slice(-5).map((entry, index, all) => {
      const previous = all[index - 1];
      return {
        platform: 'global',
        delta: previous ? (entry.totalDownloads || 0) - (previous.totalDownloads || 0) : 0,
        label: 'Synchronization',
        time: entry.timestamp,
      };
    }).reverse();
    STATE.lastFullSync = Date.now();
    return STATE;
  },
};
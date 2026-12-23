const CONFIG = {
  appName: "StatsDashboard",
  refreshIntervalMinutes: 10,
  defaultTheme: "dark",
  defaultPeriod: "30d",

  sources: {
    github: [],
    nuget: [],
    huggingface: [],
    itch: { enabled: false },
    vsmarketplace: [],
    enabled: { github: false, nuget: false, huggingface: false, itch: false, vsmarketplace: false },
  },

  useRealData: true,

  platforms: {
    github: {
      id: "github",
      label: "GitHub",
      get color() {
        return getComputedStyle(document.documentElement).getPropertyValue("--github").trim() || "#cbd5e1";
      },
      icon: "github",
      unit: "clones/releases downloads",
    },
    itch: {
      id: "itch",
      label: "Itch.io",
      color: "#fa5c5c",
      icon: "itch",
      unit: "downloads",
    },
    nuget: {
      id: "nuget",
      label: "NuGet",
      color: "#3b82f6",
      icon: "nuget",
      unit: "packages installed",
    },
    vsmarketplace: {
      id: "vsmarketplace",
      label: "VS Marketplace",
      color: "#8b5cf6",
      icon: "vscode",
      unit: "installed",
    },
    huggingface: {
      id: "huggingface",
      label: "Hugging Face",
      color: "#f59e0b",
      icon: "huggingface",
      unit: "model downloads",
    },
  },
};

function generateSeries(points, base, volatility, growth) {
  const series = [];
  let value = base;
  for (let i = 0; i < points; i++) {
    value = Math.max(0, value + growth + (Math.random() - 0.5) * volatility);
    series.push(Math.round(value));
  }
  return series;
}

const STATE = {
  theme: localStorage.getItem("sd_theme") || CONFIG.defaultTheme,
  period: CONFIG.defaultPeriod,
  refreshMinutes: Number(localStorage.getItem("sd_refresh")) || CONFIG.refreshIntervalMinutes,
  platforms: {},
  projects: [],
  recentChanges: [],
  monthly: [],
  history: [],
  projectPlatformFilter: [],
  weeklyDelta: 0,
  lastFullSync: null,
  isProvisional: false,
  github: {
    includeCloneTrafficInTotal: false,
    cloneTraffic: 0,
    releaseDownloads: 0,
    packageDownloads: 0,
  },
};

async function loadRemoteConfig() {
  try {
    const res = await fetch("/api/config");
    if (!res.ok) throw new Error(`Config error: ${res.status}`);
    const remote = await res.json();
    CONFIG.sources.github = (remote.github?.owners || []).map((owner) => ({ owner }));
    CONFIG.sources.nuget = remote.nuget?.packages || [];
    CONFIG.sources.huggingface = remote.huggingface?.models || [];
    CONFIG.sources.itch = { enabled: !!remote.itch?.enabled };
    CONFIG.sources.vsmarketplace = remote.vsmarketplace?.extensions || [];
    CONFIG.sources.enabled = {
      github: !!remote.github?.enabled,
      nuget: !!remote.nuget?.enabled,
      huggingface: !!remote.huggingface?.enabled,
      itch: !!remote.itch?.enabled,
      vsmarketplace: !!remote.vsmarketplace?.enabled,
    };
    CONFIG.raw = remote;
    CONFIG.remoteConfigError = null;
    return remote;
  } catch (error) {
    console.error("[StatsDashboard] Settings load error:", error.message);
    CONFIG.remoteConfigError = error.message;
    return null;
  }
}
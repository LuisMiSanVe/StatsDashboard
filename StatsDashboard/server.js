const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");
const { readHistory, appendSnapshot, deleteSnapshot } = require("./shared/statsStore");
const { readConfig, writeConfig } = require("./shared/configStore");
const { extractCloneStats } = require("./shared/github");

const PORT = 8081;
const HISTORY_FILE = path.join(__dirname, "data", "history.json");
const CONFIG_FILE = path.join(__dirname, "data", "config.json");

const MIME_TYPES = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "application/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function httpsGetJson(url, headers = {}) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers }, (res) => {
        let body = "";
        res.on("data", (chunk) => (body += chunk));
        res.on("end", () => {
          if (res.statusCode && res.statusCode >= 400) {
            reject(new Error(`GitHub API error ${res.statusCode}: ${body.slice(0, 200)}`));
            return;
          }

          try {
            resolve(JSON.parse(body));
          } catch (e) {
            reject(new Error(`No valid response of ${url}: ${e.message}`));
          }
        });
      })
      .on("error", reject);
  });
}

function httpsPostJson(url, payload) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(payload);
    const { hostname, pathname } = new URL(url);
    const req = https.request(
      {
        hostname,
        path: pathname,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json;api-version=3.0-preview.1",
          "Content-Length": Buffer.byteLength(data),
        },
      },
      (res) => {
        let body = "";
        res.on("data", (chunk) => (body += chunk));
        res.on("end", () => {
          try {
            resolve(JSON.parse(body));
          } catch (e) {
            reject(new Error(`No valid response of ${url}: ${e.message}`));
          }
        });
      }
    );
    req.on("error", reject);
    req.write(data);
    req.end();
  });
}

async function handleItch(res) {
  const config = readConfig(CONFIG_FILE);
  if (!config.itch.enabled || !config.itch.apiKey) {
    sendJson(res, 200, { total: 0, games: 0 });
    return;
  }
  try {
    const data = await httpsGetJson(`https://itch.io/api/1/${config.itch.apiKey}/my-games`);
    const total = (data.games || []).reduce((sum, g) => sum + (g.downloads_count || 0), 0);
    sendJson(res, 200, { total, games: data.games?.length || 0 });
  } catch (err) {
    sendJson(res, 500, { error: err.message });
  }
}

async function handleVsMarketplace(res, query) {
  const config = readConfig(CONFIG_FILE);
  if (!config.vsmarketplace.enabled) {
    sendJson(res, 200, { installs: 0, displayName: null });
    return;
  }
  const fallback = config.vsmarketplace.extensions[0] || {};
  const publisher = query.get("publisher") || fallback.publisher;
  const extension = query.get("extension") || fallback.extension;
  if (!publisher || !extension) {
    sendJson(res, 200, { installs: 0, displayName: null });
    return;
  }
  try {
    const body = {
      filters: [{ criteria: [{ filterType: 7, value: `${publisher}.${extension}` }] }],
      flags: 914,
    };
    const data = await httpsPostJson(
      "https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery",
      body
    );
    const ext = data.results?.[0]?.extensions?.[0];
    const installStat = ext?.statistics?.find((s) => s.statisticName === "install");
    sendJson(res, 200, {
      installs: installStat ? Math.round(installStat.value) : 0,
      displayName: ext?.displayName || null,
    });
  } catch (err) {
    sendJson(res, 500, { error: err.message });
  }
}

function githubHeaders(config) {
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "StatsDashboard",
  };
  if (config.github.token) {
    headers.Authorization = `Bearer ${config.github.token}`;
  }
  return headers;
}

async function handleGithub(res, query) {
  const config = readConfig(CONFIG_FILE);
  if (!config.github.enabled) {
    sendJson(res, 200, {
      owner: null, totalClones: 0, totalUniqueClones: 0,
      releaseDownloads: 0, packageDownloads: 0,
      totalReleaseAndPackageDownloads: 0, repos: [],
    });
    return;
  }
  const owner = query.get("owner") || config.github.owners[0];
  if (!owner) {
    sendJson(res, 200, {
      owner: null, totalClones: 0, totalUniqueClones: 0,
      releaseDownloads: 0, packageDownloads: 0,
      totalReleaseAndPackageDownloads: 0, repos: [],
    });
    return;
  }
  const headers = githubHeaders(config);
  try {
    const repos = await httpsGetJson(
      `https://api.github.com/users/${owner}/repos?per_page=100&type=public`,
      headers
    );

    const repoSummaries = [];
    let totalClones = 0;
    let totalUniqueClones = 0;
    let releaseDownloads = 0;
    let packageDownloads = 0;

    for (const repo of Array.isArray(repos) ? repos : []) {
      let repoReleaseDownloads = 0;
      let repoPackageDownloads = 0;
      let repoTotalClones = 0;
      let repoTotalUniqueClones = 0;
      let repoError = null;

      try {
        const payload = await httpsGetJson(
          `https://api.github.com/repos/${owner}/${repo.name}/traffic/clones`,
          headers
        );
        const stats = extractCloneStats(payload);
        repoTotalClones = stats.totalClones;
        repoTotalUniqueClones = stats.totalUniqueClones;
      } catch (error) {
        repoError = error.message;
      }

      try {
        const releases = await httpsGetJson(
          `https://api.github.com/repos/${owner}/${repo.name}/releases`,
          headers
        );
        repoReleaseDownloads = (Array.isArray(releases) ? releases : []).reduce((sum, release) => {
          const releaseDownloads = Number(release?.download_count || 0);
          const assetDownloads = (release?.assets || []).reduce((assetSum, asset) => assetSum + Number(asset?.download_count || 0), 0);
          return sum + releaseDownloads + assetDownloads;
        }, 0);
      } catch (_) {}

      try {
        const packages = await httpsGetJson(
          `https://api.github.com/users/${owner}/packages?package_type=container`,
          headers
        );
        const packageList = Array.isArray(packages) ? packages : [];
        for (const pkg of packageList) {
          if (pkg?.name !== repo.name) continue;
          const versions = await httpsGetJson(
            `https://api.github.com/users/${owner}/packages/container/${pkg.name}/versions`,
            headers
          );
          repoPackageDownloads += (Array.isArray(versions) ? versions : []).reduce((sum, version) => sum + Number(version?.download_count || version?.downloads || 0), 0);
        }
      } catch (_) {}

      totalClones += repoTotalClones;
      totalUniqueClones += repoTotalUniqueClones;
      releaseDownloads += repoReleaseDownloads;
      packageDownloads += repoPackageDownloads;

      repoSummaries.push({
        name: repo.name,
        totalClones: repoTotalClones,
        totalUniqueClones: repoTotalUniqueClones,
        releaseDownloads: repoReleaseDownloads,
        packageDownloads: repoPackageDownloads,
        totalReleaseAndPackageDownloads: repoReleaseDownloads + repoPackageDownloads,
        error: repoError,
      });
    }

    sendJson(res, 200, {
      owner,
      totalClones,
      totalUniqueClones,
      releaseDownloads,
      packageDownloads,
      totalReleaseAndPackageDownloads: releaseDownloads + packageDownloads,
      repos: repoSummaries,
    });
  } catch (error) {
    sendJson(res, 500, { error: error.message });
  }
}

function handleConfig(req, res) {
  if (req.method === "GET") {
    sendJson(res, 200, readConfig(CONFIG_FILE));
    return;
  }

  if (req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        const payload = JSON.parse(body || "{}");
        const saved = writeConfig(CONFIG_FILE, payload);
        sendJson(res, 200, saved);
      } catch (error) {
        sendJson(res, 400, { error: error.message });
      }
    });
    return;
  }

  sendJson(res, 405, { error: "Method not allowed" });
}

function sendJson(res, status, obj) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(obj));
}

function handleHistory(req, res) {
  if (req.method === "GET") {
    const history = readHistory(HISTORY_FILE);
    sendJson(res, 200, history);
    return;
  }

  if (req.method === "DELETE") {
    const timestamp = Number(new URL(req.url, "http://localhost").searchParams.get("timestamp"));
    if (!timestamp) return sendJson(res, 400, { error: "Missing timestamp" });
    try {
      sendJson(res, 200, deleteSnapshot(HISTORY_FILE, timestamp));
    } catch (error) {
      sendJson(res, 500, { error: error.message });
    }
    return;
  }

  if (req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      try {
        const payload = JSON.parse(body || "{}");
        const history = appendSnapshot(HISTORY_FILE, payload, 60);
        sendJson(res, 200, history);
      } catch (error) {
        sendJson(res, 400, { error: error.message });
      }
    });
    return;
  }

  sendJson(res, 405, { error: "Method not allowed" });
}

function serveStatic(req, res, pathname) {
  let filePath = path.join(
    __dirname,
    pathname === "/" ? "index.html" : decodeURIComponent(pathname)
  );
  const rootDir = path.resolve(__dirname);
  if (
    filePath.indexOf("\0") !== -1 ||
    (filePath !== rootDir && !filePath.startsWith(rootDir + path.sep))
  ) {
    filePath = path.join(rootDir, ".jsspector-nonexistent-path");
  }
  const ext = path.extname(filePath);

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("404 — file not found");
      return;
    }
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  if (url.pathname === "/api/itch") return handleItch(res);
  if (url.pathname === "/api/vsmarketplace") return handleVsMarketplace(res, url.searchParams);
  if (url.pathname === "/api/github") return handleGithub(res, url.searchParams);
  if (url.pathname === "/api/history") return handleHistory(req, res);
  if (url.pathname === "/api/config") return handleConfig(req, res);

  return serveStatic(req, res, url.pathname);
});

server.listen(PORT, () => {
  console.log(`StatsDashboard running in http://localhost:${PORT}`);
});

const fs = require("fs");
const path = require("path");

function ensureFile(filePath, initialValue = []) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(initialValue, null, 2));
  }
}

function readHistory(filePath) {
  ensureFile(filePath, []);
  try {
    const raw = fs.readFileSync(filePath, "utf8").trim();
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function appendSnapshot(filePath, snapshot, maxItems = 60) {
  ensureFile(filePath, []);
  const history = readHistory(filePath);
  const last = history[history.length - 1];
  const currentSignature = JSON.stringify({
    totalDownloads: snapshot.totalDownloads,
    platforms: snapshot.platforms || {},
  });
  const lastSignature = last
    ? JSON.stringify({
        totalDownloads: last.totalDownloads,
        platforms: last.platforms || {},
      })
    : null;

  if (lastSignature && lastSignature === currentSignature) {
    return history;
  }

  history.push(snapshot);
  if (history.length > maxItems) {
    history.splice(0, history.length - maxItems);
  }
  fs.writeFileSync(filePath, JSON.stringify(history, null, 2));
  return history;
}

function deleteSnapshot(filePath, timestamp) {
  const history = readHistory(filePath);
  const remaining = history.filter((entry) => entry.timestamp !== timestamp);
  if (remaining.length !== history.length) {
    fs.writeFileSync(filePath, JSON.stringify(remaining, null, 2));
  }
  return remaining;
}

module.exports = {
  deleteSnapshot,
  readHistory,
  appendSnapshot,
};

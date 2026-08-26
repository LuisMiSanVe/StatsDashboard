const fs = require("fs");
const path = require("path");

const EMPTY_CONFIG = {
  github: { token: "", owners: [] },
  nuget: { packages: [] },
  huggingface: { models: [] },
  itch: { enabled: false, apiKey: "" },
  vsmarketplace: [],
};

function ensureDir(filePath) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function normalize(config) {
  config = config || {};
  return {
    github: {
      enabled: typeof config.github?.enabled === "boolean" ? config.github.enabled : false,
      token: typeof config.github?.token === "string" ? config.github.token : "",
      owners: Array.isArray(config.github?.owners) ? config.github.owners : [],
    },
    nuget: {
      enabled: typeof config.nuget?.enabled === "boolean" ? config.nuget.enabled : false,
      packages: Array.isArray(config.nuget?.packages) ? config.nuget.packages : [],
    },
    huggingface: {
      enabled: typeof config.huggingface?.enabled === "boolean" ? config.huggingface.enabled : false,
      models: Array.isArray(config.huggingface?.models) ? config.huggingface.models : [],
    },
    itch: {
      enabled: typeof config.itch?.enabled === "boolean" ? config.itch.enabled : false,
      apiKey: typeof config.itch?.apiKey === "string" ? config.itch.apiKey : "",
    },
    vsmarketplace: {
      enabled: typeof config.vsmarketplace?.enabled === "boolean" ? config.vsmarketplace.enabled : false,
      extensions: Array.isArray(config.vsmarketplace?.extensions) ? config.vsmarketplace.extensions : [],
    },
  };
}

function readConfig(filePath) {
  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    return normalize(JSON.parse(raw));
  } catch (error) {
    return normalize({});
  }
}

function writeConfig(filePath, config) {
  ensureDir(filePath);
  const normalized = normalize(config);
  fs.writeFileSync(filePath, JSON.stringify(normalized, null, 2), "utf-8");
  return normalized;
}

module.exports = { readConfig, writeConfig };
"use strict";

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const DEFAULT_DATA_DIR = path.join(__dirname, "..", "data");

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true, mode: 0o700 });
  }
}

function getMasterKey(dataDir = DEFAULT_DATA_DIR) {
  if (process.env.APP_ENCRYPTION_KEY) {
    return crypto.createHash("sha256").update(process.env.APP_ENCRYPTION_KEY).digest();
  }
  ensureDir(dataDir);
  const keyPath = path.join(dataDir, ".master.key");
  if (fs.existsSync(keyPath)) {
    const raw = fs.readFileSync(keyPath, "utf8").trim();
    const buf = Buffer.from(raw, "hex");
    if (buf.length === 32) return buf;
  }
  const newKey = crypto.randomBytes(32);
  fs.writeFileSync(keyPath, newKey.toString("hex"), { mode: 0o600 });
  return newKey;
}

function encryptJson(value, dataDir = DEFAULT_DATA_DIR) {
  const key = getMasterKey(dataDir);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const plaintext = Buffer.from(JSON.stringify(value), "utf8");
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return JSON.stringify({
    v: 1,
    iv: iv.toString("hex"),
    tag: authTag.toString("hex"),
    data: encrypted.toString("hex")
  });
}

function decryptJson(rawContent, dataDir = DEFAULT_DATA_DIR) {
  const parsed = JSON.parse(rawContent);
  if (!parsed || parsed.v !== 1) {
    throw new Error("Unsupported encrypted payload version.");
  }
  const key = getMasterKey(dataDir);
  const iv = Buffer.from(parsed.iv, "hex");
  const tag = Buffer.from(parsed.tag, "hex");
  const data = Buffer.from(parsed.data, "hex");
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  const decrypted = Buffer.concat([decipher.update(data), decipher.final()]);
  return JSON.parse(decrypted.toString("utf8"));
}

function loadConfig(dataDir = DEFAULT_DATA_DIR) {
  const configPath = path.join(dataDir, "config.enc");
  if (fs.existsSync(configPath)) {
    try {
      return decryptJson(fs.readFileSync(configPath, "utf8"), dataDir);
    } catch {
      return {};
    }
  }
  // Optional fallback to environment variables if provided
  return {
    senderNumber: process.env.WHATSAPP_SENDER_NUMBER || "",
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || "",
    wabaId: process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || "",
    accessToken: process.env.WHATSAPP_ACCESS_TOKEN || "",
    verifiedName: ""
  };
}

function saveConfig(config, dataDir = DEFAULT_DATA_DIR) {
  ensureDir(dataDir);
  const configPath = path.join(dataDir, "config.enc");
  const encrypted = encryptJson(config, dataDir);
  fs.writeFileSync(configPath, encrypted, { mode: 0o600 });
}

function maskPhone(phone) {
  const str = String(phone || "");
  if (str.length <= 6) return "••••";
  return `${str.slice(0, 3)}••••${str.slice(-4)}`;
}

function appendAuditEntry(entry, dataDir = DEFAULT_DATA_DIR) {
  ensureDir(dataDir);
  const auditPath = path.join(dataDir, "audit.enc");
  let entries = [];
  if (fs.existsSync(auditPath)) {
    try {
      entries = decryptJson(fs.readFileSync(auditPath, "utf8"), dataDir);
      if (!Array.isArray(entries)) entries = [];
    } catch {
      entries = [];
    }
  }
  entries.push({
    ...entry,
    recipientMasked: maskPhone(entry.recipientPhone),
    recipientPhone: undefined,
    timestamp: new Date().toISOString()
  });
  // Keep only the latest 500 encrypted audit entries
  if (entries.length > 500) {
    entries = entries.slice(-500);
  }
  fs.writeFileSync(auditPath, encryptJson(entries, dataDir), { mode: 0o600 });
}

module.exports = {
  encryptJson,
  decryptJson,
  loadConfig,
  saveConfig,
  appendAuditEntry
};

"use strict";

const crypto = require("crypto");
const path = require("path");
const express = require("express");
const multer = require("multer");

const { normalizeAndValidatePhone } = require("./phoneValidator");
const { parseStudentExcel, createSampleWorkbookBuffer } = require("./excelParser");
const { appendAuditEntry } = require("./cryptoStore");
const { WhatsAppWebManager } = require("./whatsappClient");

function applyPlaceholders(text, studentName) {
  return String(text || "").replace(/\{StudentName\}/gi, studentName || "Student");
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  for (const part of String(cookieHeader).split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

function createApp(options = {}) {
  const dataDir = options.dataDir || path.join(__dirname, "..", "data");
  const sendDelayMs = typeof options.sendDelayMs === "number" ? options.sendDelayMs : 850;
  const injectedManager = options.whatsappManager || null;
  const sessionManagers = new Map();

  function getSessionContext(req, res) {
    if (injectedManager) {
      return { sid: "default", waManager: injectedManager, sessionDataDir: dataDir };
    }

    const cookies = parseCookies(req.headers.cookie);
    let sid = cookies.cc_sid;
    if (!sid || !/^[a-f0-9]{32}$/.test(sid)) {
      sid = crypto.randomBytes(16).toString("hex");
      const cookieParts = [
        `cc_sid=${sid}`,
        "Path=/",
        "HttpOnly",
        "SameSite=Lax",
        "Max-Age=2592000"
      ];
      if (req.secure) cookieParts.push("Secure");
      res.append("Set-Cookie", cookieParts.join("; "));
    }

    const sessionDataDir = path.join(dataDir, "sessions", sid);
    let waManager = sessionManagers.get(sid);
    if (!waManager) {
      waManager = new WhatsAppWebManager({ dataDir: sessionDataDir });
      sessionManagers.set(sid, waManager);
    }
    return { sid, waManager, sessionDataDir };
  }

  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'"
    );
    next();
  });

  app.use(express.json({ limit: "1mb" }));

  const ALLOWED_EXTS = new Set([".xlsx", ".xls", ".csv", ".ods", ".txt"]);

  // Keep uploaded files in memory only; never persist raw student spreadsheets on disk
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      const ext = path.extname(file.originalname || "").toLowerCase();
      if (!ALLOWED_EXTS.has(ext)) {
        return cb(new Error("Supported files: .xlsx, .xls, .csv, .ods, or .txt"));
      }
      cb(null, true);
    }
  });

  app.get("/api/health", (req, res) => {
    res.json({ ok: true });
  });

  app.get("/api/sample-excel", (req, res) => {
    const buffer = createSampleWorkbookBuffer();
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader("Content-Disposition", 'attachment; filename="students-sample.xlsx"');
    res.send(buffer);
  });

  app.post("/api/students/upload", (req, res) => {
    upload.single("file")(req, res, (err) => {
      if (err) {
        return res.status(400).json({ error: err.message || "File upload failed." });
      }
      if (!req.file) {
        return res.status(400).json({ error: "Please attach an Excel (.xlsx or .xls) file." });
      }

      try {
        const defaultCountryCode =
          typeof req.body.defaultCountryCode === "string" ? req.body.defaultCountryCode : "+91";
        const students = parseStudentExcel(
          req.file.buffer,
          defaultCountryCode,
          req.file.originalname
        );
        return res.json({ students });
      } catch (parseErr) {
        return res.status(400).json({ error: parseErr.message || "Could not parse Excel file." });
      }
    });
  });

  app.post("/api/students/validate", (req, res) => {
    const { students, defaultCountryCode = "+91" } = req.body || {};
    if (!Array.isArray(students)) {
      return res.status(400).json({ error: "Invalid students payload." });
    }

    const validated = students.map((s, idx) => {
      const name = String((s && s.name) || "").trim();
      const rawPhone = String((s && s.rawPhone) || "").trim();
      const check = normalizeAndValidatePhone(rawPhone, defaultCountryCode);
      const hasName = name.length > 0;
      return {
        id: (s && s.id) || `student-${idx + 1}`,
        name: hasName ? name : `Student ${idx + 1}`,
        rawPhone,
        normalizedPhone: check.normalizedPhone,
        valid: hasName && check.valid,
        reason: !hasName ? "Missing student name" : check.reason
      };
    });

    res.json({ students: validated });
  });

  // WhatsApp Web direct connection endpoints (isolated per browser session)
  app.get("/api/whatsapp/status", (req, res) => {
    const { waManager } = getSessionContext(req, res);
    if (waManager.hasSavedSession() && waManager.getStatus().status === "disconnected") {
      waManager.connect().catch(() => {});
    }
    res.json(waManager.getStatus());
  });

  app.post("/api/whatsapp/connect", async (req, res) => {
    const { waManager } = getSessionContext(req, res);
    try {
      const status = await waManager.connect();
      res.json(status);
    } catch (err) {
      res.status(500).json({ error: err.message || "Could not start WhatsApp Web." });
    }
  });

  app.post("/api/whatsapp/logout", async (req, res) => {
    const { waManager } = getSessionContext(req, res);
    try {
      const status = await waManager.logout();
      res.json(status);
    } catch (err) {
      res.status(500).json({ error: err.message || "Could not disconnect WhatsApp Web." });
    }
  });

  const mediaUpload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 16 * 1024 * 1024 }
  });

  app.post("/api/messages/send", mediaUpload.single("attachment"), async (req, res) => {
    const { waManager, sessionDataDir } = getSessionContext(req, res);
    const waStatus = waManager.getStatus();
    if (!waStatus.connected) {
      return res.status(400).json({
        error: "WhatsApp Web is not connected. Click 'Connect WhatsApp Web' and scan the QR code first."
      });
    }

    const body = req.body || {};
    const messageTemplate = String(body.messageTemplate || "");
    const consentConfirmed =
      body.consentConfirmed === true || body.consentConfirmed === "true";

    let recipients = body.recipients;
    if (typeof recipients === "string") {
      try {
        recipients = JSON.parse(recipients);
      } catch {
        recipients = [];
      }
    }

    const attachment = req.file
      ? {
          buffer: req.file.buffer,
          mimetype: req.file.mimetype,
          originalname: req.file.originalname
        }
      : null;

    if (!consentConfirmed) {
      return res.status(400).json({
        error: "Consent confirmation is required before sending WhatsApp messages."
      });
    }

    if (!Array.isArray(recipients) || recipients.length === 0) {
      return res.status(400).json({ error: "No valid recipients selected." });
    }

    if (!attachment && !messageTemplate.trim()) {
      return res.status(400).json({ error: "Enter a message or attach a file, image, or video." });
    }

    res.setHeader("Content-Type", "application/x-ndjson; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");

    const writeEvent = (obj) => {
      if (!res.writableEnded) {
        res.write(`${JSON.stringify(obj)}\n`);
      }
    };

    let sent = 0;
    let failed = 0;

    for (let i = 0; i < recipients.length; i += 1) {
      const rec = recipients[i] || {};
      const id = rec.id || `row-${i + 1}`;
      const name = String(rec.name || "Student").trim();
      const phoneCheck = normalizeAndValidatePhone(rec.phone, "");

      if (!phoneCheck.valid) {
        failed += 1;
        writeEvent({
          type: "progress",
          id,
          status: "failed",
          detail: phoneCheck.reason || "Invalid phone number"
        });
        continue;
      }

      writeEvent({ type: "progress", id, status: "sending", detail: "" });

      const personalizedText = applyPlaceholders(messageTemplate, name);

      try {
        const result = await waManager.sendMessage({
          toPhone: phoneCheck.normalizedPhone,
          text: personalizedText,
          attachment
        });

        sent += 1;
        appendAuditEntry(
          {
            sender: waStatus.senderNumber || "whatsapp-web",
            recipientPhone: phoneCheck.normalizedPhone,
            status: "sent",
            messageId: result.messageId
          },
          sessionDataDir
        );

        writeEvent({
          type: "progress",
          id,
          status: "sent",
          detail: "Delivered via WhatsApp Web"
        });
      } catch (err) {
        failed += 1;
        const detail = err.message || "Sending failed";
        appendAuditEntry(
          {
            sender: waStatus.senderNumber || "whatsapp-web",
            recipientPhone: phoneCheck.normalizedPhone,
            status: "failed",
            error: detail
          },
          sessionDataDir
        );

        writeEvent({
          type: "progress",
          id,
          status: "failed",
          detail
        });
      }

      if (sendDelayMs > 0 && i < recipients.length - 1) {
        await sleep(sendDelayMs);
      }
    }

    writeEvent({ type: "done", sent, failed });
    res.end();
  });

  // Static frontend
  const publicDir = path.join(__dirname, "..", "public");
  app.use(express.static(publicDir));
  app.get("*", (req, res) => {
    res.sendFile(path.join(publicDir, "index.html"));
  });

  app.locals.destroyAllSessions = async () => {
    if (injectedManager && typeof injectedManager.destroy === "function") {
      await injectedManager.destroy().catch(() => {});
    }
    for (const mgr of sessionManagers.values()) {
      await mgr.destroy().catch(() => {});
    }
  };
  return app;
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  const host = process.env.HOST || (process.env.PORT ? "0.0.0.0" : "127.0.0.1");
  const app = createApp();
  const server = app.listen(port, host, () => {
    console.log(`ClassConnect server running at http://${host === "0.0.0.0" ? "localhost" : host}:${port}`);
  });

  const shutdown = async () => {
    await app.locals.destroyAllSessions().catch(() => {});
    server.close(() => process.exit(0));
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

module.exports = { createApp };

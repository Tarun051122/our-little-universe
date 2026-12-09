"use strict";

const fs = require("fs");
const path = require("path");
const QRCode = require("qrcode");

const DEFAULT_DATA_DIR = path.join(__dirname, "..", "data");

function createSilentLogger() {
  const logger = {
    level: "silent",
    trace() {},
    debug() {},
    info() {},
    warn() {},
    error() {},
    fatal() {},
    child() {
      return logger;
    }
  };
  return logger;
}

class WhatsAppWebManager {
  constructor(options = {}) {
    this.dataDir = options.dataDir || DEFAULT_DATA_DIR;
    this.authDir = path.join(this.dataDir, "baileys_auth");
    this.linkedMarker = path.join(this.authDir, ".linked");
    this.sock = null;
    this._connectInFlight = null;
    this._manualDisconnect = false;
    this._reconnectAttempts = 0;
    this.state = {
      status: "disconnected",
      connected: false,
      senderNumber: "",
      pushname: "",
      qrDataUrl: "",
      errorMessage: ""
    };
  }

  getStatus() {
    return { ...this.state };
  }

  hasSavedSession() {
    return fs.existsSync(this.linkedMarker);
  }

  _markLinked(linked) {
    try {
      if (linked) {
        fs.mkdirSync(this.authDir, { recursive: true });
        fs.writeFileSync(this.linkedMarker, new Date().toISOString(), "utf8");
      } else if (fs.existsSync(this.linkedMarker)) {
        fs.rmSync(this.linkedMarker, { force: true });
      }
    } catch {
      // ignore marker errors
    }
  }

  _closeSocket() {
    if (!this.sock) return;
    const prev = this.sock;
    this.sock = null;
    try {
      prev.ev.removeAllListeners();
    } catch {
      // ignore
    }
    try {
      prev.end(undefined);
    } catch {
      // ignore
    }
  }

  async connect() {
    if (
      this.state.status === "initializing" ||
      this.state.status === "qr" ||
      this.state.status === "authenticated" ||
      this.state.status === "ready"
    ) {
      return this.getStatus();
    }

    if (this._connectInFlight) {
      return this._connectInFlight;
    }

    this._manualDisconnect = false;
    this._reconnectAttempts = 0;

    this._connectInFlight = this._startSocket().finally(() => {
      this._connectInFlight = null;
    });

    return this._connectInFlight;
  }

  async _startSocket() {
    this._closeSocket();
    fs.mkdirSync(this.authDir, { recursive: true });

    this.state = {
      status: "initializing",
      connected: false,
      senderNumber: "",
      pushname: "",
      qrDataUrl: "",
      errorMessage: ""
    };

    try {
      const baileys = await import("@whiskeysockets/baileys");
      const makeWASocket = baileys.default || baileys.makeWASocket;
      const {
        useMultiFileAuthState,
        fetchLatestBaileysVersion,
        DisconnectReason,
        Browsers
      } = baileys;

      const { state, saveCreds } = await useMultiFileAuthState(this.authDir);
      let version;
      try {
        const latest = await fetchLatestBaileysVersion();
        version = latest.version;
      } catch {
        version = undefined;
      }

      const sock = makeWASocket({
        ...(version ? { version } : {}),
        auth: state,
        logger: createSilentLogger(),
        printQRInTerminal: false,
        browser: Browsers.windows("Chrome"),
        syncFullHistory: false,
        connectTimeoutMs: 30000
      });

      this.sock = sock;
      sock.ev.on("creds.update", saveCreds);

      sock.ev.on("connection.update", async (update) => {
        if (this.sock !== sock) return;

        if (update.qr) {
          try {
            const qrDataUrl = await QRCode.toDataURL(update.qr, { width: 240, margin: 1 });
            this.state = {
              ...this.state,
              status: "qr",
              connected: false,
              qrDataUrl,
              errorMessage: ""
            };
          } catch (err) {
            this.state = {
              ...this.state,
              status: "error",
              errorMessage: err.message || "Could not generate QR code."
            };
          }
        }

        if (update.connection === "connecting" && this.state.status !== "qr") {
          this.state = {
            ...this.state,
            status: this.hasSavedSession() ? "authenticated" : "initializing",
            errorMessage: ""
          };
        }

        if (update.connection === "open") {
          this._reconnectAttempts = 0;
          this._markLinked(true);
          const rawId = (sock.user && sock.user.id) || "";
          const phoneDigits = rawId.split(":")[0].split("@")[0];
          this.state = {
            status: "ready",
            connected: true,
            senderNumber: phoneDigits ? `+${phoneDigits}` : "Connected",
            pushname: (sock.user && sock.user.name) || "",
            qrDataUrl: "",
            errorMessage: ""
          };
        }

        if (update.connection === "close") {
          if (this._manualDisconnect) return;

          const statusCode =
            update.lastDisconnect &&
            update.lastDisconnect.error &&
            update.lastDisconnect.error.output
              ? update.lastDisconnect.error.output.statusCode
              : undefined;

          if (statusCode === DisconnectReason.loggedOut) {
            this._markLinked(false);
            this._closeSocket();
            if (fs.existsSync(this.authDir)) {
              fs.rmSync(this.authDir, { recursive: true, force: true });
            }
            this.state = {
              status: "disconnected",
              connected: false,
              senderNumber: "",
              pushname: "",
              qrDataUrl: "",
              errorMessage: ""
            };
            return;
          }

          // Stream restart (515) happens normally right after scanning the QR code
          const isNormalRestart =
            statusCode === DisconnectReason.restartRequired || statusCode === 515;

          if (isNormalRestart || this._reconnectAttempts < 3) {
            if (!isNormalRestart) this._reconnectAttempts += 1;
            this.state = {
              ...this.state,
              status: this.hasSavedSession() ? "authenticated" : "initializing",
              connected: false,
              qrDataUrl: "",
              errorMessage: ""
            };
            setTimeout(() => {
              if (!this._manualDisconnect) {
                this._startSocket().catch(() => {});
              }
            }, 800);
          } else {
            this._closeSocket();
            this.state = {
              status: "error",
              connected: false,
              senderNumber: "",
              pushname: "",
              qrDataUrl: "",
              errorMessage: "Could not connect to WhatsApp. Please check your internet and click Try Again."
            };
          }
        }
      });
    } catch (err) {
      this._closeSocket();
      this.state = {
        status: "error",
        connected: false,
        senderNumber: "",
        pushname: "",
        qrDataUrl: "",
        errorMessage: err && err.message ? err.message : "Failed to start WhatsApp connection."
      };
    }

    return this.getStatus();
  }

  async logout() {
    this._manualDisconnect = true;
    if (this.sock) {
      try {
        await this.sock.logout();
      } catch {
        // ignore if socket not logged in yet
      }
      this._closeSocket();
    }

    this._markLinked(false);
    if (fs.existsSync(this.authDir)) {
      fs.rmSync(this.authDir, { recursive: true, force: true });
    }

    this.state = {
      status: "disconnected",
      connected: false,
      senderNumber: "",
      pushname: "",
      qrDataUrl: "",
      errorMessage: ""
    };

    return this.getStatus();
  }

  async destroy() {
    this._manualDisconnect = true;
    this._closeSocket();
  }

  async sendMessage({ toPhone, text }) {
    if (!this.sock || this.state.status !== "ready") {
      throw new Error("WhatsApp is not connected. Please scan the QR code first.");
    }

    const digits = String(toPhone || "").replace(/^\+/, "").replace(/\D/g, "");
    if (!digits) {
      throw new Error("Invalid phone number.");
    }

    const results = await this.sock.onWhatsApp(digits);
    const match = Array.isArray(results) && results[0] ? results[0] : null;
    if (!match || !match.exists) {
      throw new Error("This number is not registered on WhatsApp.");
    }

    const sent = await this.sock.sendMessage(match.jid, { text });
    return {
      messageId: sent && sent.key ? sent.key.id : ""
    };
  }
}

module.exports = { WhatsAppWebManager };

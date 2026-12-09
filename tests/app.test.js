"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const XLSX = require("xlsx");

const { normalizeAndValidatePhone } = require("../server/phoneValidator");
const { parseStudentExcel, createSampleWorkbookBuffer } = require("../server/excelParser");
const { encryptJson, decryptJson, loadConfig, saveConfig } = require("../server/cryptoStore");
const { createApp } = require("../server/index");

function startServer(handlerOrApp) {
  return new Promise((resolve) => {
    const server = http.createServer(handlerOrApp);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function closeServer(server) {
  return new Promise((resolve) => server.close(resolve));
}

test("phoneValidator normalizes and validates numbers accurately", () => {
  assert.deepEqual(normalizeAndValidatePhone("9876543210", "+91"), {
    valid: true,
    normalizedPhone: "+919876543210",
    reason: ""
  });

  assert.deepEqual(normalizeAndValidatePhone("09876543210", "+91"), {
    valid: true,
    normalizedPhone: "+919876543210",
    reason: ""
  });

  assert.deepEqual(normalizeAndValidatePhone("+1 (415) 555-2671", "+91"), {
    valid: true,
    normalizedPhone: "+14155552671",
    reason: ""
  });

  assert.deepEqual(normalizeAndValidatePhone("00447911123456", "+91"), {
    valid: true,
    normalizedPhone: "+447911123456",
    reason: ""
  });

  assert.equal(normalizeAndValidatePhone("98765abc10", "+91").valid, false);
  assert.equal(normalizeAndValidatePhone("12345", "").valid, false);
  assert.equal(normalizeAndValidatePhone("0000000000", "").valid, false);
});

test("excelParser reads both .xlsx and .xls workbooks cleanly", () => {
  const rows = [
    ["Student Name", "WhatsApp Number"],
    ["Aarav Sharma", "9876543210"],
    ["Priya Patel", "+91 91234 56789"],
    ["Invalid Student", "123"]
  ];

  for (const bookType of ["xlsx", "biff8"]) {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, "ClassA");
    const buf = XLSX.write(wb, { type: "buffer", bookType });

    const parsed = parseStudentExcel(buf, "+91");
    assert.equal(parsed.length, 3);
    assert.equal(parsed[0].name, "Aarav Sharma");
    assert.equal(parsed[0].normalizedPhone, "+919876543210");
    assert.equal(parsed[0].valid, true);

    assert.equal(parsed[1].name, "Priya Patel");
    assert.equal(parsed[1].normalizedPhone, "+919123456789");
    assert.equal(parsed[1].valid, true);

    assert.equal(parsed[2].name, "Invalid Student");
    assert.equal(parsed[2].valid, false);
  }
});

test("excelParser supports single-column mobile numbers, CSV, and TXT files", () => {
  // Single-column Excel with only mobile numbers (no Name column)
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([["Mobile Number"], ["9876543210"], ["9123456789"]]);
  XLSX.utils.book_append_sheet(wb, ws, "Numbers");
  const singleColBuf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
  const parsedXlsx = parseStudentExcel(singleColBuf, "+91", "numbers.xlsx");
  assert.equal(parsedXlsx.length, 2);
  assert.equal(parsedXlsx[0].name, "Student 1");
  assert.equal(parsedXlsx[0].normalizedPhone, "+919876543210");
  assert.equal(parsedXlsx[0].valid, true);

  // CSV file
  const csvBuf = Buffer.from("Name,Phone\nKiran,9876501234\n", "utf8");
  const parsedCsv = parseStudentExcel(csvBuf, "+91", "students.csv");
  assert.equal(parsedCsv.length, 1);
  assert.equal(parsedCsv[0].name, "Kiran");
  assert.equal(parsedCsv[0].normalizedPhone, "+919876501234");

  // TXT file (one mobile number per line)
  const txtBuf = Buffer.from("9876543210\n+919123456789\n", "utf8");
  const parsedTxt = parseStudentExcel(txtBuf, "+91", "mobiles.txt");
  assert.equal(parsedTxt.length, 2);
  assert.equal(parsedTxt[1].normalizedPhone, "+919123456789");
});

test("createSampleWorkbookBuffer produces a valid .xlsx workbook", () => {
  const buf = createSampleWorkbookBuffer();
  const parsed = parseStudentExcel(buf, "+91");
  assert.ok(parsed.length >= 2);
  assert.equal(parsed[0].valid, true);
});

test("cryptoStore encrypts and decrypts data securely", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "cc-crypto-"));
  try {
    const sample = { senderNumber: "+919876543210", secret: "PRIVATE_DATA" };
    saveConfig(sample, tmpDir);

    const rawFile = fs.readFileSync(path.join(tmpDir, "config.enc"), "utf8");
    assert.equal(rawFile.includes("PRIVATE_DATA"), false);

    const loaded = loadConfig(tmpDir);
    assert.deepEqual(loaded, sample);

    const cipher = encryptJson({ hello: "world" }, tmpDir);
    assert.deepEqual(decryptJson(cipher, tmpDir), { hello: "world" });
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("End-to-end API flow with WhatsApp Web direct connection", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "cc-wweb-e2e-"));
  const sentMessages = [];
  let state = {
    status: "disconnected",
    connected: false,
    senderNumber: "",
    pushname: "",
    qrDataUrl: "",
    errorMessage: ""
  };

  const mockWaManager = {
    getStatus: () => ({ ...state }),
    hasSavedSession: () => false,
    connect: async () => {
      state = {
        status: "ready",
        connected: true,
        senderNumber: "+919876500001",
        pushname: "Mrs. Rao",
        qrDataUrl: "",
        errorMessage: ""
      };
      return { ...state };
    },
    logout: async () => {
      state = {
        status: "disconnected",
        connected: false,
        senderNumber: "",
        pushname: "",
        qrDataUrl: "",
        errorMessage: ""
      };
      return { ...state };
    },
    sendMessage: async ({ toPhone, text }) => {
      sentMessages.push({ toPhone, text });
      if (toPhone === "+919999999999") {
        throw new Error("This number is not registered on WhatsApp.");
      }
      return { messageId: "true_919876543210@c.us_ABC123" };
    }
  };

  const app = createApp({ dataDir: tmpDir, sendDelayMs: 0, whatsappManager: mockWaManager });
  const appSrv = await startServer(app);

  try {
    // 1. Initial status is disconnected
    const statusRes = await fetch(`${appSrv.baseUrl}/api/whatsapp/status`);
    assert.equal(statusRes.status, 200);
    assert.equal((await statusRes.json()).connected, false);

    // 2. Connect WhatsApp Web
    const connRes = await fetch(`${appSrv.baseUrl}/api/whatsapp/connect`, { method: "POST" });
    assert.equal(connRes.status, 200);
    const connData = await connRes.json();
    assert.equal(connData.connected, true);
    assert.equal(connData.senderNumber, "+919876500001");

    // 3. Upload Excel file (.xlsx)
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([
      ["Student Name", "WhatsApp Number"],
      ["Aarav Sharma", "9876543210"],
      ["Unregistered Student", "9999999999"]
    ]);
    XLSX.utils.book_append_sheet(wb, ws, "Students");
    const xlsxBuf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });

    const form = new FormData();
    form.append(
      "file",
      new Blob([xlsxBuf], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      }),
      "class8.xlsx"
    );
    form.append("defaultCountryCode", "+91");

    const uploadRes = await fetch(`${appSrv.baseUrl}/api/students/upload`, {
      method: "POST",
      body: form
    });
    assert.equal(uploadRes.status, 200);
    const uploadData = await uploadRes.json();
    assert.equal(uploadData.students.length, 2);

    // 4. Reject send without consent
    const noConsentRes = await fetch(`${appSrv.baseUrl}/api/messages/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messageTemplate: "Hello {StudentName}, exam tomorrow.",
        consentConfirmed: false,
        recipients: uploadData.students.map((s) => ({
          id: s.id,
          name: s.name,
          phone: s.normalizedPhone
        }))
      })
    });
    assert.equal(noConsentRes.status, 400);

    // 5. Send messages directly via WhatsApp Web and check streaming status
    const sendRes = await fetch(`${appSrv.baseUrl}/api/messages/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messageTemplate: "Hello {StudentName}, exam tomorrow.",
        consentConfirmed: true,
        recipients: uploadData.students.map((s) => ({
          id: s.id,
          name: s.name,
          phone: s.normalizedPhone
        }))
      })
    });
    assert.equal(sendRes.status, 200);
    const ndjson = await sendRes.text();
    const events = ndjson
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line));

    const doneEvt = events.find((e) => e.type === "done");
    assert.deepEqual(doneEvt, { type: "done", sent: 1, failed: 1 });

    assert.equal(sentMessages.length, 2);
    assert.deepEqual(sentMessages[0], {
      toPhone: "+919876543210",
      text: "Hello Aarav Sharma, exam tomorrow."
    });

    // 6. Logout disconnects cleanly
    const logoutRes = await fetch(`${appSrv.baseUrl}/api/whatsapp/logout`, { method: "POST" });
    assert.equal(logoutRes.status, 200);
    assert.equal((await logoutRes.json()).connected, false);
  } finally {
    await closeServer(appSrv.server);
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("Multi-user session cookie isolates WhatsApp status per browser", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "cc-sess-"));
  const app = createApp({ dataDir: tmpDir, sendDelayMs: 0 });
  const appSrv = await startServer(app);

  try {
    const res1 = await fetch(`${appSrv.baseUrl}/api/whatsapp/status`);
    const cookie1 = res1.headers.get("set-cookie") || "";
    assert.match(cookie1, /cc_sid=[a-f0-9]{32}/);

    const res2 = await fetch(`${appSrv.baseUrl}/api/whatsapp/status`);
    const cookie2 = res2.headers.get("set-cookie") || "";
    assert.match(cookie2, /cc_sid=[a-f0-9]{32}/);
    assert.notEqual(cookie1.split(";")[0], cookie2.split(";")[0]);
  } finally {
    await app.locals.destroyAllSessions();
    await closeServer(appSrv.server);
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

"use strict";

const path = require("path");
const XLSX = require("xlsx");
const { normalizeAndValidatePhone } = require("./phoneValidator");

const NAME_HEADER_PATTERNS = [
  "student name",
  "studentname",
  "student_name",
  "full name",
  "fullname",
  "name",
  "student",
  "pupil"
];

const PHONE_HEADER_PATTERNS = [
  "whatsapp number",
  "whatsapp no",
  "whatsapp phone",
  "whatsapp",
  "phone number",
  "phone no",
  "phone",
  "mobile number",
  "mobile no",
  "mobile",
  "contact number",
  "contact",
  "number",
  "mob",
  "tel",
  "cell"
];

function normalizeHeader(cell) {
  return String(cell || "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");
}

function findColumnIndex(headers, patterns) {
  for (const pattern of patterns) {
    const exactIdx = headers.findIndex((h) => h === pattern);
    if (exactIdx !== -1) return exactIdx;
  }
  for (const pattern of patterns) {
    const partialIdx = headers.findIndex((h) => h.includes(pattern));
    if (partialIdx !== -1) return partialIdx;
  }
  return -1;
}

function looksLikePhoneValue(cell) {
  const s = String(cell || "").trim();
  if (!s || /[a-zA-Z]/.test(s)) return false;
  const digits = s.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

/**
 * Parse an uploaded .xlsx, .xls, .csv, .ods, or .txt Buffer in memory
 * and extract student names (optional) and WhatsApp phone numbers.
 */
function parseStudentExcel(buffer, defaultCountryCode = "+91", filename = "") {
  if (!buffer || buffer.length === 0) {
    throw new Error("The uploaded file is empty.");
  }

  const ext = path.extname(filename || "").toLowerCase();
  let nonEmptyRows;

  if (ext === ".txt") {
    const text = buffer.toString("utf8");
    nonEmptyRows = text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => line.split(/[,\t;]+/).map((c) => c.trim()));
  } else {
    const workbook = XLSX.read(buffer, {
      type: "buffer",
      raw: false,
      cellText: true
    });

    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      throw new Error("No worksheets found in the uploaded file.");
    }

    const sheet = workbook.Sheets[firstSheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, {
      header: 1,
      raw: false,
      defval: ""
    });

    nonEmptyRows = rows.filter(
      (row) => Array.isArray(row) && row.some((cell) => String(cell || "").trim() !== "")
    );
  }

  if (nonEmptyRows.length === 0) {
    throw new Error("The uploaded file has no data rows.");
  }

  // Locate header row within the first 5 non-empty rows
  let headerRowIndex = -1;
  let nameCol = -1;
  let phoneCol = -1;

  for (let i = 0; i < Math.min(nonEmptyRows.length, 5); i += 1) {
    const normalized = nonEmptyRows[i].map(normalizeHeader);
    const nIdx = findColumnIndex(normalized, NAME_HEADER_PATTERNS);
    const pIdx = findColumnIndex(normalized, PHONE_HEADER_PATTERNS);
    if (pIdx !== -1) {
      headerRowIndex = i;
      nameCol = nIdx;
      phoneCol = pIdx;
      break;
    }
  }

  let dataStartIndex = headerRowIndex + 1;

  // Fallback when explicit headers were not found
  if (headerRowIndex === -1) {
    const firstRow = nonEmptyRows[0];
    if (firstRow.length === 1) {
      // Single-column mobile numbers list (with or without a text header)
      nameCol = -1;
      phoneCol = 0;
      dataStartIndex = looksLikePhoneValue(firstRow[0]) ? 0 : 1;
    } else {
      // Find first column that looks like phone numbers in row 0 or row 1
      const sampleRow = nonEmptyRows.length > 1 ? nonEmptyRows[1] : firstRow;
      const detectedPhoneCol = sampleRow.findIndex(looksLikePhoneValue);
      if (detectedPhoneCol !== -1) {
        phoneCol = detectedPhoneCol;
        nameCol = detectedPhoneCol === 0 ? 1 : 0;
      } else {
        nameCol = 0;
        phoneCol = 1;
      }
      dataStartIndex = looksLikePhoneValue(firstRow[phoneCol]) ? 0 : 1;
    }
  }

  const students = [];
  let counter = 0;
  for (let i = dataStartIndex; i < nonEmptyRows.length; i += 1) {
    const row = nonEmptyRows[i];
    const name = nameCol !== -1 ? String(row[nameCol] || "").trim() : "";
    const rawPhone = String(row[phoneCol] || "").trim();

    if (!name && !rawPhone) continue;

    counter += 1;
    const validation = normalizeAndValidatePhone(rawPhone, defaultCountryCode);
    const displayName = name || `Student ${counter}`;

    students.push({
      id: `student-${i + 1}`,
      name: displayName,
      rawPhone,
      normalizedPhone: validation.normalizedPhone,
      valid: validation.valid,
      reason: validation.reason
    });
  }

  if (students.length === 0) {
    throw new Error("No mobile numbers were found in the uploaded file.");
  }

  return students;
}

/**
 * Create a clean sample .xlsx workbook buffer for teachers to download.
 */
function createSampleWorkbookBuffer() {
  const sampleData = [
    ["Student Name", "WhatsApp Number"],
    ["Aarav Sharma", "+919876543210"],
    ["Priya Patel", "9876501234"],
    ["Rohan Verma", "+91 91234 56789"]
  ];
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(sampleData);
  ws["!cols"] = [{ wch: 24 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, ws, "Students");
  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
}

module.exports = { parseStudentExcel, createSampleWorkbookBuffer };

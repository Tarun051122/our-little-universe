"use strict";

/**
 * Normalize and validate a student's or teacher's WhatsApp phone number to E.164 (+<country><number>).
 * Rejects empty values, alphabetic characters, and numbers outside the E.164 8-15 digit range.
 */
function normalizeAndValidatePhone(rawInput, defaultCountryCode = "+91") {
  if (rawInput === null || rawInput === undefined) {
    return { valid: false, normalizedPhone: "", reason: "Missing phone number" };
  }

  let raw = String(rawInput).trim();
  if (!raw) {
    return { valid: false, normalizedPhone: "", reason: "Missing phone number" };
  }

  // Handle Excel numeric scientific notation or trailing .0 (e.g. 9876543210.0)
  if (/^\d+\.0+$/.test(raw)) {
    raw = raw.replace(/\.0+$/, "");
  }

  // Reject if letters are present
  if (/[a-zA-Z]/.test(raw)) {
    return { valid: false, normalizedPhone: raw, reason: "Contains letters" };
  }

  // Strip common formatting characters (spaces, dashes, parentheses, dots)
  let cleaned = raw.replace(/[\s\-().]/g, "");

  if (cleaned.startsWith("00")) {
    cleaned = "+" + cleaned.slice(2);
  }

  const ccDigits = String(defaultCountryCode || "").replace(/\D/g, "");

  let candidate;
  if (cleaned.startsWith("+")) {
    const digits = cleaned.slice(1);
    if (!/^\d+$/.test(digits)) {
      return { valid: false, normalizedPhone: raw, reason: "Invalid characters in number" };
    }
    candidate = `+${digits}`;
  } else {
    if (!/^\d+$/.test(cleaned)) {
      return { valid: false, normalizedPhone: raw, reason: "Invalid characters in number" };
    }

    let digits = cleaned;
    if (ccDigits) {
      if (digits.startsWith("0") && digits.length >= 10) {
        digits = digits.slice(1);
      }
      if (digits.length > 10 && digits.startsWith(ccDigits)) {
        candidate = `+${digits}`;
      } else {
        candidate = `+${ccDigits}${digits}`;
      }
    } else {
      candidate = `+${digits}`;
    }
  }

  const digitsOnly = candidate.slice(1);
  if (digitsOnly.length < 8) {
    return { valid: false, normalizedPhone: candidate, reason: "Number is too short" };
  }
  if (digitsOnly.length > 15) {
    return { valid: false, normalizedPhone: candidate, reason: "Number is too long" };
  }
  if (!/^[1-9]\d{7,14}$/.test(digitsOnly)) {
    return { valid: false, normalizedPhone: candidate, reason: "Invalid country code or format" };
  }
  if (/^(\d)\1+$/.test(digitsOnly)) {
    return { valid: false, normalizedPhone: candidate, reason: "Invalid repeated digits" };
  }

  return { valid: true, normalizedPhone: candidate, reason: "" };
}

module.exports = { normalizeAndValidatePhone };

(function () {
  "use strict";

  const state = {
    students: [],
    filter: "all",
    previewIndex: 0,
    sending: false,
    attachment: null,
    wa: {
      status: "disconnected",
      connected: false,
      senderNumber: "",
      pushname: "",
      qrDataUrl: "",
      errorMessage: ""
    }
  };

  let statusPollTimer = null;
  let toastTimer = null;

  const el = {
    senderStatusBtn: document.getElementById("senderStatusBtn"),
    senderStatusText: document.getElementById("senderStatusText"),
    dropZone: document.getElementById("dropZone"),
    dropZoneTitle: document.getElementById("dropZoneTitle"),
    excelInput: document.getElementById("excelInput"),
    defaultCountryCode: document.getElementById("defaultCountryCode"),
    tableToolbar: document.getElementById("tableToolbar"),
    emptyStudentsState: document.getElementById("emptyStudentsState"),
    tableWrapper: document.getElementById("tableWrapper"),
    studentTableBody: document.getElementById("studentTableBody"),
    studentSummaryText: document.getElementById("studentSummaryText"),
    selectAllCheckbox: document.getElementById("selectAllCheckbox"),
    clearStudentsBtn: document.getElementById("clearStudentsBtn"),
    countAll: document.getElementById("countAll"),
    countValid: document.getElementById("countValid"),
    countInvalid: document.getElementById("countInvalid"),
    filterChips: Array.from(document.querySelectorAll(".filter-chip")),
    messageInput: document.getElementById("messageInput"),
    insertNameBtn: document.getElementById("insertNameBtn"),
    charCount: document.getElementById("charCount"),
    mediaInput: document.getElementById("mediaInput"),
    attachFileBtn: document.getElementById("attachFileBtn"),
    attachmentChip: document.getElementById("attachmentChip"),
    attachmentName: document.getElementById("attachmentName"),
    removeAttachmentBtn: document.getElementById("removeAttachmentBtn"),
    previewAttachment: document.getElementById("previewAttachment"),
    previewNav: document.getElementById("previewNav"),
    prevPreviewBtn: document.getElementById("prevPreviewBtn"),
    nextPreviewBtn: document.getElementById("nextPreviewBtn"),
    previewIndexLabel: document.getElementById("previewIndexLabel"),
    previewSender: document.getElementById("previewSender"),
    previewRecipient: document.getElementById("previewRecipient"),
    previewBubble: document.getElementById("previewBubble"),
    consentCheckbox: document.getElementById("consentCheckbox"),
    sendProgressWrap: document.getElementById("sendProgressWrap"),
    sendProgressBar: document.getElementById("sendProgressBar"),
    sendProgressText: document.getElementById("sendProgressText"),
    sendBtn: document.getElementById("sendBtn"),
    sendHint: document.getElementById("sendHint"),
    waModal: document.getElementById("waModal"),
    closeModalBtn: document.getElementById("closeModalBtn"),
    waConnectedBox: document.getElementById("waConnectedBox"),
    waConnectedNumber: document.getElementById("waConnectedNumber"),
    waConnectedName: document.getElementById("waConnectedName"),
    waLogoutBtn: document.getElementById("waLogoutBtn"),
    waDoneBtn: document.getElementById("waDoneBtn"),
    waConnectBox: document.getElementById("waConnectBox"),
    qrImage: document.getElementById("qrImage"),
    qrPlaceholder: document.getElementById("qrPlaceholder"),
    qrSpinner: document.getElementById("qrSpinner"),
    qrStatusMessage: document.getElementById("qrStatusMessage"),
    waErrorBanner: document.getElementById("waErrorBanner"),
    waRefreshQrBtn: document.getElementById("waRefreshQrBtn"),
    toast: document.getElementById("toast")
  };

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.hidden = true;
    }, 3600);
  }

  function applyPlaceholders(templateText, studentName) {
    const safeName = studentName || "Student";
    return templateText.replace(/\{StudentName\}/gi, safeName);
  }

  async function init() {
    bindEvents();
    updateCharCount();
    await fetchWhatsAppStatus();
    renderAll();
    // Poll gently in background while connecting/initializing
    setInterval(() => {
      if (!el.waModal.hidden || state.wa.status === "initializing" || state.wa.status === "qr" || state.wa.status === "authenticated") {
        fetchWhatsAppStatus();
      }
    }, 2500);
  }

  function bindEvents() {
    // Excel upload
    el.dropZone.addEventListener("click", () => el.excelInput.click());
    el.dropZone.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        el.excelInput.click();
      }
    });

    el.dropZone.addEventListener("dragover", (e) => {
      e.preventDefault();
      el.dropZone.classList.add("drag-over");
    });

    el.dropZone.addEventListener("dragleave", () => {
      el.dropZone.classList.remove("drag-over");
    });

    el.dropZone.addEventListener("drop", (e) => {
      e.preventDefault();
      el.dropZone.classList.remove("drag-over");
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) handleExcelUpload(file);
    });

    el.excelInput.addEventListener("change", () => {
      const file = el.excelInput.files && el.excelInput.files[0];
      if (file) handleExcelUpload(file);
      el.excelInput.value = "";
    });

    el.defaultCountryCode.addEventListener("change", () => {
      if (state.students.length > 0) {
        revalidateAllPhones();
      }
    });

    // Filters & toolbar
    el.filterChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        state.filter = chip.dataset.filter;
        el.filterChips.forEach((c) => c.classList.toggle("active", c === chip));
        renderTable();
      });
    });

    el.selectAllCheckbox.addEventListener("change", () => {
      const checked = el.selectAllCheckbox.checked;
      state.students.forEach((s) => {
        if (s.valid) s.selected = checked;
      });
      renderTable();
      updateSendState();
    });

    el.clearStudentsBtn.addEventListener("click", () => {
      state.students = [];
      state.previewIndex = 0;
      el.dropZoneTitle.textContent = "Click to choose an Excel file or drag it here";
      renderAll();
    });

    // Composer
    el.messageInput.addEventListener("input", () => {
      updateCharCount();
      renderPreview();
      updateSendState();
    });

    el.insertNameBtn.addEventListener("click", () => {
      const input = el.messageInput;
      const start = input.selectionStart || 0;
      const end = input.selectionEnd || 0;
      const token = "{StudentName}";
      input.value = input.value.slice(0, start) + token + input.value.slice(end);
      input.focus();
      input.setSelectionRange(start + token.length, start + token.length);
      updateCharCount();
      renderPreview();
      updateSendState();
    });

    // Attachment picker
    el.attachFileBtn.addEventListener("click", () => el.mediaInput.click());
    el.mediaInput.addEventListener("change", () => {
      const file = el.mediaInput.files && el.mediaInput.files[0];
      if (!file) return;
      if (file.size > 16 * 1024 * 1024) {
        showToast("Attachment must be 16 MB or smaller.");
        el.mediaInput.value = "";
        return;
      }
      state.attachment = file;
      el.attachmentName.textContent = `${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`;
      el.attachmentChip.hidden = false;
      renderPreview();
      updateSendState();
    });

    el.removeAttachmentBtn.addEventListener("click", () => {
      state.attachment = null;
      el.mediaInput.value = "";
      el.attachmentChip.hidden = true;
      renderPreview();
      updateSendState();
    });

    // Preview Navigation
    el.prevPreviewBtn.addEventListener("click", () => {
      const valid = getValidStudents();
      if (valid.length === 0) return;
      state.previewIndex = (state.previewIndex - 1 + valid.length) % valid.length;
      renderPreview();
    });

    el.nextPreviewBtn.addEventListener("click", () => {
      const valid = getValidStudents();
      if (valid.length === 0) return;
      state.previewIndex = (state.previewIndex + 1) % valid.length;
      renderPreview();
    });

    // Consent & Send
    el.consentCheckbox.addEventListener("change", updateSendState);
    el.sendBtn.addEventListener("click", startSending);

    // WhatsApp Web Modal
    el.senderStatusBtn.addEventListener("click", openWaModal);
    el.closeModalBtn.addEventListener("click", closeWaModal);
    el.waDoneBtn.addEventListener("click", closeWaModal);
    el.waModal.addEventListener("click", (e) => {
      if (e.target === el.waModal) closeWaModal();
    });
    el.waRefreshQrBtn.addEventListener("click", startWhatsAppConnect);
    el.waLogoutBtn.addEventListener("click", logoutWhatsApp);
  }

  async function fetchWhatsAppStatus() {
    try {
      const res = await fetch("/api/whatsapp/status");
      if (!res.ok) return;
      const prevConnected = state.wa.connected;
      state.wa = await res.json();
      updateWhatsAppUI();
      updateSendState();
      if (!prevConnected && state.wa.connected) {
        showToast(`WhatsApp connected (${state.wa.senderNumber})`);
      }
    } catch {
      // ignore transient poll errors
    }
  }

  function openWaModal() {
    el.waModal.hidden = false;
    updateWhatsAppUI();
    if (state.wa.status === "disconnected" || state.wa.status === "error") {
      startWhatsAppConnect();
    } else {
      startFastPoll();
    }
  }

  function closeWaModal() {
    el.waModal.hidden = true;
    stopFastPoll();
  }

  function startFastPoll() {
    stopFastPoll();
    statusPollTimer = setInterval(fetchWhatsAppStatus, 1200);
  }

  function stopFastPoll() {
    if (statusPollTimer) {
      clearInterval(statusPollTimer);
      statusPollTimer = null;
    }
  }

  async function startWhatsAppConnect() {
    el.waRefreshQrBtn.disabled = true;
    el.waErrorBanner.hidden = true;
    el.qrSpinner.hidden = false;
    el.qrStatusMessage.textContent = "Preparing your WhatsApp QR code...";
    try {
      const res = await fetch("/api/whatsapp/connect", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        el.qrSpinner.hidden = true;
        el.waErrorBanner.hidden = false;
        el.waErrorBanner.textContent = data.error || "Could not start WhatsApp Web.";
        el.waRefreshQrBtn.hidden = false;
        el.waRefreshQrBtn.disabled = false;
        el.waRefreshQrBtn.textContent = "Try Again";
      } else {
        state.wa = data;
        updateWhatsAppUI();
        startFastPoll();
      }
    } catch (err) {
      el.qrSpinner.hidden = true;
      el.waErrorBanner.hidden = false;
      el.waErrorBanner.textContent = err.message || "Network error starting WhatsApp Web.";
      el.waRefreshQrBtn.hidden = false;
      el.waRefreshQrBtn.disabled = false;
      el.waRefreshQrBtn.textContent = "Try Again";
    }
  }

  async function logoutWhatsApp() {
    el.waLogoutBtn.disabled = true;
    try {
      const res = await fetch("/api/whatsapp/logout", { method: "POST" });
      const data = await res.json();
      state.wa = data;
      updateWhatsAppUI();
      updateSendState();
      showToast("Disconnected WhatsApp Web.");
    } catch (err) {
      showToast(err.message || "Failed to disconnect.");
    } finally {
      el.waLogoutBtn.disabled = false;
    }
  }

  function updateWhatsAppUI() {
    const wa = state.wa;
    const label = wa.pushname ? `${wa.senderNumber} (${wa.pushname})` : wa.senderNumber;

    // Header pill & Preview sender
    if (wa.connected && wa.senderNumber) {
      el.senderStatusBtn.classList.remove("sender-pill--unconfigured");
      el.senderStatusBtn.classList.add("sender-pill--connected");
      el.senderStatusText.textContent = `Sender: ${label}`;
      el.previewSender.textContent = label;
    } else if (wa.status === "qr") {
      el.senderStatusBtn.classList.add("sender-pill--unconfigured");
      el.senderStatusBtn.classList.remove("sender-pill--connected");
      el.senderStatusText.textContent = "Scan QR to Connect";
      el.previewSender.textContent = "WhatsApp Web (Waiting for QR scan)";
    } else if (wa.status === "initializing" || wa.status === "authenticated") {
      el.senderStatusBtn.classList.add("sender-pill--unconfigured");
      el.senderStatusBtn.classList.remove("sender-pill--connected");
      el.senderStatusText.textContent = "Connecting WhatsApp...";
      el.previewSender.textContent = "WhatsApp Web (Connecting...)";
    } else {
      el.senderStatusBtn.classList.add("sender-pill--unconfigured");
      el.senderStatusBtn.classList.remove("sender-pill--connected");
      el.senderStatusText.textContent = "Connect WhatsApp Web";
      el.previewSender.textContent = "WhatsApp Web (Not connected)";
    }

    // Modal body
    if (wa.connected) {
      el.waConnectedBox.hidden = false;
      el.waConnectBox.hidden = true;
      el.waConnectedNumber.textContent = wa.senderNumber || "Connected";
      el.waConnectedName.textContent = wa.pushname ? ` (${wa.pushname})` : "";
      return;
    }

    el.waConnectedBox.hidden = true;
    el.waConnectBox.hidden = false;

    if (wa.status === "qr" && wa.qrDataUrl) {
      el.qrImage.src = wa.qrDataUrl;
      el.qrImage.hidden = false;
      el.qrPlaceholder.hidden = true;
      el.waRefreshQrBtn.hidden = true;
    } else {
      el.qrImage.hidden = true;
      el.qrPlaceholder.hidden = false;
      if (wa.status === "initializing") {
        el.qrSpinner.hidden = false;
        el.qrStatusMessage.textContent = "Preparing your WhatsApp QR code...";
        el.waRefreshQrBtn.hidden = true;
      } else if (wa.status === "authenticated") {
        el.qrSpinner.hidden = false;
        el.qrStatusMessage.textContent = "QR scanned! Connecting your WhatsApp account...";
        el.waRefreshQrBtn.hidden = true;
      } else if (wa.status === "error") {
        el.qrSpinner.hidden = true;
        el.qrStatusMessage.textContent = "WhatsApp Web could not start yet.";
        el.waRefreshQrBtn.hidden = false;
        el.waRefreshQrBtn.textContent = "Try Again";
        el.waRefreshQrBtn.disabled = false;
      } else {
        el.qrSpinner.hidden = true;
        el.qrStatusMessage.textContent = "Click 'Start WhatsApp Web' to generate your QR code.";
        el.waRefreshQrBtn.hidden = false;
        el.waRefreshQrBtn.textContent = "Start WhatsApp Web";
        el.waRefreshQrBtn.disabled = false;
      }
    }

    if (wa.errorMessage) {
      el.waErrorBanner.hidden = false;
      el.waErrorBanner.textContent = wa.errorMessage;
    } else {
      el.waErrorBanner.hidden = true;
    }
  }

  async function handleExcelUpload(file) {
    const lower = file.name.toLowerCase();
    const allowed = [".xlsx", ".xls", ".csv", ".ods", ".txt"];
    if (!allowed.some((ext) => lower.endsWith(ext))) {
      showToast("Supported files: .xlsx, .xls, .csv, .ods, or .txt.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("defaultCountryCode", el.defaultCountryCode.value);

    el.dropZoneTitle.textContent = `Reading "${file.name}"...`;

    try {
      const res = await fetch("/api/students/upload", {
        method: "POST",
        body: formData
      });
      const data = await res.json();
      if (!res.ok) {
        el.dropZoneTitle.textContent = "Click to choose an Excel file or drag it here";
        showToast(data.error || "Failed to read Excel file.");
        return;
      }

      state.students = (data.students || []).map((s, idx) => ({
        id: s.id || `row-${idx + 1}`,
        name: s.name,
        rawPhone: s.rawPhone,
        normalizedPhone: s.normalizedPhone,
        valid: Boolean(s.valid),
        reason: s.reason || "",
        selected: Boolean(s.valid),
        sendStatus: s.valid ? "pending" : "skipped",
        sendDetail: s.valid ? "" : (s.reason || "Invalid number")
      }));

      state.previewIndex = 0;
      el.dropZoneTitle.textContent = `Loaded "${file.name}" (${state.students.length} students)`;
      renderAll();
      showToast(`Imported ${state.students.length} student row(s).`);
    } catch (err) {
      el.dropZoneTitle.textContent = "Click to choose an Excel file or drag it here";
      showToast(err.message || "Error uploading Excel file.");
    }
  }

  async function revalidateAllPhones() {
    if (state.students.length === 0) return;
    try {
      const res = await fetch("/api/students/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          defaultCountryCode: el.defaultCountryCode.value,
          students: state.students.map((s) => ({ id: s.id, name: s.name, rawPhone: s.rawPhone }))
        })
      });
      if (!res.ok) return;
      const data = await res.json();
      const map = new Map((data.students || []).map((s) => [s.id, s]));
      state.students.forEach((s) => {
        const updated = map.get(s.id);
        if (!updated) return;
        s.normalizedPhone = updated.normalizedPhone;
        s.valid = updated.valid;
        s.reason = updated.reason || "";
        s.selected = updated.valid;
        if (s.sendStatus !== "sent") {
          s.sendStatus = updated.valid ? "pending" : "skipped";
          s.sendDetail = updated.valid ? "" : s.reason;
        }
      });
      renderAll();
    } catch {
      // ignore transient error
    }
  }

  async function updateSinglePhone(student, newRawPhone) {
    student.rawPhone = newRawPhone.trim();
    try {
      const res = await fetch("/api/students/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          defaultCountryCode: el.defaultCountryCode.value,
          students: [{ id: student.id, name: student.name, rawPhone: student.rawPhone }]
        })
      });
      if (!res.ok) return;
      const data = await res.json();
      const updated = data.students && data.students[0];
      if (!updated) return;
      student.normalizedPhone = updated.normalizedPhone;
      student.valid = updated.valid;
      student.reason = updated.reason || "";
      student.selected = updated.valid;
      student.sendStatus = updated.valid ? "pending" : "skipped";
      student.sendDetail = updated.valid ? "" : student.reason;
      renderAll();
    } catch {
      renderAll();
    }
  }

  function getValidStudents() {
    return state.students.filter((s) => s.valid);
  }

  function getSelectedValidStudents() {
    return state.students.filter((s) => s.valid && s.selected);
  }

  function renderAll() {
    renderSummary();
    renderTable();
    renderPreview();
    updateSendState();
  }

  function renderSummary() {
    const total = state.students.length;
    const validCount = getValidStudents().length;
    const invalidCount = total - validCount;

    el.countAll.textContent = String(total);
    el.countValid.textContent = String(validCount);
    el.countInvalid.textContent = String(invalidCount);

    const hasRows = total > 0;
    el.tableToolbar.hidden = !hasRows;
    el.emptyStudentsState.hidden = hasRows;
    el.tableWrapper.hidden = !hasRows;

    if (!hasRows) {
      el.studentSummaryText.textContent = "Upload an Excel sheet to review student names and phone numbers.";
    } else {
      el.studentSummaryText.textContent = `${validCount} valid number(s), ${invalidCount} needing attention. You can edit any phone number directly below.`;
    }
  }

  function renderTable() {
    const rows = state.students.filter((s) => {
      if (state.filter === "valid") return s.valid;
      if (state.filter === "invalid") return !s.valid;
      return true;
    });

    el.studentTableBody.innerHTML = "";

    const validStudents = getValidStudents();
    el.selectAllCheckbox.checked = validStudents.length > 0 && validStudents.every((s) => s.selected);
    el.selectAllCheckbox.disabled = validStudents.length === 0 || state.sending;

    rows.forEach((student) => {
      const tr = document.createElement("tr");

      const tdCheck = document.createElement("td");
      tdCheck.className = "col-check";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = student.selected && student.valid;
      cb.disabled = !student.valid || state.sending;
      cb.setAttribute("aria-label", `Include ${student.name}`);
      cb.addEventListener("change", () => {
        student.selected = cb.checked;
        updateSendState();
        const valids = getValidStudents();
        el.selectAllCheckbox.checked = valids.length > 0 && valids.every((x) => x.selected);
      });
      tdCheck.appendChild(cb);
      tr.appendChild(tdCheck);

      const tdName = document.createElement("td");
      tdName.textContent = student.name;
      tr.appendChild(tdName);

      const tdPhone = document.createElement("td");
      const phoneInput = document.createElement("input");
      phoneInput.type = "text";
      phoneInput.className = "phone-edit-input";
      phoneInput.value = student.normalizedPhone || student.rawPhone || "";
      phoneInput.disabled = state.sending;
      phoneInput.setAttribute("aria-label", `WhatsApp number for ${student.name}`);
      phoneInput.addEventListener("change", () => {
        updateSinglePhone(student, phoneInput.value);
      });
      tdPhone.appendChild(phoneInput);
      tr.appendChild(tdPhone);

      const tdVal = document.createElement("td");
      const valBadge = document.createElement("span");
      valBadge.className = `badge ${student.valid ? "badge--valid" : "badge--invalid"}`;
      valBadge.textContent = student.valid ? "Valid" : "Invalid";
      tdVal.appendChild(valBadge);
      if (!student.valid && student.reason) {
        const detail = document.createElement("span");
        detail.className = "status-detail";
        detail.textContent = student.reason;
        tdVal.appendChild(detail);
      }
      tr.appendChild(tdVal);

      const tdStatus = document.createElement("td");
      const statusBadge = document.createElement("span");
      const st = student.sendStatus || "pending";
      statusBadge.className = `badge badge--${st}`;
      const labelMap = {
        pending: "Pending",
        sending: "Sending...",
        sent: "Sent",
        failed: "Failed",
        skipped: "Skipped"
      };
      statusBadge.textContent = labelMap[st] || "Pending";
      tdStatus.appendChild(statusBadge);
      if (student.sendDetail && st !== "pending") {
        const detail = document.createElement("span");
        detail.className = "status-detail";
        detail.textContent = student.sendDetail;
        tdStatus.appendChild(detail);
      }
      tr.appendChild(tdStatus);

      el.studentTableBody.appendChild(tr);
    });
  }

  function updateCharCount() {
    el.charCount.textContent = `${el.messageInput.value.length} / 2000`;
  }

  function renderPreview() {
    if (state.attachment) {
      el.previewAttachment.hidden = false;
      el.previewAttachment.textContent = `Attachment: ${state.attachment.name}`;
    } else {
      el.previewAttachment.hidden = true;
    }

    const valid = getValidStudents();
    if (valid.length === 0) {
      el.previewNav.hidden = true;
      el.previewRecipient.textContent = "Sample Student";
      el.previewBubble.textContent = applyPlaceholders(el.messageInput.value, "Aarav Sharma");
      return;
    }

    if (state.previewIndex >= valid.length) state.previewIndex = 0;
    const student = valid[state.previewIndex];
    el.previewNav.hidden = valid.length <= 1;
    el.previewIndexLabel.textContent = `${state.previewIndex + 1} / ${valid.length}`;
    el.previewRecipient.textContent = `${student.name} (${student.normalizedPhone})`;
    el.previewBubble.textContent = applyPlaceholders(el.messageInput.value, student.name);
  }

  function updateSendState() {
    const selected = getSelectedValidStudents();
    const hasContent = el.messageInput.value.trim().length > 0 || Boolean(state.attachment);
    const hasConsent = el.consentCheckbox.checked;
    const connected = state.wa.connected;

    const canSend = !state.sending && connected && selected.length > 0 && hasContent && hasConsent;
    el.sendBtn.disabled = !canSend;

    if (state.sending) {
      el.sendBtn.textContent = "Sending Messages...";
      el.sendHint.textContent = "Please wait while messages are sent via WhatsApp Web.";
      return;
    }

    el.sendBtn.textContent =
      selected.length > 0
        ? `Send WhatsApp Message to ${selected.length} Student${selected.length === 1 ? "" : "s"}`
        : "Send WhatsApp Messages";

    if (!connected) {
      el.sendHint.textContent = "Connect your WhatsApp account (top right QR scan) before sending.";
    } else if (state.students.length === 0) {
      el.sendHint.textContent = "Upload an Excel sheet with student names and phone numbers.";
    } else if (selected.length === 0) {
      el.sendHint.textContent = "Select at least one student with a valid WhatsApp number.";
    } else if (!hasContent) {
      el.sendHint.textContent = "Type a message or attach an image, video, or file.";
    } else if (!hasConsent) {
      el.sendHint.textContent = "Confirm student/parent WhatsApp consent above to enable sending.";
    } else {
      el.sendHint.textContent = `Ready to send directly from ${state.wa.senderNumber}.`;
    }
  }

  async function startSending() {
    const recipients = getSelectedValidStudents();
    if (recipients.length === 0) return;

    state.sending = true;
    recipients.forEach((s) => {
      s.sendStatus = "pending";
      s.sendDetail = "Queued";
    });
    renderTable();
    updateSendState();

    el.sendProgressWrap.hidden = false;
    el.sendProgressBar.style.width = "0%";
    el.sendProgressText.textContent = `Starting delivery to ${recipients.length} student(s)...`;

    let processed = 0;
    let sentCount = 0;
    let failedCount = 0;

    try {
      const formData = new FormData();
      formData.append("messageTemplate", el.messageInput.value);
      formData.append("consentConfirmed", String(el.consentCheckbox.checked));
      formData.append(
        "recipients",
        JSON.stringify(
          recipients.map((s) => ({
            id: s.id,
            name: s.name,
            phone: s.normalizedPhone
          }))
        )
      );
      if (state.attachment) {
        formData.append("attachment", state.attachment);
      }

      const res = await fetch("/api/messages/send", {
        method: "POST",
        body: formData
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to send messages.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      const byId = new Map(state.students.map((s) => [s.id, s]));

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.trim()) continue;
          const evt = JSON.parse(line);
          if (evt.type === "progress") {
            const st = byId.get(evt.id);
            if (st) {
              st.sendStatus = evt.status;
              st.sendDetail = evt.detail || "";
            }
            if (evt.status === "sent" || evt.status === "failed") {
              processed += 1;
              if (evt.status === "sent") sentCount += 1;
              if (evt.status === "failed") failedCount += 1;
              const pct = Math.round((processed / recipients.length) * 100);
              el.sendProgressBar.style.width = `${pct}%`;
              el.sendProgressText.textContent = `Processed ${processed} of ${recipients.length} (${sentCount} sent, ${failedCount} failed)`;
            }
            renderTable();
          } else if (evt.type === "done") {
            el.sendProgressBar.style.width = "100%";
            el.sendProgressText.textContent = `Completed: ${evt.sent} sent, ${evt.failed} failed.`;
          }
        }
      }

      showToast(`Finished: ${sentCount} sent, ${failedCount} failed.`);
    } catch (err) {
      showToast(err.message || "Sending interrupted.");
      el.sendProgressText.textContent = err.message || "Sending failed.";
    } finally {
      state.sending = false;
      renderTable();
      updateSendState();
    }
  }

  init();
})();

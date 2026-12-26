import { PWA_I18N, detectLocale } from "./i18n.js";

const BACKEND_BASE = "https://seniorfuchs-backend.seniorfuchs-backend.workers.dev";
const STORAGE_KEY = "seniorfuchs_pwa_state_v1";
const MAX_TIMELINE = 25;

function randomHex(byteCount) {
  const bytes = new Uint8Array(byteCount);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function defaultState() {
  return {
    deviceId: "sf_" + randomHex(12),
    deviceSecret: randomHex(32),
    locale: null,
    paired: false,
    protectedDeviceId: null,
    contactName: "",
    contactPhone: "",
    alertState: "calm", // "calm" | "alarm" | "handled" | "all_clear"
    alertTitle: "",
    alertBody: "",
    alertIsTest: false,
    pushEnabled: false,
    timeline: [],
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = defaultState();
      saveState(fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw);
    const base = defaultState();
    return {
      ...base,
      ...parsed,
      deviceId: typeof parsed.deviceId === "string" && parsed.deviceId.length >= 16 ? parsed.deviceId : base.deviceId,
      deviceSecret: typeof parsed.deviceSecret === "string" && parsed.deviceSecret.length >= 32 ? parsed.deviceSecret : base.deviceSecret,
      timeline: Array.isArray(parsed.timeline) ? parsed.timeline.slice(0, MAX_TIMELINE) : [],
    };
  } catch {
    const fresh = defaultState();
    saveState(fresh);
    return fresh;
  }
}

function saveState(next) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Speicher voll oder blockiert
  }
}

let state = loadState();
let locale = detectLocale(state.locale);
let linkedStatus = null;
let swRegistration = null;

function t(key, vars = {}) {
  const dict = PWA_I18N[locale] || PWA_I18N.de;
  let str = dict[key] ?? PWA_I18N.de[key] ?? key;
  for (const [k, v] of Object.entries(vars)) {
    str = str.replaceAll(`{${k}}`, String(v));
  }
  return str;
}

function setText(el, key, vars) {
  if (el) el.textContent = t(key, vars);
}

function applyStaticTranslations() {
  document.documentElement.lang = locale;
  const langSelect = document.getElementById("lang-select");
  if (langSelect) langSelect.value = locale;
  setText(document.getElementById("brand-sub"), "brandSub");
  const infoBtn = document.getElementById("btn-info");
  if (infoBtn) infoBtn.setAttribute("aria-label", t("infoAria"));
  setText(document.getElementById("pair-heading"), "pairHeading");
  setText(document.querySelector("#view-pair .hero-card .muted"), "pairLead");
  setText(document.querySelector('label[for="pair-code"]'), "codeLabel");
  const pc = document.getElementById("pair-code");
  if (pc) pc.placeholder = t("codePlaceholder");
  const pb = document.getElementById("btn-pair");
  if (pb && !pb.disabled) pb.textContent = t("pairBtn");
  setText(document.querySelector("#ios-install-hint-pair h2"), "iosTipHeading");
  setText(document.querySelector("#ios-install-hint-pair p"), "iosTipBody");
  setText(document.querySelector(".honest-note"), "honestNote");
  setText(document.querySelector("#card-alarm .badge"), "alarmBadge");
  setText(document.querySelector("#card-handled .badge"), "handledBadge");
  setText(document.getElementById("handled-title"), "handledTitle");
  setText(document.getElementById("btn-handled-reset"), "handledBack");
  setText(document.getElementById("btn-calm-call"), "callNow");
  const rb = document.getElementById("btn-ring-open");
  if (rb && !rb.disabled) rb.textContent = t("ringBtn");
  setText(document.getElementById("btn-edit-name"), "editNameBtn");
  const rf = document.getElementById("btn-refresh");
  if (rf) rf.textContent = t("refreshBtn");
  setText(document.querySelector("#card-push h2"), "pushTitle");
  setText(document.getElementById("ios-install-hint-connected"), "iosTipBody");
  setText(document.querySelector("#card-push .small-note"), "pushSmallNote");
  setText(document.querySelector(".section-heading"), "timelineTitle");
  setText(document.getElementById("btn-unlink-open"), "unlinkBtn");
  const footerLinks = document.querySelectorAll(".app-footer a");
  if (footerLinks[0]) footerLinks[0].textContent = t("footAbout");
  if (footerLinks[1]) footerLinks[1].textContent = t("footPrivacy");
  if (footerLinks[2]) footerLinks[2].textContent = t("footImprint");
  setText(document.getElementById("dialog-name-title"), "dlgNameTitle");
  setText(document.querySelector("#dialog-name .muted"), "dlgNameBody");
  setText(document.querySelector('label[for="input-contact-name"]'), "dlgNameLabel");
  setText(document.querySelector('label[for="input-contact-phone"]'), "dlgPhoneLabel");
  setText(document.querySelector('#dialog-name button[value="cancel"]'), "cancel");
  setText(document.querySelector('#dialog-name button[value="save"]'), "save");
  setText(document.getElementById("dialog-ring-title"), "dlgRingTitle");
  setText(document.querySelector("#dialog-ring .muted"), "dlgRingBody");
  setText(document.querySelector("#dialog-ring .checkbox-row span"), "dlgRingFlash");
  setText(document.querySelector('#dialog-ring button[value="cancel"]'), "cancel");
  setText(document.querySelector('#dialog-ring button[value="ring"]'), "dlgRingYes");
  setText(document.getElementById("dialog-unlink-title"), "dlgUnlinkTitle");
  setText(document.querySelector("#dialog-unlink .muted"), "dlgUnlinkBody");
  setText(document.querySelector('#dialog-unlink button[value="cancel"]'), "cancel");
  setText(document.querySelector('#dialog-unlink button[value="unlink"]'), "dlgUnlinkYes");
  setText(document.getElementById("dialog-info-title"), "dlgInfoTitle");
  const infoPs = document.querySelectorAll("#dialog-info p");
  if (infoPs[0]) infoPs[0].textContent = t("dlgInfoP1");
  if (infoPs[1]) infoPs[1].textContent = t("dlgInfoP2");
  if (infoPs[2]) infoPs[2].textContent = t("dlgInfoP3");
  if (infoPs[3]) infoPs[3].textContent = t("dlgInfoP4");
  setText(document.querySelector('#dialog-info button[value="close"]'), "close");
}

function appendTimeline(label, kind = "info") {
  state.timeline = [{ t: Date.now(), l: String(label || ""), k: kind }, ...state.timeline].slice(0, MAX_TIMELINE);
  saveState(state);
}

async function apiPost(path, body) {
  const resp = await fetch(`${BACKEND_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || `http_${resp.status}`);
  }
  return data;
}

async function apiGet(path) {
  const resp = await fetch(`${BACKEND_BASE}${path}`, { method: "GET" });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || `http_${resp.status}`);
  }
  return data;
}

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const output = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) {
    output[i] = raw.charCodeAt(i);
  }
  return output;
}

function isIosDevice() {
  const ua = navigator.userAgent || "";
  const isTouchMac = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return /iPhone|iPad|iPod/i.test(ua) || isTouchMac;
}

function isStandaloneMode() {
  return window.matchMedia?.("(display-mode: standalone)").matches || navigator.standalone === true;
}

function supportsWebPush() {
  return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

function formatRelative(ms) {
  if (!ms || ms <= 0) return "";
  const diffMin = Math.max(0, Math.floor((Date.now() - ms) / 60000));
  if (diffMin < 1) return t("relNow");
  if (diffMin < 60) return t("relMin", { m: diffMin });
  return t("relHour", { h: Math.floor(diffMin / 60) });
}

function formatDateTime(ms) {
  try {
    return new Intl.DateTimeFormat(locale, {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(ms));
  } catch {
    return "";
  }
}

function mapError(code) {
  switch (code) {
    case "invalid_code":
      return t("errInvalidCode");
    case "code_not_found":
      return t("errNotFound");
    case "code_expired":
      return t("errExpired");
    case "max_links_reached":
      return t("errMaxLinks");
    case "ring_cooldown":
      return t("errCooldown");
    default:
      return t("errNetwork");
  }
}

function playForegroundChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [587.33, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.22);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.22);
      gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.22 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.22 + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.22);
      osc.stop(now + idx * 0.22 + 0.22);
    });
  } catch {
    // Autoplay-Policy auf Mobilgeräten ignorieren
  }
}

// DOM refs
const viewPair = document.getElementById("view-pair");
const viewConnected = document.getElementById("view-connected");
const iosHintPair = document.getElementById("ios-install-hint-pair");
const iosHintConnected = document.getElementById("ios-install-hint-connected");
const pairForm = document.getElementById("pair-form");
const pairCodeInput = document.getElementById("pair-code");
const pairError = document.getElementById("pair-error");
const btnPair = document.getElementById("btn-pair");

const cardAlarm = document.getElementById("card-alarm");
const alarmTitle = document.getElementById("alarm-title");
const alarmBody = document.getElementById("alarm-body");
const btnAlarmCall = document.getElementById("btn-alarm-call");
const btnAlarmAck = document.getElementById("btn-alarm-ack");

const cardHandled = document.getElementById("card-handled");
const handledBody = document.getElementById("handled-body");
const btnHandledReset = document.getElementById("btn-handled-reset");

const cardCalm = document.getElementById("card-calm");
const contactNameEl = document.getElementById("contact-name");
const statusMetaEl = document.getElementById("status-meta");
const statusPillEl = document.getElementById("status-pill");
const statusPillTextEl = document.getElementById("status-pill-text");
const statusNoteEl = document.getElementById("status-note");
const btnCalmCall = document.getElementById("btn-calm-call");
const btnRingOpen = document.getElementById("btn-ring-open");
const ringFeedback = document.getElementById("ring-feedback");
const btnEditName = document.getElementById("btn-edit-name");
const btnRefresh = document.getElementById("btn-refresh");

const pushBadge = document.getElementById("push-badge");
const pushText = document.getElementById("push-text");
const btnPushToggle = document.getElementById("btn-push-toggle");
const pushFeedback = document.getElementById("push-feedback");
const timelineList = document.getElementById("timeline-list");
const btnUnlinkOpen = document.getElementById("btn-unlink-open");
const btnInfo = document.getElementById("btn-info");

const dialogName = document.getElementById("dialog-name");
const inputContactName = document.getElementById("input-contact-name");
const inputContactPhone = document.getElementById("input-contact-phone");
const dialogRing = document.getElementById("dialog-ring");
const inputRingFlash = document.getElementById("input-ring-flash");
const dialogUnlink = document.getElementById("dialog-unlink");
const dialogInfo = document.getElementById("dialog-info");

// Light-dismiss Fallback für Browser ohne closedby (z. B. Safari)
if (!("closedBy" in HTMLDialogElement.prototype)) {
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener("pointerdown", (e) => {
      pressedOutside = outside(e, dialog);
    });
    dialog.addEventListener("pointerup", (e) => {
      if (pressedOutside && outside(e, dialog)) dialog.close();
    });
  }
}

function renderStatusMeta() {
  if (!linkedStatus || !linkedStatus.lastPingAtMs) {
    return t("metaDefault");
  }
  const rel = formatRelative(linkedStatus.lastPingAtMs);
  const battery = typeof linkedStatus.batteryPercent === "number" ? linkedStatus.batteryPercent : null;
  if (linkedStatus.paused) {
    return battery !== null ? t("metaPausedBat", { b: battery }) : t("metaPaused");
  }
  if (linkedStatus.nightModeActive) {
    return battery !== null ? t("metaNightBat", { b: battery }) : t("metaNight", { r: rel });
  }
  return battery !== null ? t("metaLiveBat", { r: rel, b: battery }) : t("metaLive", { r: rel });
}

function renderTimeline() {
  timelineList.replaceChildren();
  if (!state.timeline.length) {
    const li = document.createElement("li");
    li.className = "muted";
    li.textContent = t("timelineEmpty");
    timelineList.append(li);
    return;
  }
  for (const entry of state.timeline) {
    const li = document.createElement("li");
    li.className = "timeline-item";
    const dot = document.createElement("span");
    dot.className = `timeline-dot ${entry.k || "info"}`;
    dot.setAttribute("aria-hidden", "true");
    const text = document.createElement("span");
    text.textContent = `${formatDateTime(entry.t)} · ${entry.l}`;
    li.append(dot, text);
    timelineList.append(li);
  }
}

async function renderPushStatus() {
  const needsIosInstall = isIosDevice() && !isStandaloneMode();
  iosHintPair.hidden = !needsIosInstall;
  iosHintConnected.hidden = !needsIosInstall;

  if (needsIosInstall) {
    pushBadge.textContent = t("pushBadgeHome");
    pushBadge.className = "badge badge-neutral";
    pushText.textContent = t("pushDescHome");
    btnPushToggle.hidden = true;
    return;
  }

  if (!supportsWebPush()) {
    pushBadge.textContent = t("pushBadgeNA");
    pushBadge.className = "badge badge-neutral";
    pushText.textContent = t("pushDescNA");
    btnPushToggle.hidden = true;
    return;
  }

  btnPushToggle.hidden = false;
  let activeSub = null;
  if (swRegistration?.pushManager) {
    activeSub = await swRegistration.pushManager.getSubscription().catch(() => null);
  }

  if (activeSub && Notification.permission === "granted") {
    state.pushEnabled = true;
    saveState(state);
    pushBadge.textContent = t("pushBadgeOn");
    pushBadge.className = "badge badge-ok";
    pushText.textContent = t("pushDescOn");
    btnPushToggle.textContent = t("pushDisableBtn");
  } else if (Notification.permission === "denied") {
    pushBadge.textContent = t("pushBadgeBlocked");
    pushBadge.className = "badge badge-neutral";
    pushText.textContent = t("pushDescBlocked");
    btnPushToggle.textContent = t("pushRecheckBtn");
  } else {
    state.pushEnabled = false;
    saveState(state);
    pushBadge.textContent = t("pushBadgeOff");
    pushBadge.className = "badge badge-neutral";
    pushText.textContent = t("pushDescOff");
    btnPushToggle.textContent = t("pushEnableBtn");
  }
}

function render() {
  viewPair.hidden = state.paired;
  viewConnected.hidden = !state.paired;

  if (!state.paired) {
    void renderPushStatus();
    return;
  }

  const displayName = state.contactName.trim() || t("contactDefault");
  const phoneClean = state.contactPhone.replace(/[^0-9+\- /]/g, "").trim();
  const telHref = phoneClean ? `tel:${phoneClean.replace(/\s+/g, "")}` : "tel:";

  contactNameEl.textContent = displayName;
  btnAlarmCall.href = telHref;
  btnAlarmCall.textContent = phoneClean ? t("callNow") : t("openDialer");
  btnCalmCall.href = telHref;
  btnCalmCall.hidden = !phoneClean;

  cardAlarm.hidden = state.alertState !== "alarm";
  cardHandled.hidden = state.alertState !== "handled";
  cardCalm.hidden = state.alertState === "alarm" || state.alertState === "handled";

  if (state.alertState === "alarm") {
    alarmTitle.textContent = state.alertTitle || (state.contactName.trim() ? t("alarmTitleNamed", { name: displayName }) : t("alarmTitleDefault"));
    alarmBody.textContent = state.alertBody || t("alarmBodyDefault");
    btnAlarmAck.textContent = state.alertIsTest ? t("testDoneBtn") : t("ackBtn");
  } else if (state.alertState === "handled") {
    handledBody.textContent = state.alertBody || t("handledBodyDefault");
  }

  statusMetaEl.textContent = renderStatusMeta();
  const remotePaused = linkedStatus?.paused === true;
  if (remotePaused) {
    statusPillEl.className = "pill pill-paused";
    statusPillTextEl.textContent = t("statusPaused");
    statusNoteEl.textContent = linkedStatus.pausedUntilMs
      ? t("notePausedUntil", { dt: formatDateTime(linkedStatus.pausedUntilMs) })
      : t("notePausedManual");
  } else {
    statusPillEl.className = "pill pill-ok";
    statusPillTextEl.textContent = state.alertState === "all_clear" ? t("statusAllClear") : t("statusOk");
    statusNoteEl.textContent = t("noteOk");
  }

  renderTimeline();
  void renderPushStatus();
}

function applyIncomingEvent(data) {
  if (!data || !data.type) return;
  const title = typeof data.title === "string" ? data.title : "SeniorFuchs";
  const body = typeof data.body === "string" ? data.body : "";

  switch (data.type) {
    case "paired":
      state.paired = true;
      if (data.protectedDeviceId) state.protectedDeviceId = data.protectedDeviceId;
      appendTimeline(t("timelineLinked"), "ok");
      break;
    case "alert":
    case "deadman_alert":
    case "test_alert":
      state.alertState = "alarm";
      state.alertTitle = title;
      state.alertBody = body;
      state.alertIsTest = data.type === "test_alert";
      appendTimeline(title, "alarm");
      playForegroundChime();
      break;
    case "handled":
      state.alertState = "handled";
      state.alertBody = body || "Eine andere Vertrauensperson hat die Meldung übernommen.";
      appendTimeline(title, "handled");
      break;
    case "all_clear":
      state.alertState = "all_clear";
      state.alertTitle = "";
      state.alertBody = "";
      state.alertIsTest = false;
      appendTimeline(title, "ok");
      break;
    case "unpaired":
      state.paired = false;
      state.protectedDeviceId = null;
      state.alertState = "calm";
      linkedStatus = null;
      appendTimeline(title, "info");
      break;
    case "phone_found":
      appendTimeline(title, "ok");
      break;
    default:
      appendTimeline(title, "info");
      break;
  }
  saveState(state);
  render();
}

async function syncPushSubscriptionIfGranted() {
  if (!state.paired || !supportsWebPush() || !swRegistration?.pushManager) return;
  if (Notification.permission !== "granted") return;
  const sub = await swRegistration.pushManager.getSubscription().catch(() => null);
  await apiPost("/registerDevice", {
    deviceId: state.deviceId,
    deviceSecret: state.deviceSecret,
    role: "trusted",
    locale,
    ...(sub ? { webPushSubscription: sub.toJSON() } : {}),
  }).catch(() => {});
}

async function refreshStatus() {
  if (!state.paired) return;
  try {
    const resp = await apiPost("/getLinkedStatus", {
      deviceId: state.deviceId,
      deviceSecret: state.deviceSecret,
      protectedDeviceId: state.protectedDeviceId || undefined,
    });
    if (!resp.linked) {
      state.paired = false;
      state.protectedDeviceId = null;
      linkedStatus = null;
      saveState(state);
      render();
      return;
    }
    linkedStatus = resp;
    if (resp.protectedDeviceId) state.protectedDeviceId = resp.protectedDeviceId;
    if (resp.status === "alert_sent" || resp.status === "deadman_alert_sent") {
      if (state.alertState !== "alarm") {
        state.alertState = "alarm";
        state.alertIsTest = false;
        state.alertTitle = "";
        state.alertBody = "";
      }
    } else if (resp.status === "handled" && state.alertState === "alarm") {
      state.alertState = "handled";
    } else if (resp.status === "ok" && (state.alertState === "alarm" && !state.alertIsTest || state.alertState === "handled")) {
      state.alertState = "all_clear";
    }
    saveState(state);
    render();
  } catch {
    render();
  }
}

async function togglePush() {
  pushFeedback.hidden = true;
  if (!supportsWebPush() || !swRegistration) return;

  const existing = await swRegistration.pushManager.getSubscription().catch(() => null);
  if (existing && Notification.permission === "granted") {
    btnPushToggle.disabled = true;
    try {
      await existing.unsubscribe().catch(() => {});
      await apiPost("/registerDevice", {
        deviceId: state.deviceId,
        deviceSecret: state.deviceSecret,
        role: "trusted",
        locale,
        clearPushToken: true,
      }).catch(() => {});
      state.pushEnabled = false;
      saveState(state);
      pushFeedback.textContent = t("pushDisabledMsg");
      pushFeedback.hidden = false;
    } finally {
      btnPushToggle.disabled = false;
      await renderPushStatus();
    }
    return;
  }

  btnPushToggle.disabled = true;
  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      pushFeedback.textContent = t("pushDeniedMsg");
      pushFeedback.hidden = false;
      return;
    }
    const keyResp = await apiGet("/vapidPublicKey");
    const sub = await swRegistration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(keyResp.publicKey),
    });
    await apiPost("/registerDevice", {
      deviceId: state.deviceId,
      deviceSecret: state.deviceSecret,
      role: "trusted",
      locale,
      webPushSubscription: sub.toJSON(),
    });
    state.pushEnabled = true;
    saveState(state);
    pushFeedback.textContent = t("pushEnabledMsg");
    pushFeedback.hidden = false;
  } catch {
    pushFeedback.textContent = t("pushErrorMsg");
    pushFeedback.hidden = false;
  } finally {
    btnPushToggle.disabled = false;
    await renderPushStatus();
  }
}

// Event listeners
const langSelectEl = document.getElementById("lang-select");
if (langSelectEl) {
  langSelectEl.addEventListener("change", () => {
    locale = detectLocale(langSelectEl.value);
    state.locale = locale;
    saveState(state);
    applyStaticTranslations();
    render();
    if (state.paired) {
      void apiPost("/registerDevice", {
        deviceId: state.deviceId,
        deviceSecret: state.deviceSecret,
        role: "trusted",
        locale,
      }).catch(() => {});
    }
  });
}

pairForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  pairError.hidden = true;
  const clean = pairCodeInput.value.replace(/\D/g, "");
  if (clean.length !== 6) {
    pairError.textContent = t("errInvalidCode");
    pairError.hidden = false;
    pairCodeInput.focus();
    return;
  }
  btnPair.disabled = true;
  btnPair.textContent = t("pairingBtn");
  try {
    const existingSub = swRegistration?.pushManager
      ? await swRegistration.pushManager.getSubscription().catch(() => null)
      : null;
    await apiPost("/registerDevice", {
      deviceId: state.deviceId,
      deviceSecret: state.deviceSecret,
      role: "trusted",
      locale,
      ...(existingSub ? { webPushSubscription: existingSub.toJSON() } : {}),
    });
    const redeem = await apiPost("/redeemPairingCode", {
      deviceId: state.deviceId,
      deviceSecret: state.deviceSecret,
      code: clean,
    });
    state.paired = true;
    state.protectedDeviceId = redeem.protectedDeviceId;
    state.alertState = "calm";
    appendTimeline(t("timelineLinked"), "ok");
    pairCodeInput.value = "";
    render();
    await refreshStatus();
  } catch (err) {
    pairError.textContent = mapError(err.message);
    pairError.hidden = false;
  } finally {
    btnPair.disabled = false;
    btnPair.textContent = t("pairBtn");
  }
});

btnAlarmAck.addEventListener("click", async () => {
  if (state.alertIsTest) {
    state.alertState = "calm";
    state.alertIsTest = false;
    state.alertTitle = "";
    state.alertBody = "";
    saveState(state);
    render();
    return;
  }
  btnAlarmAck.disabled = true;
  try {
    if (state.paired && state.protectedDeviceId) {
      await apiPost("/acknowledgeAlert", {
        deviceId: state.deviceId,
        deviceSecret: state.deviceSecret,
        protectedDeviceId: state.protectedDeviceId,
      });
      state.alertBody = t("handledDone");
    }
  } catch {
    state.alertBody = t("handledOffline");
  } finally {
    btnAlarmAck.disabled = false;
  }
  state.alertState = "handled";
  appendTimeline(t("timelineHandled"), "handled");
  saveState(state);
  render();
});

btnHandledReset.addEventListener("click", () => {
  state.alertState = "calm";
  state.alertTitle = "";
  state.alertBody = "";
  saveState(state);
  render();
});

btnRefresh.addEventListener("click", async () => {
  btnRefresh.textContent = t("refreshingBtn");
  await refreshStatus();
  btnRefresh.textContent = t("refreshBtn");
});

btnPushToggle.addEventListener("click", () => {
  void togglePush();
});

btnInfo.addEventListener("click", () => dialogInfo.showModal());
dialogInfo.addEventListener("close", () => {
  dialogInfo.returnValue = "";
});

btnEditName.addEventListener("click", () => {
  inputContactName.value = state.contactName;
  inputContactPhone.value = state.contactPhone;
  dialogName.showModal();
});
dialogName.addEventListener("close", () => {
  const action = dialogName.returnValue;
  dialogName.returnValue = "";
  if (action === "save") {
    state.contactName = inputContactName.value.trim().slice(0, 40);
    state.contactPhone = inputContactPhone.value.replace(/[^0-9+\- /]/g, "").trim().slice(0, 30);
    saveState(state);
    render();
  }
});

btnRingOpen.addEventListener("click", () => {
  ringFeedback.hidden = true;
  dialogRing.showModal();
});
dialogRing.addEventListener("close", async () => {
  const action = dialogRing.returnValue;
  dialogRing.returnValue = "";
  if (action !== "ring" || !state.paired) return;
  btnRingOpen.disabled = true;
  btnRingOpen.textContent = t("ringBusy");
  try {
    const resp = await apiPost("/ringDevice", {
      deviceId: state.deviceId,
      deviceSecret: state.deviceSecret,
      protectedDeviceId: state.protectedDeviceId || undefined,
      flash: inputRingFlash.checked,
    });
    ringFeedback.textContent = resp.sent > 0 ? t("ringSent") : t("ringUnreachable");
  } catch (err) {
    ringFeedback.textContent = mapError(err.message);
  } finally {
    ringFeedback.hidden = false;
    btnRingOpen.disabled = false;
    btnRingOpen.textContent = t("ringBtn");
  }
});

btnUnlinkOpen.addEventListener("click", () => dialogUnlink.showModal());
dialogUnlink.addEventListener("close", async () => {
  const action = dialogUnlink.returnValue;
  dialogUnlink.returnValue = "";
  if (action !== "unlink") return;
  const prevId = state.deviceId;
  const prevSecret = state.deviceSecret;
  const prevProtected = state.protectedDeviceId;
  try {
    const sub = await swRegistration?.pushManager?.getSubscription().catch(() => null);
    if (sub) await sub.unsubscribe().catch(() => {});
    await apiPost("/unpairDevice", {
      deviceId: prevId,
      deviceSecret: prevSecret,
      protectedDeviceId: prevProtected || undefined,
    }).catch(() => {});
  } finally {
    state = defaultState();
    linkedStatus = null;
    saveState(state);
    render();
  }
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && state.paired) {
    void refreshStatus();
  }
});

async function init() {
  // Optionales Vorausfüllen via ?code=123456
  const params = new URLSearchParams(window.location.search);
  const queryCode = (params.get("code") || "").replace(/\D/g, "").slice(0, 6);
  if (queryCode.length === 6 && !state.paired) {
    pairCodeInput.value = `${queryCode.slice(0, 3)} ${queryCode.slice(3, 6)}`;
  }

  applyStaticTranslations();
  render();

  if ("serviceWorker" in navigator) {
    try {
      swRegistration = await navigator.serviceWorker.register("/seniorfuchs/app/sw.js", {
        scope: "/seniorfuchs/app/",
      });
      navigator.serviceWorker.addEventListener("message", (event) => {
        if (event.data?.kind === "seniorfuchs-push") {
          applyIncomingEvent(event.data.payload);
        }
      });
    } catch {
      // Ohne SW bleibt manuelle Nutzung möglich
    }
  }

  if (state.paired) {
    await refreshStatus();
    await syncPushSubscriptionIfGranted();
  }
  await renderPushStatus();
}

void init();

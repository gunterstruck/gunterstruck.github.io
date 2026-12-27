(function () {
  "use strict";

  const API_BASE = "https://wegfuchs-backend.seniorfuchs-backend.workers.dev";
  const STORAGE_KEY = "wegfuchs_trusted_v1";
  const APP_BASE = location.pathname.startsWith("/begleitfuchs/") ? "/begleitfuchs/app" : "/wegfuchs/app";

  const STRINGS = {
    de: {
      brandTitle: "BegleitFuchs",
      brandSub: "Vertrauensperson · Frei unterwegs. Gut verbunden.",
      langBtn: "EN",
      pushTitle: "Push-Meldungen auf diesem Gerät",
      pushHint: "Bitte aktiviere Benachrichtigungen, damit Probe-Nachrichten und Alarme sofort automatisch ankommen (auf dem iPhone zuerst über „Teilen → Zum Home-Bildschirm“ speichern).",
      pushDeniedHint: "Benachrichtigungen sind auf diesem Gerät aktuell blockiert. Öffne Android-Einstellungen → Apps → BegleitFuchs (bzw. Chrome) → Benachrichtigungen → Zulassen, und tippe dann unten auf „Push jetzt verbinden“.",
      pushSyncHint: "Berechtigung ist erteilt – Push-Abo wird noch mit dem Server verbunden. Tippe kurz auf „Push jetzt verbinden“.",
      pushBtn: "🔔 Benachrichtigungen jetzt erlauben",
      pushBtnRetry: "🔄 Push jetzt verbinden",
      pushBadgeOff: "⚠️ Push noch nicht aktiviert",
      pushBadgeDenied: "⚠️ Benachrichtigungen blockiert",
      pushBadgeSyncing: "⏳ Push noch nicht am Server registriert",
      pushActiveShort: "✓ Push-Meldungen aktiv",
      localTestBtnShort: "🔔 Test",
      localTestTitle: "BegleitFuchs · Test-Meldung funktioniert",
      localTestBody: "Genau so erscheinen hier echte Probe-Nachrichten und Alarme vom verbundenen Handy.",
      bannerNewBadge: "Neue Meldung",
      bannerAlertBadge: "BITTE NACHSEHEN",
      bannerMapBtn: "📍 Standort auf Karte öffnen ↗",
      bannerReceivedAt: "Eingegangen um",
      pushUnsupported: "Dieser Browser unterstützt hier kein Web-Push (Live-Status-Abruf funktioniert trotzdem).",
      pairTitle: "Mit einem Handy verbinden",
      pairHint: "Gib den 6-stelligen Code aus der BegleitFuchs-App ein – oder scanne einfach den QR-Code.",
      codeLabel: "6-stelliger Code",
      nameLabel: "Name (bleibt nur lokal auf deinem Gerät)",
      phoneLabel: "Telefonnummer für Direkt-Anruf (optional, nur lokal)",
      pairBtn: "Jetzt verbinden",
      refreshBtn: "Status aktualisieren",
      addAnotherBtn: "+ Weiteres Handy",
      honestFoot: "„Alles ist gut“ bzw. „Gut zurück“ bedeutet ausschließlich erkannte Rückkehr/Aktivität oder Bestätigung. Kein medizinischer Notruf (112).",
      statusHome: "Zuhause · GPS ruht",
      statusIdle: "Gut verbunden · bereit",
      statusOutdoor: "Draußen gut verbunden (Heimzone verlassen)",
      statusTour: "Aktiv-Tour · Bewegungswächter aktiv",
      statusPaused: "☕ Kaffee-Pause aktiv",
      statusAlert: "BITTE NACHSEHEN – Keine Rückmeldung!",
      locationTitle: "Einziger letzter Standort (kein Verlauf)",
      locationPrivacyNote: "Frühere Punkte werden sofort überschrieben und bei Rückkehr gelöscht.",
      locationErased: "Kein Standort gespeichert (zuhause automatisch gelöscht).",
      accuracyPrefix: "Genauigkeit ca. ±",
      callBtn: "Jetzt anrufen",
      ackBtn: "Ich kümmere mich",
      ackDone: "✓ Übernommen – Familie informiert",
      unlinkBtn: "Verbindung lösen",
      defaultName: "Verbundenes Handy",
      lastSeen: "Letzter Kontakt",
      battery: "Akku",
      expectedBack: "Pause bis",
      activities: { walk: "Spaziergang", run: "Joggen", bike: "E-Bike / Rad", hike: "Wandern" },
      events: {
        tour_started: "Aktiv-Tour gestartet (Bewegungswächter)",
        tour_extended: "Tour verlängert",
        tour_paused: "☕ Pause eingelegt",
        tour_resumed: "Pause beendet · wieder unterwegs",
        all_clear: "✓ Entwarnung – Bewegung erkannt",
        returned_safe: "Gut zurück – Standort gelöscht",
        homezone_left: "Heimzone verlassen (unterwegs)",
        homezone_arrived: "Wieder gut zuhause – Standort gelöscht",
        alert_triggered: "Alarm ausgelöst – bitte kurz nachsehen!",
        alert_ack: "Übernommen („Ich kümmere mich“)",
        test_alert: "Probe-Nachricht angekommen – Eure Verbindung steht!",
        battery_low: "🔋 Akku niedrig (< 15 %) – letzter Punkt gesichert",
        battery_ok: "🔋 Akku lädt wieder",
      },
      msgPaired: "Verbunden! Eure Verbindung steht.",
      msgBadCode: "Bitte gib einen gültigen 6-stelligen Code ein.",
      msgErr: "Verbindung fehlgeschlagen – Code prüfen oder kurz später nochmal versuchen.",
      msgAckOk: "Danke! Alle anderen wissen jetzt Bescheid.",
      msgPushOk: "✓ Push-Meldungen sind aktiviert und am Server registriert!",
      msgPushDenied: "Benachrichtigungen sind noch blockiert – bitte in den App-/Browser-Einstellungen zulassen.",
      msgPushErrPrefix: "Push-Registrierung fehlgeschlagen: ",
      msgLocalTestOk: "Lokale Test-Meldung ausgelöst – schau oben im Banner (und in der Statusleiste).",
      confirmUnlink: "Verbindung zu diesem Handy wirklich lösen?",
    },
    en: {
      brandTitle: "BuddyFuchs",
      brandSub: "Trusted Contact · Free outdoors. Well connected.",
      langBtn: "DE",
      pushTitle: "Push notifications on this device",
      pushHint: "Please enable notifications so test notices and alerts arrive automatically right away (on iPhone, first tap Share → Add to Home Screen).",
      pushDeniedHint: "Notifications are currently blocked on this device. Open Settings → Apps → BuddyFuchs (or Chrome) → Notifications → Allow, then tap “Connect push now” below.",
      pushSyncHint: "Permission is granted – push subscription still needs to sync with the server. Tap “Connect push now”.",
      pushBtn: "🔔 Allow notifications now",
      pushBtnRetry: "🔄 Connect push now",
      pushBadgeOff: "⚠️ Push not enabled yet",
      pushBadgeDenied: "⚠️ Notifications blocked",
      pushBadgeSyncing: "⏳ Push not synced to server yet",
      pushActiveShort: "✓ Push active",
      localTestBtnShort: "🔔 Test",
      localTestTitle: "BuddyFuchs · Test notification works",
      localTestBody: "This is how real test notices and alerts from the connected phone appear here.",
      bannerNewBadge: "New notice",
      bannerAlertBadge: "PLEASE CHECK IN",
      bannerMapBtn: "📍 Open last spot on map ↗",
      bannerReceivedAt: "Received at",
      pushUnsupported: "Web Push is unavailable in this browser (live status refresh still works).",
      pairTitle: "Connect to a phone",
      pairHint: "Enter the 6-digit code shown in the BuddyFuchs app – or simply scan its QR code.",
      codeLabel: "6-digit code",
      nameLabel: "Display name (stays strictly local on your device)",
      phoneLabel: "Phone number for direct call (optional, local only)",
      pairBtn: "Connect now",
      refreshBtn: "Refresh status",
      addAnotherBtn: "+ Add another phone",
      honestFoot: "“All is well” / “Back safely” solely means return, activity, or confirmation was recorded. Not a certified medical emergency dispatch (911/112).",
      statusHome: "At home · GPS rests",
      statusIdle: "Well connected · ready",
      statusOutdoor: "Well connected outdoors (left Home Zone)",
      statusTour: "Active Tour · motion watch active",
      statusPaused: "☕ Break active",
      statusAlert: "PLEASE CHECK IN – No reply!",
      locationTitle: "Single latest spot (no history)",
      locationPrivacyNote: "Earlier points are overwritten immediately and erased on safe return.",
      locationErased: "No location stored (erased automatically back at home).",
      accuracyPrefix: "Accuracy approx. ±",
      callBtn: "Call now",
      ackBtn: "I'm on it",
      ackDone: "✓ Handled – family notified",
      unlinkBtn: "Unlink device",
      defaultName: "Connected phone",
      lastSeen: "Last contact",
      battery: "Battery",
      expectedBack: "Break until",
      activities: { walk: "Walk", run: "Run", bike: "E-Bike / Cycle", hike: "Hike" },
      events: {
        tour_started: "Active Tour started (motion watch)",
        tour_extended: "Tour extended",
        tour_paused: "☕ Break started",
        tour_resumed: "Break ended · back outdoors",
        all_clear: "✓ All-clear – motion detected",
        returned_safe: "Back safely – location erased",
        homezone_left: "Left Home Zone (outdoors)",
        homezone_arrived: "Back home safely – location erased",
        alert_triggered: "Alert triggered – please check in!",
        alert_ack: "Handled (“I'm on it”)",
        test_alert: "Test notice received – your link is live!",
        battery_low: "🔋 Low battery (< 15%) – latest spot saved",
        battery_ok: "🔋 Battery charging again",
      },
      msgPaired: "Connected! Your link is active.",
      msgBadCode: "Please enter a valid 6-digit code.",
      msgErr: "Could not connect – please check the code and try again.",
      msgAckOk: "Thank you! Everyone else has been informed.",
      msgPushOk: "✓ Push notifications enabled and synced with server!",
      msgPushDenied: "Notifications are blocked – please allow them in your app/browser settings.",
      msgPushErrPrefix: "Push setup failed: ",
      msgLocalTestOk: "Local test triggered – check the banner above (and your notification shade).",
      confirmUnlink: "Unlink this phone?",
    },
  };

  function randomHex(len) {
    const bytes = new Uint8Array(len);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    const fresh = {
      deviceId: "wf_" + randomHex(12),
      secret: randomHex(24),
      locale: (navigator.language || "de").toLowerCase().startsWith("en") ? "en" : "de",
      profiles: {},
      pushSubscribed: false,
      registered: false,
      lastTravelers: [],
      lastSeenEventMs: 0,
    };
    saveState(fresh);
    return fresh;
  }

  function saveState(st) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch {}
  }

  const state = loadState();
  // Optimistische Initialisierung aus localStorage: verhindert jedes Aufblitzen beim Öffnen!
  let serverHasPushToken = Boolean(state.pushSubscribed);
  let initialSyncDone = false;
  let autoSyncInFlight = false;
  let lastTravelersSig = "";

  const $ = (id) => document.getElementById(id);
  const t = () => STRINGS[state.locale === "en" ? "en" : "de"];

  function announceSR(text) {
    try {
      if (typeof document.ariaNotify === "function") {
        document.ariaNotify(text);
        return;
      }
    } catch {}
    const live = $("srLive");
    if (live) {
      live.textContent = "";
      requestAnimationFrame(() => { live.textContent = text; });
    }
  }

  function playGentleChime(isCritical = false) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const notes = isCritical ? [784, 988, 784, 988] : [587.33, 880];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = isCritical ? "triangle" : "sine";
        osc.frequency.value = freq;
        const start = ctx.currentTime + idx * (isCritical ? 0.19 : 0.16);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(isCritical ? 0.18 : 0.12, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.26);
      });
      setTimeout(() => ctx.close().catch(() => {}), 1400);
    } catch {}
  }

  function showIncomingBanner({ title, body, isCritical = false, mapUrl = null, timestampMs = Date.now() }) {
    const s = t();
    const el = $("incomingBanner");
    const badge = $("bannerBadge");
    el.classList.remove("hidden", "banner-critical");
    if (isCritical) el.classList.add("banner-critical");

    badge.textContent = isCritical ? s.bannerAlertBadge : s.bannerNewBadge;
    badge.className = "pill " + (isCritical ? "pill-alert" : "pill-emerald");
    $("bannerTitle").textContent = title || s.brandTitle;
    $("bannerBody").textContent = body || "";
    $("bannerMeta").textContent = `${s.bannerReceivedAt} ${fmtTime(timestampMs)} Uhr`;

    const mapLink = $("bannerMapLink");
    if (mapUrl) {
      mapLink.href = mapUrl;
      mapLink.textContent = s.bannerMapBtn;
      mapLink.classList.remove("hidden");
    } else {
      mapLink.classList.add("hidden");
    }

    playGentleChime(isCritical);
    announceSR(`${title}. ${body}`);
  }

  function showToast(msg, isErr = false) {
    const el = $("toast");
    el.textContent = msg;
    el.className = "toast show" + (isErr ? " err" : "");
    clearTimeout(showToast._tid);
    showToast._tid = setTimeout(() => { el.className = "toast"; }, 5600);
  }

  function fmtTime(ms) {
    if (!ms) return "–";
    return new Date(ms).toLocaleTimeString(state.locale === "en" ? "en-GB" : "de-DE", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function renderPushCardState() {
    const s = t();
    const card = $("pushCard");
    const badge = $("pushBadge");
    const hint = $("pushHint");
    const btn = $("enablePushBtn");
    const testBtn = $("localPushTestBtn");

    card.classList.remove("hidden", "push-card-warn", "push-card-denied", "push-card-compact");

    const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
    if (!supported) {
      badge.classList.add("hidden");
      hint.textContent = s.pushUnsupported;
      btn.classList.add("hidden");
      testBtn.classList.add("hidden");
      return;
    }

    const perm = Notification.permission;
    if (perm === "granted" && serverHasPushToken) {
      // Ruhiger, schmaler Status-Balken ganz unten – kein Layout-Springen beim Öffnen!
      card.classList.add("push-card-compact");
      badge.textContent = s.pushActiveShort;
      badge.className = "pill pill-ok";
      btn.classList.add("hidden");
      testBtn.textContent = s.localTestBtnShort;
      testBtn.classList.remove("hidden");
    } else if (perm === "granted" && !serverHasPushToken) {
      // Solange der stille Start-Sync noch läuft, KEINE gelbe Warnkarte kurz aufblitzen lassen!
      if (!initialSyncDone || autoSyncInFlight) {
        card.classList.add("hidden");
        return;
      }
      card.classList.add("push-card-warn");
      badge.textContent = s.pushBadgeSyncing;
      badge.className = "pill pill-gold";
      hint.textContent = s.pushSyncHint;
      btn.textContent = s.pushBtnRetry;
      btn.classList.remove("hidden");
      testBtn.classList.add("hidden");
    } else if (perm === "denied") {
      card.classList.add("push-card-denied");
      badge.textContent = s.pushBadgeDenied;
      badge.className = "pill pill-alert";
      hint.textContent = s.pushDeniedHint;
      btn.textContent = s.pushBtnRetry;
      btn.classList.remove("hidden");
      testBtn.classList.add("hidden");
    } else {
      card.classList.add("push-card-warn");
      badge.textContent = s.pushBadgeOff;
      badge.className = "pill pill-gold";
      hint.textContent = s.pushHint;
      btn.textContent = s.pushBtn;
      btn.classList.remove("hidden");
      testBtn.classList.add("hidden");
    }
  }

  function applyTexts() {
    const s = t();
    document.documentElement.lang = state.locale;
    $("brandTitle").textContent = s.brandTitle;
    $("brandSub").textContent = s.brandSub;
    $("langToggle").textContent = s.langBtn;
    $("pushTitle").textContent = s.pushTitle;
    $("localPushTestBtn").textContent = s.localTestBtnShort;
    $("pairTitle").textContent = s.pairTitle;
    $("pairHint").textContent = s.pairHint;
    $("codeLabel").textContent = s.codeLabel;
    $("nameLabel").textContent = s.nameLabel;
    $("phoneLabel").textContent = s.phoneLabel;
    $("pairBtn").textContent = s.pairBtn;
    $("refreshBtn").textContent = s.refreshBtn;
    $("showPairBtn").textContent = s.addAnotherBtn;
    $("honestFoot").textContent = s.honestFoot;
    renderPushCardState();
  }

  async function api(path, method = "GET", body = null) {
    const opts = {
      method,
      headers: {
        "Content-Type": "application/json",
        "X-Device-Id": state.deviceId,
        "X-Device-Secret": state.secret,
      },
    };
    if (body) opts.body = JSON.stringify(body);
    const resp = await fetch(API_BASE + path, opts);
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      const detail = data.host ? `${data.error} (${data.host})` : (data.error || "http_" + resp.status);
      const err = new Error(detail);
      err.status = resp.status;
      throw err;
    }
    return data;
  }

  async function ensureRegistered(webPushSubscription = undefined) {
    const payload = {
      deviceId: state.deviceId,
      secret: state.secret,
      role: "trusted",
      locale: state.locale,
    };
    if (webPushSubscription !== undefined) payload.webPushSubscription = webPushSubscription;
    const res = await api("/api/v1/devices/register", "POST", payload);
    state.registered = true;
    if (typeof res.hasPushToken === "boolean") {
      serverHasPushToken = res.hasPushToken;
      state.pushSubscribed = serverHasPushToken;
    }
    saveState(state);
    return res;
  }

  function urlBase64ToUint8Array(base64String) {
    const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
    const raw = atob(base64);
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i += 1) out[i] = raw.charCodeAt(i);
    return out;
  }

  async function subscribeAndUploadPush({ interactive = true } = {}) {
    const s = t();
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
      if (interactive) showToast(s.pushUnsupported, true);
      return false;
    }
    try {
      let perm = Notification.permission;
      if (perm !== "granted") {
        if (!interactive) return false;
        perm = await Notification.requestPermission();
      }
      if (perm !== "granted") {
        serverHasPushToken = false;
        state.pushSubscribed = false;
        saveState(state);
        renderPushCardState();
        if (interactive) showToast(s.msgPushDenied, true);
        return false;
      }

      const reg = await navigator.serviceWorker.ready;
      const { vapidPublicKey } = await api("/api/v1/webpush/vapid", "GET");
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
        });
      }
      const regRes = await ensureRegistered(sub.toJSON());
      serverHasPushToken = Boolean(regRes.hasPushToken);
      state.pushSubscribed = serverHasPushToken;
      saveState(state);
      renderPushCardState();
      if (interactive) showToast(s.msgPushOk);
      return serverHasPushToken;
    } catch (e) {
      serverHasPushToken = false;
      renderPushCardState();
      if (interactive) showToast(s.msgPushErrPrefix + (e?.message || "unbekannt"), true);
      return false;
    }
  }

  async function selfHealPushIfPermitted() {
    if (autoSyncInFlight) return;
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return;
    if (Notification.permission !== "granted") {
      renderPushCardState();
      return;
    }
    if (serverHasPushToken) return;
    autoSyncInFlight = true;
    try {
      await subscribeAndUploadPush({ interactive: false });
    } finally {
      autoSyncInFlight = false;
      renderPushCardState();
    }
  }

  async function triggerLocalBrowserTest() {
    const s = t();
    showIncomingBanner({
      title: s.localTestTitle,
      body: s.localTestBody,
      isCritical: false,
      timestampMs: Date.now(),
    });
    try {
      if ("serviceWorker" in navigator && Notification.permission === "granted") {
        const reg = await navigator.serviceWorker.ready;
        await reg.showNotification(s.localTestTitle, {
          body: s.localTestBody,
          icon: `${APP_BASE}/icon-192.png`,
          badge: `${APP_BASE}/badge-96.png`,
          tag: "begleitfuchs-local-test",
          renotify: true,
        });
      }
    } catch {}
    showToast(s.msgLocalTestOk);
  }

  function detectNewIncomingEvents(travelers, serverTimeMs) {
    const s = t();
    const nowRef = Number(serverTimeMs || Date.now());
    let maxSeen = Number(state.lastSeenEventMs || 0);
    const isFirstSync = maxSeen === 0;
    let newestNotable = null;

    for (const tr of travelers || []) {
      const prof = state.profiles[tr.deviceId] || {};
      const who = prof.name || s.defaultName;
      for (const ev of tr.recentEvents || []) {
        const ts = Number(ev.createdAtMs || 0);
        const isNotableKind = ["test_alert", "alert_triggered", "all_clear", "battery_low", "homezone_left", "homezone_arrived", "returned_safe"].includes(ev.kind);
        const isVeryRecentAlertOrTest = (ev.kind === "test_alert" || ev.kind === "alert_triggered") && (nowRef - ts <= 90_000);
        if (ts > maxSeen) {
          maxSeen = ts;
          if (isNotableKind && (!isFirstSync || isVeryRecentAlertOrTest)) {
            if (!newestNotable || ts > newestNotable.ts) {
              newestNotable = {
                ts,
                who,
                kind: ev.kind,
                isCritical: ev.kind === "alert_triggered",
                mapUrl: tr.lastLocation ? tr.lastLocation.mapUrl : null,
              };
            }
          }
        }
      }
    }

    const nextWatermark = isFirstSync ? Math.max(maxSeen, nowRef) : maxSeen;
    if (nextWatermark > Number(state.lastSeenEventMs || 0)) {
      state.lastSeenEventMs = nextWatermark;
      saveState(state);
    }

    if (newestNotable) {
      const desc = s.events[newestNotable.kind] || newestNotable.kind;
      showIncomingBanner({
        title: `${s.brandTitle} · ${newestNotable.who}`,
        body: desc,
        isCritical: newestNotable.isCritical,
        mapUrl: newestNotable.mapUrl,
        timestampMs: newestNotable.ts,
      });
    }
  }

  function renderTravelers(travelers, { isCacheHydration = false } = {}) {
    const s = t();
    const wrap = $("travelersWrap");

    if (!travelers || travelers.length === 0) {
      wrap.innerHTML = "";
      wrap.classList.add("hidden");
      $("refreshRow").classList.add("hidden");
      lastTravelersSig = "";
      // Beim allerersten Cache-Start nach Update nicht kurz die Kopplungskarte aufblitzen lassen,
      // falls lokal bereits gekoppelte Profile existieren:
      const hasKnownProfiles = Object.keys(state.profiles || {}).length > 0;
      if (!isCacheHydration || !hasKnownProfiles || $("pairCard").dataset.manualOpen) {
        $("pairCard").classList.remove("hidden");
      }
      return;
    }

    wrap.classList.remove("hidden");
    $("refreshRow").classList.remove("hidden");
    if (!$("pairCard").dataset.manualOpen) $("pairCard").classList.add("hidden");

    const sig = JSON.stringify(travelers) + "|" + state.locale + "|" + JSON.stringify(state.profiles || {});
    if (sig === lastTravelersSig) return;
    lastTravelersSig = sig;

    wrap.innerHTML = "";

    travelers.forEach((tr) => {
      const prof = state.profiles[tr.deviceId] || {};
      const title = prof.name || s.defaultName;
      const card = document.createElement("article");
      card.className = "card" + (tr.alertActive ? " alert-card" : "");

      let pillClass = "pill-ok";
      let statusText = s.statusIdle;
      if (tr.alertActive) {
        pillClass = "pill-alert";
        statusText = s.statusAlert;
      } else if (tr.mode === "paused") {
        pillClass = "pill-gold";
        const until = tr.tourExpectedReturnMs ? ` (${s.expectedBack} ${fmtTime(tr.tourExpectedReturnMs)})` : "";
        statusText = `${s.statusPaused}${until}`;
      } else if (tr.mode === "tour_running") {
        pillClass = "pill-gold";
        const act = s.activities[tr.tourActivity] || s.activities.walk;
        statusText = `${s.statusTour} (${act})`;
      } else if (tr.mode === "home_outdoor") {
        pillClass = "pill-gold";
        statusText = s.statusOutdoor;
      } else if (tr.mode === "home_at_home") {
        pillClass = "pill-ok";
        statusText = s.statusHome;
      }

      const metaParts = [`${s.lastSeen}: ${fmtTime(tr.lastSeenAtMs)}`];
      if (tr.batteryPercent != null) metaParts.push(`${s.battery}: ${tr.batteryPercent} %`);

      let locHtml = `<p class="muted">${s.locationErased}</p>`;
      if (tr.lastLocation) {
        const { lat, lng, accuracyMeters, recordedAtMs, mapUrl } = tr.lastLocation;
        const gUrl = `https://maps.google.com/?q=${lat.toFixed(6)},${lng.toFixed(6)}`;
        const aUrl = `https://maps.apple.com/?ll=${lat.toFixed(6)},${lng.toFixed(6)}&q=${encodeURIComponent(s.brandTitle)}`;
        const acc = accuracyMeters != null ? ` · ${s.accuracyPrefix}${Math.round(accuracyMeters)} m` : "";
        locHtml = `
          <div class="map-box">
            <strong>📍 ${s.locationTitle} (${fmtTime(recordedAtMs)}${acc})</strong>
            <p class="muted" style="font-size:0.8rem;">${s.locationPrivacyNote}</p>
            <div class="map-links">
              <a href="${mapUrl}" target="_blank" rel="noreferrer">OpenStreetMap ↗</a>
              <a href="${gUrl}" target="_blank" rel="noreferrer">Google Maps ↗</a>
              <a href="${aUrl}" target="_blank" rel="noreferrer">Apple Karten ↗</a>
            </div>
          </div>`;
      }

      const actions = [];
      if (prof.phone) {
        actions.push(`<a class="btn ${tr.alertActive ? "btn-red" : "btn-gold"}" href="tel:${encodeURIComponent(prof.phone)}">📞 ${s.callBtn}</a>`);
      }
      if (tr.alertActive) {
        if (tr.alertAckAtMs) {
          actions.push(`<div class="pill pill-ok">${s.ackDone} (${fmtTime(tr.alertAckAtMs)})</div>`);
        } else {
          actions.push(`<button class="btn btn-emerald" data-ack="${tr.deviceId}" type="button">✓ ${s.ackBtn}</button>`);
        }
      }

      const eventsHtml = (tr.recentEvents || [])
        .slice(0, 5)
        .map((ev) => `<li>${fmtTime(ev.createdAtMs)} · ${s.events[ev.kind] || ev.kind}</li>`)
        .join("");

      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <h2>${escapeHtml(title)}</h2>
          <span class="muted" style="font-size:0.8rem;">${metaParts.join(" · ")}</span>
        </div>
        <div class="pill ${pillClass}">${statusText}</div>
        ${locHtml}
        ${actions.join("")}
        ${eventsHtml ? `<ul class="events">${eventsHtml}</ul>` : ""}
        <button class="btn btn-ghost" style="padding:9px 14px;font-size:0.84rem;" data-unlink="${tr.deviceId}" type="button">${s.unlinkBtn}</button>
      `;
      wrap.appendChild(card);
    });

    wrap.querySelectorAll("[data-ack]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        try {
          await api("/api/v1/trusted/ack", "POST", { travelerDeviceId: btn.dataset.ack });
          showToast(t().msgAckOk);
          await refreshStatus();
        } catch {
          showToast(t().msgErr, true);
        }
      });
    });

    wrap.querySelectorAll("[data-unlink]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (!confirm(t().confirmUnlink)) return;
        try {
          await api("/api/v1/pair/unlink", "POST", { partnerDeviceId: btn.dataset.unlink });
          delete state.profiles[btn.dataset.unlink];
          state.lastTravelers = (state.lastTravelers || []).filter((x) => x.deviceId !== btn.dataset.unlink);
          saveState(state);
          await refreshStatus();
        } catch {
          showToast(t().msgErr, true);
        }
      });
    });
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  async function fetchTrustedStatusFast() {
    if (!state.registered && !state.pushSubscribed) {
      await ensureRegistered();
      return api("/api/v1/trusted/status", "GET");
    }
    try {
      return await api("/api/v1/trusted/status", "GET");
    } catch (e) {
      if (e && (e.status === 401 || e.status === 403 || e.status === 404)) {
        await ensureRegistered();
        return api("/api/v1/trusted/status", "GET");
      }
      throw e;
    }
  }

  async function refreshStatus() {
    try {
      const data = await fetchTrustedStatusFast();
      state.registered = true;
      if (typeof data.hasPushToken === "boolean") {
        serverHasPushToken = data.hasPushToken;
        state.pushSubscribed = serverHasPushToken;
      }
      const travelers = data.travelers || [];
      state.lastTravelers = travelers;
      saveState(state);

      if (!serverHasPushToken) {
        await selfHealPushIfPermitted();
      }
      initialSyncDone = true;
      renderPushCardState();
      detectNewIncomingEvents(travelers, data.serverTimeMs);
      renderTravelers(travelers);
    } catch {
      initialSyncDone = true;
      renderPushCardState();
    }
  }

  async function redeemCode() {
    const s = t();
    const code = $("codeInput").value.replace(/\D/g, "");
    if (code.length !== 6) {
      showToast(s.msgBadCode, true);
      return;
    }
    try {
      await ensureRegistered();
      const res = await api("/api/v1/pair/redeem", "POST", { code });
      const name = $("nameInput").value.trim();
      const phone = $("phoneInput").value.trim();
      state.profiles[res.travelerDeviceId] = { name, phone };
      saveState(state);
      $("codeInput").value = "";
      delete $("pairCard").dataset.manualOpen;
      showToast(s.msgPaired);

      // Direkt im Klick-Kontext Push-Rechte anfragen bzw. zum Server synchronisieren!
      if ("Notification" in window && Notification.permission !== "denied") {
        await subscribeAndUploadPush({ interactive: true });
      }
      await refreshStatus();
    } catch {
      showToast(s.msgErr, true);
    }
  }

  async function init() {
    // 1. Synchroner Erst-Render aus lokalem Speicher BEVOR der erste Frame malt (0 ms, 0 Flackern!)
    const params = new URLSearchParams(location.search);
    const urlCode = (params.get("code") || "").replace(/\D/g, "");
    if (urlCode.length === 6) {
      $("codeInput").value = urlCode;
      $("pairCard").dataset.manualOpen = "1";
      $("pairCard").classList.remove("hidden");
    }

    applyTexts();
    renderTravelers(Array.isArray(state.lastTravelers) ? state.lastTravelers : [], { isCacheHydration: true });

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register(`${APP_BASE}/sw.js`).catch(() => {});
      navigator.serviceWorker.addEventListener("message", (ev) => {
        if (ev.data && ev.data.kind === "wegfuchs-push") {
          const p = ev.data.payload || {};
          showIncomingBanner({
            title: p.title || t().brandTitle,
            body: p.body || "",
            isCritical: Boolean(p.isCritical),
            mapUrl: p.mapUrl || null,
            timestampMs: p.sentAtMs || Date.now(),
          });
          state.lastSeenEventMs = Math.max(Number(state.lastSeenEventMs || 0), Number(p.sentAtMs || Date.now()));
          saveState(state);
          refreshStatus();
        }
      });
    }

    $("bannerCloseBtn").addEventListener("click", () => {
      $("incomingBanner").classList.add("hidden");
    });
    $("langToggle").addEventListener("click", () => {
      state.locale = state.locale === "en" ? "de" : "en";
      saveState(state);
      lastTravelersSig = "";
      applyTexts();
      renderTravelers(Array.isArray(state.lastTravelers) ? state.lastTravelers : []);
      refreshStatus();
    });
    $("enablePushBtn").addEventListener("click", () => subscribeAndUploadPush({ interactive: true }));
    $("localPushTestBtn").addEventListener("click", triggerLocalBrowserTest);
    $("pairBtn").addEventListener("click", redeemCode);
    $("refreshBtn").addEventListener("click", refreshStatus);
    $("showPairBtn").addEventListener("click", () => {
      const willOpen = $("pairCard").classList.contains("hidden");
      if (willOpen) {
        $("pairCard").dataset.manualOpen = "1";
        $("pairCard").classList.remove("hidden");
      } else {
        delete $("pairCard").dataset.manualOpen;
        $("pairCard").classList.add("hidden");
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        refreshStatus();
      }
    });

    // 2. Stiller Hintergrund-Abgleich mit EU-Server (aktualisiert Daten ohne Layout-Sprung)
    await refreshStatus();
    setInterval(refreshStatus, 15000);
  }

  init();
})();

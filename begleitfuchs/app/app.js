(function () {
  "use strict";

  const API_BASE = "https://wegfuchs-backend.seniorfuchs-backend.workers.dev";
  const STORAGE_KEY = "wegfuchs_trusted_v1";
  const APP_BASE = location.pathname.startsWith("/begleitfuchs/") ? "/begleitfuchs/app" : "/wegfuchs/app";

  const STRINGS = {
    de: {
      brandTitle: "BegleitFuchs",
      brandSub: "Gut verbunden",
      langBtn: "EN",
      pushTitle: "Push-Meldungen",
      pushHint: "Aktiviere Benachrichtigungen, damit Probe-Nachrichten und Alarme sofort ankommen (iPhone: erst über „Teilen → Zum Home-Bildschirm“ speichern).",
      pushDeniedHint: "Benachrichtigungen sind blockiert. Öffne Einstellungen → Apps → BegleitFuchs (bzw. Chrome) → Benachrichtigungen → Zulassen, dann tippe unten auf „Push verbinden“.",
      pushSyncHint: "Berechtigung erteilt – Push-Abo wird noch mit dem Server verbunden. Tippe kurz auf „Push verbinden“.",
      pushActiveDetail: "Push-Meldungen sind aktiv und mit dem EU-Server verbunden.",
      pushBtn: "🔔 Benachrichtigungen erlauben",
      pushBtnRetry: "🔄 Push verbinden",
      pushBadgeOff: "Nicht aktiv",
      pushBadgeDenied: "Blockiert",
      pushBadgeSyncing: "Verbinde…",
      pushActiveShort: "✓ Push aktiv",
      localTestBtnShort: "🔔 Test",
      localTestTitle: "BegleitFuchs · Test-Meldung funktioniert",
      localTestBody: "Genau so erscheinen hier echte Probe-Nachrichten und Alarme vom verbundenen Handy.",
      bannerNewBadge: "Neue Meldung",
      bannerAlertBadge: "BITTE NACHSEHEN",
      bannerMapBtn: "📍 In OpenStreetMap öffnen ↗",
      bannerReceivedAt: "Eingegangen um",
      pushUnsupported: "Dieser Browser unterstützt hier kein Web-Push (Live-Status-Abruf funktioniert trotzdem).",
      pairTitle: "Mit einem Handy verbinden",
      pairHint: "Gib den 6-stelligen Code aus der BegleitFuchs-App ein – oder scanne einfach den QR-Code.",
      codeLabel: "6-stelliger Code",
      nameLabel: "Name (optional, bleibt nur lokal auf deinem Gerät)",
      pairBtn: "Jetzt verbinden",
      refreshBtn: "↻ Aktualisieren",
      manageBtn: "⚙ Mehr ›",
      doneBtn: "Fertig",
      honestFoot: "„Alles ist gut“ bzw. „Gut zurück“ bedeutet erkannte Rückkehr/Aktivität oder Bestätigung. Kein medizinischer Notruf (112).",
      locWidgetTitleMap: "Letzter Punkt",
      locWidgetTitleEvents: "Letzte Meldungen",
      locNoTrailTag: "Kein Verlauf",
      mapOsmPill: "📍 In OpenStreetMap öffnen ↗",
      mapPrivacyInline: "Einziger Punkt · kein Verlauf",
      eventsEmpty: "Noch keine Meldungen eingegangen.",
      connWidgetTitle: "Verbunden",
      tagHome: "Zuhause",
      tagIdle: "Bereit",
      tagOutdoor: "Unterwegs",
      tagTour: "Aktiv-Tour",
      tagPaused: "☕ Pause",
      tagAlert: "BITTE NACHSEHEN",
      statusHome: "🏠 Zuhause · GPS ruht",
      statusIdle: "✓ Gut verbunden · bereit",
      statusOutdoor: "Draußen gut verbunden (Heimzone verlassen)",
      statusTour: "Aktiv-Tour · Bewegungswächter aktiv",
      statusPaused: "☕ Kaffee-Pause aktiv",
      statusAlert: "⚠️ BITTE NACHSEHEN – Keine Rückmeldung!",
      subAlert: "Keine Bewegung oder Rückmeldung unterwegs – bitte kurz melden.",
      subLastContact: "Letzter Kontakt um",
      accuracyPrefix: "±",
      ackBtn: "✓ Ich kümmere mich",
      ackDone: "✓ Übernommen – alle Verbundenen informiert",
      defaultName: "Verbundenes Handy",
      expectedBack: "bis",
      sheetTitle: "Verwalten & Anpassen",
      editContactTitle: "Name auf diesem Gerät",
      editNameLabel: "Anzeigename (bleibt nur lokal)",
      saveContactBtn: "Namen speichern",
      sheetPairTitle: "+ Weiteres Handy verbinden",
      sheetPairHint: "6-stelligen Code aus der BegleitFuchs-App eingeben:",
      sheetPushTitle: "Push-Benachrichtigungen",
      sheetSyncPushBtn: "🔄 Push prüfen",
      sheetTestPushBtn: "🔔 Test-Meldung",
      unlinkBtn: "Verbindung lösen",
      unlinkNamed: "Verbindung zu „%s“ lösen",
      msgContactSaved: "✓ Name lokal gespeichert.",
      activities: { walk: "🚶 Spaziergang", run: "🏃 Joggen", bike: "🚲 E-Bike / Rad", hike: "🥾 Wandern" },
      events: {
        tour_started: "Aktiv-Tour gestartet",
        tour_extended: "Tour verlängert",
        tour_paused: "☕ Kaffee-Pause eingelegt",
        tour_resumed: "Pause beendet · weiter unterwegs",
        all_clear: "✓ Entwarnung – Bewegung erkannt",
        returned_safe: "Gut zurück – Standort gelöscht",
        homezone_left: "Heimzone verlassen",
        homezone_arrived: "Wieder gut zuhause",
        alert_triggered: "Alarm ausgelöst – bitte kurz nachsehen!",
        alert_ack: "Übernommen („Ich kümmere mich“)",
        test_alert: "Probe-Nachricht angekommen",
        battery_low: "🔋 Akku niedrig (< 15 %) – Punkt gesichert",
        battery_ok: "🔋 Akku lädt wieder",
      },
      msgPaired: "✓ Verbunden! Eure Verbindung steht.",
      msgBadCode: "Bitte gib einen gültigen 6-stelligen Code ein.",
      msgErr: "Verbindung fehlgeschlagen – Code prüfen oder kurz später nochmal versuchen.",
      msgCodeExpired: "Dieser Code ist abgelaufen oder wurde bereits eingelöst – bitte kurz einen neuen Code erstellen.",
      msgCannotPairSelf: "Dieses Gerät kann nicht mit sich selbst verbunden werden.",
      autoPairTitle: "Verbinde automatisch…",
      autoPairHint: "Einladungs-Code %s wird gerade geprüft und verknüpft.",
      msgAckOk: "Danke! Alle anderen wissen jetzt Bescheid.",
      msgPushOk: "✓ Push-Meldungen sind aktiviert und am Server registriert!",
      msgPushDenied: "Benachrichtigungen sind noch blockiert – bitte in den App-/Browser-Einstellungen zulassen.",
      msgPushErrPrefix: "Push-Registrierung fehlgeschlagen: ",
      msgLocalTestOk: "Test-Meldung ausgelöst – schau oben im Banner (und in der Statusleiste).",
      confirmUnlink: "Verbindung zu diesem Handy wirklich lösen?",
    },
    en: {
      brandTitle: "BuddyFuchs",
      brandSub: "Well connected",
      langBtn: "DE",
      pushTitle: "Push notifications",
      pushHint: "Enable notifications so test notices and alerts arrive automatically (iPhone: tap Share → Add to Home Screen first).",
      pushDeniedHint: "Notifications are blocked. Open Settings → Apps → BuddyFuchs (or Chrome) → Notifications → Allow, then tap “Connect push”.",
      pushSyncHint: "Permission granted – push subscription still needs to sync with the server. Tap “Connect push”.",
      pushActiveDetail: "Push notifications are active and synced with the EU server.",
      pushBtn: "🔔 Allow notifications",
      pushBtnRetry: "🔄 Connect push",
      pushBadgeOff: "Not active",
      pushBadgeDenied: "Blocked",
      pushBadgeSyncing: "Syncing…",
      pushActiveShort: "✓ Push active",
      localTestBtnShort: "🔔 Test",
      localTestTitle: "BuddyFuchs · Test notification works",
      localTestBody: "This is how real test notices and alerts from the connected phone appear here.",
      bannerNewBadge: "New notice",
      bannerAlertBadge: "PLEASE CHECK IN",
      bannerMapBtn: "📍 Open in OpenStreetMap ↗",
      bannerReceivedAt: "Received at",
      pushUnsupported: "Web Push is unavailable in this browser (live status refresh still works).",
      pairTitle: "Connect to a phone",
      pairHint: "Enter the 6-digit code shown in the BuddyFuchs app – or simply scan its QR code.",
      codeLabel: "6-digit code",
      nameLabel: "Display name (optional, stays strictly local)",
      pairBtn: "Connect now",
      refreshBtn: "↻ Refresh",
      manageBtn: "⚙ More ›",
      doneBtn: "Done",
      honestFoot: "“All is well” / “Back safely” solely means return, activity, or confirmation was recorded. Not a medical emergency dispatch (911/112).",
      locWidgetTitleMap: "Latest spot",
      locWidgetTitleEvents: "Recent notices",
      locNoTrailTag: "No trail",
      mapOsmPill: "📍 Open in OpenStreetMap ↗",
      mapPrivacyInline: "Single latest spot · no trail",
      eventsEmpty: "No notices yet.",
      connWidgetTitle: "Connected",
      tagHome: "At home",
      tagIdle: "Ready",
      tagOutdoor: "Outdoors",
      tagTour: "Active Tour",
      tagPaused: "☕ Break",
      tagAlert: "PLEASE CHECK IN",
      statusHome: "🏠 At home · GPS rests",
      statusIdle: "✓ Well connected · ready",
      statusOutdoor: "Well connected outdoors (left Home Zone)",
      statusTour: "Active Tour · motion watch active",
      statusPaused: "☕ Coffee break active",
      statusAlert: "⚠️ PLEASE CHECK IN – No reply!",
      subAlert: "No motion or check-in outdoors – please reach out.",
      subLastContact: "Last contact at",
      accuracyPrefix: "±",
      ackBtn: "✓ I’m on it",
      ackDone: "✓ Handled – everyone linked notified",
      defaultName: "Connected phone",
      expectedBack: "until",
      sheetTitle: "Manage & Adjust",
      editContactTitle: "Name on this device",
      editNameLabel: "Display name (local only)",
      saveContactBtn: "Save name",
      sheetPairTitle: "+ Connect another phone",
      sheetPairHint: "Enter the 6-digit code from the BuddyFuchs app:",
      sheetPushTitle: "Push notifications",
      sheetSyncPushBtn: "🔄 Check push",
      sheetTestPushBtn: "🔔 Test notice",
      unlinkBtn: "Unlink device",
      unlinkNamed: "Unlink “%s”",
      msgContactSaved: "✓ Name saved locally.",
      activities: { walk: "🚶 Walk", run: "🏃 Run", bike: "🚲 E-Bike / Cycle", hike: "🥾 Hike" },
      events: {
        tour_started: "Active Tour started",
        tour_extended: "Tour extended",
        tour_paused: "☕ Coffee break started",
        tour_resumed: "Break ended · back outdoors",
        all_clear: "✓ All-clear – motion detected",
        returned_safe: "Back safely – spot erased",
        homezone_left: "Left Home Zone",
        homezone_arrived: "Back home safely",
        alert_triggered: "Alert triggered – please check in!",
        alert_ack: "Handled (“I’m on it”)",
        test_alert: "Test notice received",
        battery_low: "🔋 Low battery (< 15%) – spot saved",
        battery_ok: "🔋 Battery charging again",
      },
      msgPaired: "✓ Connected! Your link is active.",
      msgBadCode: "Please enter a valid 6-digit code.",
      msgErr: "Could not connect – please check the code and try again.",
      msgCodeExpired: "This pairing code expired or was already used – please create a fresh code.",
      msgCannotPairSelf: "This device cannot pair with itself.",
      autoPairTitle: "Connecting automatically…",
      autoPairHint: "Verifying and linking invite code %s.",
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
      selectedTravelerId: null,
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
  let serverHasPushToken = Boolean(state.pushSubscribed);
  let initialSyncDone = false;
  let autoSyncInFlight = false;
  let currentTravelers = Array.isArray(state.lastTravelers) ? state.lastTravelers : [];
  let lastCockpitSig = "";
  let lastMapCoordKey = "";
  let activeBannerTravelerId = null;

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

  function fmtTime(ms) {
    if (!ms) return "–";
    return new Date(ms).toLocaleTimeString(state.locale === "en" ? "en-GB" : "de-DE", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function buildOsmUrl(lat, lng) {
    const la = lat.toFixed(6);
    const lo = lng.toFixed(6);
    return `https://www.openstreetmap.org/?mlat=${la}&mlon=${lo}#map=16/${la}/${lo}`;
  }

  function buildOsmEmbedUrl(lat, lng) {
    const dLat = 0.0032;
    const dLng = 0.0052;
    const bbox = [
      (lng - dLng).toFixed(6),
      (lat - dLat).toFixed(6),
      (lng + dLng).toFixed(6),
      (lat + dLat).toFixed(6),
    ].join("%2C");
    return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat.toFixed(6)}%2C${lng.toFixed(6)}`;
  }

  function showIncomingBanner({ title, body, isCritical = false, mapUrl = null, timestampMs = Date.now(), travelerDeviceId = null, alreadyAcked = false }) {
    const s = t();
    const el = $("incomingBanner");
    const badge = $("bannerBadge");
    el.classList.remove("hidden", "banner-critical");
    if (isCritical) el.classList.add("banner-critical");

    badge.textContent = isCritical ? s.bannerAlertBadge : s.bannerNewBadge;
    badge.className = "pill " + (isCritical ? "pill-alert" : "pill-emerald");
    $("bannerTitle").textContent = title || s.brandTitle;
    $("bannerBody").textContent = body || "";
    $("bannerMeta").textContent = `${s.bannerReceivedAt} ${fmtTime(timestampMs)}${state.locale === "de" ? " Uhr" : ""}`;

    const mapLink = $("bannerMapLink");
    if (mapUrl) {
      mapLink.href = mapUrl;
      mapLink.textContent = s.bannerMapBtn;
      mapLink.classList.remove("hidden");
    } else {
      mapLink.classList.add("hidden");
    }

    const ackBtn = $("bannerAckBtn");
    activeBannerTravelerId = travelerDeviceId || null;
    if (ackBtn) {
      if (isCritical && travelerDeviceId && !alreadyAcked) {
        ackBtn.textContent = s.ackBtn;
        ackBtn.disabled = false;
        ackBtn.classList.remove("hidden");
      } else {
        ackBtn.classList.add("hidden");
      }
    }

    playGentleChime(isCritical);
    announceSR(`${title}. ${body}`);
  }

  async function acknowledgeTravelerAlert(travelerDeviceId) {
    if (!travelerDeviceId) return;
    const s = t();
    try {
      await api("/api/v1/trusted/ack", "POST", { travelerDeviceId });
      const ackBtn = $("bannerAckBtn");
      if (ackBtn) ackBtn.classList.add("hidden");
      const bannerEl = $("incomingBanner");
      if (bannerEl && !bannerEl.classList.contains("hidden") && bannerEl.classList.contains("banner-critical")) {
        bannerEl.classList.remove("banner-critical");
        $("bannerBadge").className = "pill pill-emerald";
        $("bannerBadge").textContent = s.bannerNewBadge;
        $("bannerBody").textContent = s.ackDone;
      }
      showToast(s.msgAckOk);
      lastCockpitSig = "";
      await refreshStatus();
    } catch {
      showToast(s.msgErr, true);
    }
  }

  function showToast(msg, isErr = false) {
    const el = $("toast");
    el.textContent = msg;
    el.className = "toast show" + (isErr ? " err" : "");
    clearTimeout(showToast._tid);
    showToast._tid = setTimeout(() => { el.className = "toast"; }, 5400);
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function getActiveTraveler() {
    if (!currentTravelers || currentTravelers.length === 0) return null;
    const alerting = currentTravelers.find((x) => x.alertActive);
    if (alerting) {
      state.selectedTravelerId = alerting.deviceId;
      return alerting;
    }
    const chosen = currentTravelers.find((x) => x.deviceId === state.selectedTravelerId);
    if (chosen) return chosen;
    state.selectedTravelerId = currentTravelers[0].deviceId;
    return currentTravelers[0];
  }

  function renderPushState() {
    const s = t();
    const warnCard = $("pushWarnCard");
    const warnDot = $("pushWarnDot");
    const warnBadge = $("pushWarnBadge");
    const hint = $("pushHint");
    const enableBtn = $("enablePushBtn");

    const connDot = $("connDot");
    const statusTag = $("pushStatusTag");
    const testBtn = $("localPushTestBtn");
    const sheetPushHint = $("sheetPushHint");

    warnCard.classList.add("hidden");
    warnCard.classList.remove("push-card-warn", "push-card-denied");

    const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
    if (!supported) {
      connDot.className = "status-dot dot-muted";
      statusTag.className = "tag tag-muted";
      statusTag.textContent = "Live-Abruf";
      testBtn.classList.add("hidden");
      sheetPushHint.textContent = s.pushUnsupported;
      return;
    }

    const perm = Notification.permission;
    if (perm === "granted" && serverHasPushToken) {
      connDot.className = "status-dot dot-emerald";
      statusTag.className = "tag tag-emerald";
      statusTag.textContent = s.pushActiveShort;
      testBtn.classList.remove("hidden");
      sheetPushHint.textContent = s.pushActiveDetail;
    } else if (perm === "granted" && !serverHasPushToken) {
      if (!initialSyncDone || autoSyncInFlight) {
        connDot.className = "status-dot dot-emerald";
        statusTag.className = "tag tag-emerald";
        statusTag.textContent = s.pushActiveShort;
        testBtn.classList.remove("hidden");
        sheetPushHint.textContent = s.pushSyncHint;
        return;
      }
      warnCard.classList.remove("hidden");
      warnCard.classList.add("push-card-warn");
      warnDot.className = "status-dot dot-gold";
      warnBadge.className = "tag tag-gold";
      warnBadge.textContent = s.pushBadgeSyncing;
      hint.textContent = s.pushSyncHint;
      enableBtn.textContent = s.pushBtnRetry;
      connDot.className = "status-dot dot-gold";
      statusTag.className = "tag tag-gold";
      statusTag.textContent = s.pushBadgeSyncing;
      sheetPushHint.textContent = s.pushSyncHint;
    } else if (perm === "denied") {
      warnCard.classList.remove("hidden");
      warnCard.classList.add("push-card-denied");
      warnDot.className = "status-dot dot-red";
      warnBadge.className = "tag tag-red";
      warnBadge.textContent = s.pushBadgeDenied;
      hint.textContent = s.pushDeniedHint;
      enableBtn.textContent = s.pushBtnRetry;
      connDot.className = "status-dot dot-red";
      statusTag.className = "tag tag-red";
      statusTag.textContent = s.pushBadgeDenied;
      testBtn.classList.add("hidden");
      sheetPushHint.textContent = s.pushDeniedHint;
    } else {
      warnCard.classList.remove("hidden");
      warnCard.classList.add("push-card-warn");
      warnDot.className = "status-dot dot-gold";
      warnBadge.className = "tag tag-gold";
      warnBadge.textContent = s.pushBadgeOff;
      hint.textContent = s.pushHint;
      enableBtn.textContent = s.pushBtn;
      connDot.className = "status-dot dot-gold";
      statusTag.className = "tag tag-gold";
      statusTag.textContent = s.pushBadgeOff;
      testBtn.classList.add("hidden");
      sheetPushHint.textContent = s.pushHint;
    }
  }

  function applyTexts() {
    const s = t();
    document.documentElement.lang = state.locale;
    $("brandTitle").textContent = s.brandTitle;
    $("brandSub").textContent = s.brandSub;
    $("langToggle").textContent = s.langBtn;
    $("pushTitle").textContent = s.pushTitle;
    $("mapOsmPill").textContent = s.mapOsmPill;
    $("mapPrivacyInline").textContent = s.mapPrivacyInline;
    $("eventsEmpty").textContent = s.eventsEmpty;
    $("connWidgetTitle").textContent = s.connWidgetTitle;
    $("openManageBtn").textContent = s.manageBtn;
    $("refreshBtn").textContent = s.refreshBtn;
    $("localPushTestBtn").textContent = s.localTestBtnShort;
    $("pairTitle").textContent = s.pairTitle;
    $("pairHint").textContent = s.pairHint;
    $("codeLabel").textContent = s.codeLabel;
    $("nameLabel").textContent = s.nameLabel;
    $("pairBtn").textContent = s.pairBtn;
    $("honestFoot").textContent = s.honestFoot;

    $("sheetTitle").textContent = s.sheetTitle;
    $("closeManageBtn").textContent = s.doneBtn;
    $("editContactTitle").textContent = s.editContactTitle;
    $("editNameLabel").textContent = s.editNameLabel;
    $("saveContactBtn").textContent = s.saveContactBtn;
    $("sheetPairTitle").textContent = s.sheetPairTitle;
    $("sheetPairHint").textContent = s.sheetPairHint;
    $("sheetPairBtn").textContent = s.pairBtn;
    $("sheetPushTitle").textContent = s.sheetPushTitle;
    $("sheetSyncPushBtn").textContent = s.sheetSyncPushBtn;
    $("sheetTestPushBtn").textContent = s.sheetTestPushBtn;

    renderPushState();
  }

  function renderCockpit({ isCacheHydration = false } = {}) {
    const s = t();
    const cockpit = $("cockpitWrap");
    const pairCard = $("pairCard");

    if (!currentTravelers || currentTravelers.length === 0) {
      cockpit.classList.add("hidden");
      lastCockpitSig = "";
      lastMapCoordKey = "";
      const hasKnownProfiles = Object.keys(state.profiles || {}).length > 0;
      if (!isCacheHydration || !hasKnownProfiles || pairCard.dataset.urlCode) {
        pairCard.classList.remove("hidden");
      }
      return;
    }

    cockpit.classList.remove("hidden");
    if (!pairCard.dataset.urlCode) pairCard.classList.add("hidden");

    const tr = getActiveTraveler();
    if (!tr) return;

    const sig = JSON.stringify(currentTravelers) + "|" + tr.deviceId + "|" + state.locale + "|" + JSON.stringify(state.profiles || {});
    if (sig === lastCockpitSig) return;
    lastCockpitSig = sig;

    // 0. Personen-Umschalter (nur wenn 2+ Handys verbunden sind)
    const tabs = $("travelerTabs");
    if (currentTravelers.length > 1) {
      tabs.classList.remove("hidden");
      tabs.innerHTML = "";
      currentTravelers.forEach((item) => {
        const p = state.profiles[item.deviceId] || {};
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "traveler-tab" + (item.deviceId === tr.deviceId ? " active" : "") + (item.alertActive ? " has-alert" : "");
        btn.textContent = (item.alertActive ? "⚠️ " : "") + (p.name || s.defaultName);
        btn.addEventListener("click", () => {
          state.selectedTravelerId = item.deviceId;
          saveState(state);
          lastCockpitSig = "";
          renderCockpit();
        });
        tabs.appendChild(btn);
      });
    } else {
      tabs.classList.add("hidden");
      tabs.innerHTML = "";
    }

    // 1. WIDGET 1: Live-Status (ohne Telefonnummer-Ballast!)
    const prof = state.profiles[tr.deviceId] || {};
    const displayName = prof.name || s.defaultName;
    const statusWidget = $("statusWidget");
    statusWidget.classList.remove("alert-card", "active-card", "ok-card");

    let dotClass = "dot-emerald";
    let tagClass = "tag-emerald";
    let tagText = s.tagIdle;
    let primaryClass = "is-emerald";
    let primaryText = s.statusIdle;

    if (tr.alertActive) {
      statusWidget.classList.add("alert-card");
      dotClass = "dot-red";
      tagClass = "tag-red";
      tagText = s.tagAlert;
      primaryClass = "is-red";
      primaryText = s.statusAlert;
    } else if (tr.mode === "paused") {
      statusWidget.classList.add("active-card");
      dotClass = "dot-gold";
      tagClass = "tag-gold";
      tagText = s.tagPaused;
      primaryClass = "is-gold";
      const until = tr.tourExpectedReturnMs ? ` (${s.expectedBack} ${fmtTime(tr.tourExpectedReturnMs)}${state.locale === "de" ? " Uhr" : ""})` : "";
      primaryText = `${s.statusPaused}${until}`;
    } else if (tr.mode === "tour_running") {
      statusWidget.classList.add("active-card");
      dotClass = "dot-gold";
      tagClass = "tag-gold";
      tagText = s.tagTour;
      primaryClass = "is-gold";
      const act = s.activities[tr.tourActivity] || s.activities.walk;
      primaryText = `${act} · ${s.statusTour}`;
    } else if (tr.mode === "home_outdoor") {
      statusWidget.classList.add("active-card");
      dotClass = "dot-gold";
      tagClass = "tag-gold";
      tagText = s.tagOutdoor;
      primaryClass = "is-gold";
      primaryText = s.statusOutdoor;
    } else if (tr.mode === "home_at_home") {
      statusWidget.classList.add("ok-card");
      dotClass = "dot-emerald";
      tagClass = "tag-emerald";
      tagText = s.tagHome;
      primaryClass = "is-emerald";
      primaryText = s.statusHome;
    } else {
      statusWidget.classList.add("ok-card");
    }

    $("statusDot").className = "status-dot " + dotClass;
    $("travelerName").textContent = displayName;
    $("statusTag").className = "tag " + tagClass;
    $("statusTag").textContent = tagText;

    const metaParts = [fmtTime(tr.lastSeenAtMs) + (state.locale === "de" ? " Uhr" : "")];
    if (tr.batteryPercent != null) metaParts.push(`🔋 ${tr.batteryPercent} %`);
    $("travelerMeta").textContent = metaParts.join(" · ");

    const sp = $("statusPrimary");
    sp.className = "surface-primary " + primaryClass;
    sp.textContent = primaryText;
    $("statusSecondary").textContent = tr.alertActive
      ? s.subAlert
      : `${s.subLastContact} ${fmtTime(tr.lastSeenAtMs)}${state.locale === "de" ? " Uhr" : ""}`;

    // Aktions-Zeile in Widget 1 NUR im Alarmfall („Ich kümmere mich“) – sonst super ruhig!
    const actionsEl = $("statusActions");
    actionsEl.innerHTML = "";
    if (tr.alertActive) {
      actionsEl.classList.remove("hidden");
      if (tr.alertAckAtMs) {
        const doneDiv = document.createElement("div");
        doneDiv.className = "pill pill-ok";
        doneDiv.style.width = "100%";
        doneDiv.style.justifyContent = "center";
        doneDiv.textContent = `${s.ackDone} (${fmtTime(tr.alertAckAtMs)})`;
        actionsEl.appendChild(doneDiv);
      } else {
        const ackBtn = document.createElement("button");
        ackBtn.type = "button";
        ackBtn.className = "btn btn-emerald";
        ackBtn.textContent = s.ackBtn;
        ackBtn.addEventListener("click", async () => {
          ackBtn.disabled = true;
          await acknowledgeTravelerAlert(tr.deviceId);
        });
        actionsEl.appendChild(ackBtn);
      }
    } else {
      actionsEl.classList.add("hidden");
    }

    // 2. WIDGET 2: Echte Karten-Vorschau (NUR wenn Standort da ist!) + letzte 3 Meldungen
    const mapWrap = $("mapPreviewWrap");
    const locTitle = $("locWidgetTitle");
    const locStatusTag = $("locStatusTag");
    const locMeta = $("locMeta");
    const locDot = $("locDot");

    if (tr.lastLocation) {
      const { lat, lng, accuracyMeters, recordedAtMs, mapUrl } = tr.lastLocation;
      const osmUrl = mapUrl || buildOsmUrl(lat, lng);
      const acc = accuracyMeters != null ? ` · ${s.accuracyPrefix}${Math.round(accuracyMeters)} m` : "";
      const coordKey = `${lat.toFixed(5)},${lng.toFixed(5)}`;

      locTitle.textContent = s.locWidgetTitleMap;
      locDot.className = "status-dot " + (tr.alertActive ? "dot-red" : "dot-gold");
      locStatusTag.className = "tag tag-muted";
      locStatusTag.textContent = s.locNoTrailTag;
      locStatusTag.classList.remove("hidden");
      locMeta.textContent = `${fmtTime(recordedAtMs)}${acc}`;

      if (coordKey !== lastMapCoordKey) {
        $("mapIframe").src = buildOsmEmbedUrl(lat, lng);
        lastMapCoordKey = coordKey;
      }
      $("mapOsmOverlay").href = osmUrl;
      mapWrap.classList.remove("hidden");
    } else {
      // Kein Standort da → nichts Überflüssiges anzeigen, Platz sparen, kein Karten-Abruf!
      locTitle.textContent = s.locWidgetTitleEvents;
      locDot.className = "status-dot dot-emerald";
      locStatusTag.classList.add("hidden");
      locMeta.textContent = "";
      if (lastMapCoordKey !== "") {
        $("mapIframe").removeAttribute("src");
        lastMapCoordKey = "";
      }
      mapWrap.classList.add("hidden");
    }

    const eventsEl = $("eventsList");
    const emptyEl = $("eventsEmpty");
    const maxEvents = tr.lastLocation ? 2 : 3;
    const recent = (tr.recentEvents || []).slice(0, maxEvents);
    if (recent.length > 0) {
      eventsEl.classList.remove("hidden");
      emptyEl.classList.add("hidden");
      eventsEl.innerHTML = recent
        .map((ev) => `<li>${escapeHtml(fmtTime(ev.createdAtMs))} · ${escapeHtml(s.events[ev.kind] || ev.kind)}</li>`)
        .join("");
    } else {
      eventsEl.classList.add("hidden");
      eventsEl.innerHTML = "";
      if (!tr.lastLocation) {
        emptyEl.classList.remove("hidden");
      } else {
        emptyEl.classList.add("hidden");
      }
    }
  }

  function openManageSheet() {
    const s = t();
    const tr = getActiveTraveler();
    if (tr) {
      const prof = state.profiles[tr.deviceId] || {};
      $("editContactSection").classList.remove("hidden");
      $("unlinkSection").classList.remove("hidden");
      $("editNameInput").value = prof.name || "";
      $("sheetUnlinkBtn").textContent = prof.name
        ? s.unlinkNamed.replace("%s", prof.name)
        : s.unlinkBtn;
    } else {
      $("editContactSection").classList.add("hidden");
      $("unlinkSection").classList.add("hidden");
    }
    renderPushState();
    $("manageBackdrop").classList.remove("hidden");
  }

  function closeManageSheet() {
    $("manageBackdrop").classList.add("hidden");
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
        renderPushState();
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
      renderPushState();
      if (interactive) showToast(s.msgPushOk);
      return serverHasPushToken;
    } catch (e) {
      serverHasPushToken = false;
      renderPushState();
      if (interactive) showToast(s.msgPushErrPrefix + (e?.message || "unbekannt"), true);
      return false;
    }
  }

  async function selfHealPushIfPermitted() {
    if (autoSyncInFlight) return;
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return;
    if (Notification.permission !== "granted") {
      renderPushState();
      return;
    }
    if (serverHasPushToken) return;
    autoSyncInFlight = true;
    try {
      await subscribeAndUploadPush({ interactive: false });
    } finally {
      autoSyncInFlight = false;
      renderPushState();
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
        const isNotableKind = ["test_alert", "alert_triggered", "alert_ack", "all_clear", "battery_low", "homezone_left", "homezone_arrived", "returned_safe"].includes(ev.kind);
        const isVeryRecentAlertOrTest = (ev.kind === "test_alert" || ev.kind === "alert_triggered" || ev.kind === "alert_ack") && (nowRef - ts <= 90_000);
        if (ts > maxSeen) {
          maxSeen = ts;
          if (isNotableKind && (!isFirstSync || isVeryRecentAlertOrTest)) {
            if (!newestNotable || ts > newestNotable.ts) {
              const osmUrl = tr.lastLocation ? (tr.lastLocation.mapUrl || buildOsmUrl(tr.lastLocation.lat, tr.lastLocation.lng)) : null;
              newestNotable = {
                ts,
                who,
                travelerDeviceId: tr.deviceId,
                alreadyAcked: Boolean(tr.alertAckAtMs),
                kind: ev.kind,
                isCritical: ev.kind === "alert_triggered",
                mapUrl: osmUrl,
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
        travelerDeviceId: newestNotable.travelerDeviceId,
        alreadyAcked: newestNotable.alreadyAcked,
      });
    }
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
      currentTravelers = data.travelers || [];
      state.lastTravelers = currentTravelers;
      saveState(state);

      if (!serverHasPushToken) {
        await selfHealPushIfPermitted();
      }
      initialSyncDone = true;
      renderPushState();
      detectNewIncomingEvents(currentTravelers, data.serverTimeMs);
      renderCockpit();
    } catch {
      initialSyncDone = true;
      renderPushState();
    }
  }

  function mapRedeemError(err) {
    const s = t();
    const msg = String(err?.message || "");
    if (msg.includes("code_expired_or_unknown")) return s.msgCodeExpired;
    if (msg.includes("cannot_pair_self")) return s.msgCannotPairSelf;
    return s.msgErr;
  }

  function clearUrlCodeParam() {
    try {
      if (location.search.includes("code=")) {
        history.replaceState(null, "", location.pathname + location.hash);
      }
    } catch {}
  }

  async function redeemCodeAuto(urlCode) {
    const s = t();
    const spaced = `${urlCode.slice(0, 3)} ${urlCode.slice(3, 6)}`;
    $("autoPairTitle").textContent = s.autoPairTitle;
    $("autoPairHint").textContent = s.autoPairHint.replace("%s", spaced);
    $("autoPairCard").classList.remove("hidden");

    try {
      await ensureRegistered();
      const res = await api("/api/v1/pair/redeem", "POST", { code: urlCode });
      if (!state.profiles[res.travelerDeviceId]) {
        state.profiles[res.travelerDeviceId] = { name: "" };
      }
      state.selectedTravelerId = res.travelerDeviceId;
      saveState(state);
      clearUrlCodeParam();
      $("autoPairCard").classList.add("hidden");
      delete $("pairCard").dataset.urlCode;
      $("pairCard").classList.remove("pair-priority");
      $("pairCloseBtn").classList.add("hidden");
      showToast(s.msgPaired);
      lastCockpitSig = "";
      await refreshStatus();
      await selfHealPushIfPermitted();
    } catch (err) {
      clearUrlCodeParam();
      $("autoPairCard").classList.add("hidden");
      $("codeInput").value = urlCode;
      $("pairCard").dataset.urlCode = "1";
      $("pairCard").classList.add("pair-priority");
      $("pairCard").classList.remove("hidden");
      if (currentTravelers.length > 0) $("pairCloseBtn").classList.remove("hidden");
      showToast(mapRedeemError(err), true);
    }
  }

  async function redeemCodeFromInputs(codeEl, nameEl, closeSheetAfter = false) {
    const s = t();
    const code = codeEl.value.replace(/\D/g, "");
    if (code.length !== 6) {
      showToast(s.msgBadCode, true);
      return;
    }
    try {
      await ensureRegistered();
      const res = await api("/api/v1/pair/redeem", "POST", { code });
      const name = nameEl.value.trim();
      state.profiles[res.travelerDeviceId] = { name };
      state.selectedTravelerId = res.travelerDeviceId;
      saveState(state);
      codeEl.value = "";
      nameEl.value = "";
      clearUrlCodeParam();
      delete $("pairCard").dataset.urlCode;
      $("pairCard").classList.remove("pair-priority");
      $("pairCloseBtn").classList.add("hidden");
      if (closeSheetAfter) closeManageSheet();
      showToast(s.msgPaired);

      if ("Notification" in window && Notification.permission !== "denied") {
        await subscribeAndUploadPush({ interactive: true });
      }
      lastCockpitSig = "";
      await refreshStatus();
    } catch (err) {
      showToast(mapRedeemError(err), true);
    }
  }

  async function init() {
    const params = new URLSearchParams(location.search);
    const urlCode = (params.get("code") || "").replace(/\D/g, "");

    applyTexts();
    renderCockpit({ isCacheHydration: true });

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
            travelerDeviceId: p.travelerDeviceId || null,
            alreadyAcked: p.type === "ack" || p.type === "all_clear",
          });
          state.lastSeenEventMs = Math.max(Number(state.lastSeenEventMs || 0), Number(p.sentAtMs || Date.now()));
          saveState(state);
          refreshStatus();
        }
      });
    }

    $("bannerCloseBtn").addEventListener("click", () => $("incomingBanner").classList.add("hidden"));
    $("bannerAckBtn").addEventListener("click", async () => {
      if (!activeBannerTravelerId) return;
      $("bannerAckBtn").disabled = true;
      await acknowledgeTravelerAlert(activeBannerTravelerId);
    });
    $("pairCloseBtn").addEventListener("click", () => {
      delete $("pairCard").dataset.urlCode;
      $("pairCard").classList.remove("pair-priority");
      $("pairCloseBtn").classList.add("hidden");
      if (currentTravelers.length > 0) $("pairCard").classList.add("hidden");
    });
    $("langToggle").addEventListener("click", () => {
      state.locale = state.locale === "en" ? "de" : "en";
      saveState(state);
      lastCockpitSig = "";
      applyTexts();
      renderCockpit();
      refreshStatus();
    });
    $("enablePushBtn").addEventListener("click", () => subscribeAndUploadPush({ interactive: true }));
    $("localPushTestBtn").addEventListener("click", triggerLocalBrowserTest);
    $("refreshBtn").addEventListener("click", refreshStatus);
    $("pairBtn").addEventListener("click", () => redeemCodeFromInputs($("codeInput"), $("nameInput"), false));

    $("openManageBtn").addEventListener("click", openManageSheet);
    $("closeManageBtn").addEventListener("click", closeManageSheet);
    $("manageBackdrop").addEventListener("click", (ev) => {
      if (ev.target === $("manageBackdrop")) closeManageSheet();
    });
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") closeManageSheet();
    });
    $("saveContactBtn").addEventListener("click", () => {
      const tr = getActiveTraveler();
      if (!tr) return;
      state.profiles[tr.deviceId] = { name: $("editNameInput").value.trim() };
      saveState(state);
      lastCockpitSig = "";
      renderCockpit();
      showToast(t().msgContactSaved);
      closeManageSheet();
    });
    $("sheetPairBtn").addEventListener("click", () => redeemCodeFromInputs($("sheetCodeInput"), $("sheetNameInput"), true));
    $("sheetSyncPushBtn").addEventListener("click", () => subscribeAndUploadPush({ interactive: true }));
    $("sheetTestPushBtn").addEventListener("click", () => {
      closeManageSheet();
      triggerLocalBrowserTest();
    });
    $("sheetUnlinkBtn").addEventListener("click", async () => {
      const tr = getActiveTraveler();
      if (!tr) return;
      if (!confirm(t().confirmUnlink)) return;
      try {
        await api("/api/v1/pair/unlink", "POST", { partnerDeviceId: tr.deviceId });
        delete state.profiles[tr.deviceId];
        currentTravelers = currentTravelers.filter((x) => x.deviceId !== tr.deviceId);
        state.lastTravelers = currentTravelers;
        state.selectedTravelerId = currentTravelers[0]?.deviceId || null;
        saveState(state);
        lastCockpitSig = "";
        closeManageSheet();
        renderCockpit();
        await refreshStatus();
      } catch {
        showToast(t().msgErr, true);
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        refreshStatus();
      }
    });

    // Einladungs-Link (?code=123456) sofort automatisch einlösen!
    if (urlCode.length === 6) {
      await redeemCodeAuto(urlCode);
    } else {
      await refreshStatus();
    }
    setInterval(refreshStatus, 15000);
  }

  init();
})();

(function () {
  "use strict";

  const API_BASE = "https://wegfuchs-backend.seniorfuchs-backend.workers.dev";
  const STORAGE_KEY = "wegfuchs_trusted_v1";

  const STRINGS = {
    de: {
      brandTitle: "WegFuchs",
      brandSub: "Vertrauensperson · Frei unterwegs. Gut verbunden.",
      langBtn: "EN",
      pushTitle: "Push-Meldungen aktivieren",
      pushHint: "Auf dem iPhone zuerst über „Teilen → Zum Home-Bildschirm“ speichern, dann hier Benachrichtigungen erlauben.",
      pushBtn: "Benachrichtigungen aktivieren",
      pushActive: "✓ Push-Meldungen aktiv",
      pushUnsupported: "Dieser Browser unterstützt hier kein Web-Push (Status-Abruf funktioniert trotzdem).",
      pairTitle: "Mit einem Handy verbinden",
      pairHint: "Gib den 6-stelligen Code aus der WegFuchs-App ein – oder scanne einfach den QR-Code.",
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
      statusTour: "Aktiv-Tour läuft",
      statusAlert: "BITTE NACHSEHEN – Keine Rückmeldung!",
      locationTitle: "Letzter bekannter Standort",
      locationErased: "Kein Standort gespeichert (zuhause automatisch gelöscht).",
      accuracyPrefix: "Genauigkeit ca. ±",
      callBtn: "Jetzt anrufen",
      ackBtn: "Ich kümmere mich",
      ackDone: "✓ Übernommen – Familie informiert",
      unlinkBtn: "Verbindung lösen",
      defaultName: "Verbundenes Handy",
      lastSeen: "Letzter Kontakt",
      battery: "Akku",
      expectedBack: "Geplante Rückkehr",
      activities: { walk: "Spaziergang", run: "Joggen", bike: "E-Bike / Rad", hike: "Wandern" },
      events: {
        tour_started: "Aktiv-Tour gestartet",
        tour_extended: "Tour verlängert",
        returned_safe: "Gut zurück – Standort gelöscht",
        homezone_left: "Heimzone verlassen (unterwegs)",
        homezone_arrived: "Wieder gut zuhause – Standort gelöscht",
        alert_triggered: "Alarm ausgelöst",
        alert_ack: "Übernommen („Ich kümmere mich“)",
        test_alert: "Probe-Nachricht gesendet",
      },
      msgPaired: "Verbunden! Eure Verbindung steht.",
      msgBadCode: "Bitte gib einen gültigen 6-stelligen Code ein.",
      msgErr: "Verbindung fehlgeschlagen – Code prüfen oder kurz später nochmal versuchen.",
      msgAckOk: "Danke! Alle anderen wissen jetzt Bescheid.",
      msgPushOk: "Push-Meldungen sind aktiviert!",
      msgPushDenied: "Benachrichtigungen wurden im Browser nicht erlaubt.",
      confirmUnlink: "Verbindung zu diesem Handy wirklich lösen?",
    },
    en: {
      brandTitle: "SafeFuchs",
      brandSub: "Trusted Contact · Free outdoors. Well connected.",
      langBtn: "DE",
      pushTitle: "Enable push notifications",
      pushHint: "On iPhone, first tap Share → Add to Home Screen, then enable notifications here.",
      pushBtn: "Enable notifications",
      pushActive: "✓ Push notifications active",
      pushUnsupported: "Web Push is unavailable in this browser (live status refresh still works).",
      pairTitle: "Connect to a phone",
      pairHint: "Enter the 6-digit code shown in the SafeFuchs app – or simply scan its QR code.",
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
      statusTour: "Active Tour running",
      statusAlert: "PLEASE CHECK IN – No reply!",
      locationTitle: "Last known location",
      locationErased: "No location stored (erased automatically back at home).",
      accuracyPrefix: "Accuracy approx. ±",
      callBtn: "Call now",
      ackBtn: "I'm on it",
      ackDone: "✓ Handled – family notified",
      unlinkBtn: "Unlink device",
      defaultName: "Connected phone",
      lastSeen: "Last contact",
      battery: "Battery",
      expectedBack: "Expected return",
      activities: { walk: "Walk", run: "Run", bike: "E-Bike / Cycle", hike: "Hike" },
      events: {
        tour_started: "Active Tour started",
        tour_extended: "Tour extended",
        returned_safe: "Back safely – location erased",
        homezone_left: "Left Home Zone (outdoors)",
        homezone_arrived: "Back home safely – location erased",
        alert_triggered: "Alert triggered",
        alert_ack: "Handled (“I'm on it”)",
        test_alert: "Test notice sent",
      },
      msgPaired: "Connected! Your link is active.",
      msgBadCode: "Please enter a valid 6-digit code.",
      msgErr: "Could not connect – please check the code and try again.",
      msgAckOk: "Thank you! Everyone else has been informed.",
      msgPushOk: "Push notifications enabled!",
      msgPushDenied: "Notifications were not allowed by the browser.",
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
  const $ = (id) => document.getElementById(id);
  const t = () => STRINGS[state.locale === "en" ? "en" : "de"];

  function showToast(msg, isErr = false) {
    const el = $("toast");
    el.textContent = msg;
    el.className = "toast show" + (isErr ? " err" : "");
    clearTimeout(showToast._tid);
    showToast._tid = setTimeout(() => { el.className = "toast"; }, 4200);
  }

  function fmtTime(ms) {
    if (!ms) return "–";
    return new Date(ms).toLocaleTimeString(state.locale === "en" ? "en-GB" : "de-DE", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function applyTexts() {
    const s = t();
    document.documentElement.lang = state.locale;
    $("brandTitle").textContent = s.brandTitle;
    $("brandSub").textContent = s.brandSub;
    $("langToggle").textContent = s.langBtn;
    $("pushTitle").textContent = s.pushTitle;
    $("pushHint").textContent = s.pushHint;
    $("enablePushBtn").textContent = s.pushBtn;
    $("pairTitle").textContent = s.pairTitle;
    $("pairHint").textContent = s.pairHint;
    $("codeLabel").textContent = s.codeLabel;
    $("nameLabel").textContent = s.nameLabel;
    $("phoneLabel").textContent = s.phoneLabel;
    $("pairBtn").textContent = s.pairBtn;
    $("refreshBtn").textContent = s.refreshBtn;
    $("showPairBtn").textContent = s.addAnotherBtn;
    $("honestFoot").textContent = s.honestFoot;
    if (state.pushSubscribed) {
      $("pushBadge").textContent = s.pushActive;
      $("pushBadge").className = "pill pill-ok";
      $("enablePushBtn").classList.add("hidden");
    }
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
    if (!resp.ok) throw new Error(data.error || "http_" + resp.status);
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
    await api("/api/v1/devices/register", "POST", payload);
  }

  function urlBase64ToUint8Array(base64String) {
    const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
    const raw = atob(base64);
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i += 1) out[i] = raw.charCodeAt(i);
    return out;
  }

  async function enableWebPush() {
    const s = t();
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      showToast(s.pushUnsupported, true);
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") {
        showToast(s.msgPushDenied, true);
        return;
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
      await ensureRegistered(sub.toJSON());
      state.pushSubscribed = true;
      saveState(state);
      applyTexts();
      showToast(s.msgPushOk);
    } catch (e) {
      showToast(s.msgErr, true);
    }
  }

  function renderTravelers(travelers) {
    const s = t();
    const wrap = $("travelersWrap");
    wrap.innerHTML = "";
    if (!travelers || travelers.length === 0) {
      wrap.classList.add("hidden");
      $("pairCard").classList.remove("hidden");
      $("refreshRow").classList.add("hidden");
      return;
    }
    wrap.classList.remove("hidden");
    $("refreshRow").classList.remove("hidden");
    if (!$("pairCard").dataset.manualOpen) $("pairCard").classList.add("hidden");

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
      } else if (tr.mode === "tour_running") {
        pillClass = "pill-gold";
        const act = s.activities[tr.tourActivity] || s.activities.walk;
        const back = tr.tourExpectedReturnMs ? ` · ${s.expectedBack} ${fmtTime(tr.tourExpectedReturnMs)}` : "";
        statusText = `${s.statusTour} (${act}${back})`;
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
        const aUrl = `https://maps.apple.com/?ll=${lat.toFixed(6)},${lng.toFixed(6)}&q=WegFuchs`;
        const acc = accuracyMeters != null ? ` · ${s.accuracyPrefix}${Math.round(accuracyMeters)} m` : "";
        locHtml = `
          <div class="map-box">
            <strong>📍 ${s.locationTitle} (${fmtTime(recordedAtMs)}${acc})</strong>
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
        .slice(0, 4)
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

  async function refreshStatus() {
    try {
      await ensureRegistered();
      const data = await api("/api/v1/trusted/status", "GET");
      renderTravelers(data.travelers || []);
    } catch {}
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
      await refreshStatus();
    } catch {
      showToast(s.msgErr, true);
    }
  }

  async function init() {
    applyTexts();
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/wegfuchs/app/sw.js").catch(() => {});
      navigator.serviceWorker.addEventListener("message", (ev) => {
        if (ev.data && ev.data.kind === "wegfuchs-push") refreshStatus();
      });
      navigator.serviceWorker.ready.then((reg) =>
        reg.pushManager?.getSubscription().then((sub) => {
          if (sub) {
            state.pushSubscribed = true;
            saveState(state);
            applyTexts();
          }
        }),
      ).catch(() => {});
    }

    const params = new URLSearchParams(location.search);
    const urlCode = (params.get("code") || "").replace(/\D/g, "");
    if (urlCode.length === 6) {
      $("codeInput").value = urlCode;
      $("pairCard").dataset.manualOpen = "1";
      $("pairCard").classList.remove("hidden");
    }

    $("langToggle").addEventListener("click", () => {
      state.locale = state.locale === "en" ? "de" : "en";
      saveState(state);
      applyTexts();
      refreshStatus();
    });
    $("enablePushBtn").addEventListener("click", enableWebPush);
    $("pairBtn").addEventListener("click", redeemCode);
    $("refreshBtn").addEventListener("click", refreshStatus);
    $("showPairBtn").addEventListener("click", () => {
      $("pairCard").dataset.manualOpen = "1";
      $("pairCard").classList.toggle("hidden");
    });

    await refreshStatus();
    setInterval(refreshStatus, 15000);
  }

  init();
})();

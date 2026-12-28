/* Progressive Enhancement for Günter Struck Homepage
   - Subtle cursor spotlight on glass cards (desktop fine pointers only)
   - Active section highlight for desktop pill nav & mobile floating bottom dock
   - Native <dialog closedby="any"> lightbox with Safari/Firefox fallbacks
   - Clearly visible yet tasteful seasonal overlay (Winter/Spring/Summer/Autumn)
   - Explicit opt-in support for Windows PCs with prefers-reduced-motion enabled */

(() => {
  const root = document.documentElement;
  const osReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 0. Live Theme Switcher (TürchenKalender-365 Pastell-Tag ↔ Kosmos Sternennacht)
  const themeButtons = Array.from(document.querySelectorAll('[data-theme-toggle]'));
  const applyTheme = (theme, persist = false) => {
    const next = theme === 'night' ? 'night' : 'pastel';
    root.dataset.theme = next;
    const cs = document.querySelector('meta[name="color-scheme"]');
    const tc = document.querySelector('meta[name="theme-color"]');
    if (cs) cs.content = next === 'pastel' ? 'light' : 'dark';
    if (tc) tc.content = next === 'pastel' ? '#f8f7ff' : '#0a1929';
    themeButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(next === 'night'));
    });
    if (persist) {
      try {
        localStorage.setItem('gs-theme', next);
      } catch {
        // Ignore storage restrictions
      }
    }
  };

  applyTheme(root.dataset.theme === 'night' ? 'night' : 'pastel', false);

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = root.dataset.theme === 'pastel' ? 'night' : 'pastel';
      applyTheme(next, true);
    });
  });

  window.addEventListener('storage', (ev) => {
    if (ev.key === 'gs-theme' && (ev.newValue === 'pastel' || ev.newValue === 'night')) {
      applyTheme(ev.newValue, false);
    }
  });

  // 1. Motion state management (respects OS reduced-motion by default, allows explicit user opt-in/pause)
  const motionBtn = document.getElementById('motion-toggle');
  const isMotionActive = () => {
    if (root.dataset.motion === 'paused') return false;
    if (root.dataset.motion === 'force') return true;
    return !osReducedMotion;
  };

  const syncMotionButton = () => {
    if (!motionBtn) return;
    motionBtn.textContent = isMotionActive() ? '⏸ Effekte pausieren' : '✦ Effekte aktivieren';
  };

  try {
    const saved = localStorage.getItem('gs-motion') || sessionStorage.getItem('gs-motion');
    if (saved === 'paused' || saved === 'force') {
      root.dataset.motion = saved;
    }
  } catch {
    // Ignore storage restrictions
  }
  syncMotionButton();

  // 2. Background Golden Lightpoints + Foreground Seasonal SVG Overlay
  const ambientLayer = document.getElementById('ambient-layer');
  const seasonOverlay = document.getElementById('season-overlay');
  const seasonBtn = document.getElementById('season-toggle');

  const SEASONS = [
    { id: 'winter', label: '❄ Winter' },
    { id: 'spring', label: '✿ Frühling' },
    { id: 'summer', label: '✦ Sommer' },
    { id: 'autumn', label: '❧ Herbst' },
  ];

  const SVG_SHAPES = {
    winter:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1"/><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/></svg>',
    spring:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5c2.2 2.8 2.6 5.8 0 8.5-2.6-2.7-2.2-5.7 0-8.5Z" opacity=".95"/><path d="M21.5 12c-2.8 2.2-5.8 2.6-8.5 0 2.7-2.6 5.7-2.2 8.5 0Z" opacity=".88"/><path d="M12 21.5c-2.2-2.8-2.6-5.8 0-8.5 2.6 2.7 2.2 5.7 0 8.5Z" opacity=".9"/><path d="M2.5 12c2.8-2.2 5.8-2.6 8.5 0-2.7 2.6-5.7 2.2-8.5 0Z" opacity=".85"/><circle cx="12" cy="12" r="2.4" fill="#ffb84d"/></svg>',
    autumn:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.8 4.2C13.5 3.6 7.5 6.8 5.2 12.6c-.7 1.8-.9 3.7-.7 5.5 1.9.3 3.9.1 5.7-.6 5.8-2.3 9-8.3 9.6-13.3Z"/><path d="M4.5 19.5 14.2 9.8" stroke="#fff3d6" stroke-width="1.3" stroke-linecap="round" opacity=".65"/></svg>',
  };

  const detectSeason = () => {
    const month = new Date().getMonth();
    if (month === 11 || month <= 1) return 'winter';
    if (month >= 2 && month <= 4) return 'spring';
    if (month >= 5 && month <= 7) return 'summer';
    return 'autumn';
  };

  let currentSeason = detectSeason();

  const renderAmbientParticles = (seasonId) => {
    const meta = SEASONS.find((s) => s.id === seasonId) || SEASONS[0];
    if (seasonBtn) {
      seasonBtn.textContent = meta.label;
      seasonBtn.title = 'Jahreszeiten-Effekt wechseln (Winter · Frühling · Sommer · Herbst)';
    }

    if (ambientLayer) {
      ambientLayer.querySelectorAll('.ambient-particle, .night-drifter, .pastel-balloon').forEach((n) => n.remove());
    }
    if (seasonOverlay) {
      seasonOverlay.replaceChildren();
    }

    const explicitlyPaused = root.dataset.motion === 'paused';
    const isMobile = window.matchMedia('(max-width: 55.99rem)').matches;

    // A0) Dezente schwebende Elemente im Hintergrund (immer ruhig aktiv, außer bei ausdrücklicher Pause):
    //     - Sternennacht: sanft horizontal/diagonal wandernde Sterne
    //     - Pastell-Tag: vereinzelte bunte Pastell-Luftballons in sanfter Wellenbewegung
    if (ambientLayer && !explicitlyPaused) {
      const bgFrag = document.createDocumentFragment();

      const nightSpecs = isMobile
        ? [
            { top: '18%', size: 3.2, dur: 28, delay: -6, wave: '-22px', op: 0.52, gold: false },
            { top: '46%', size: 3.6, dur: 34, delay: -18, wave: '26px', op: 0.46, gold: true },
            { top: '74%', size: 2.8, dur: 31, delay: -11, wave: '-18px', op: 0.48, gold: false },
          ]
        : [
            { top: '15%', size: 3.4, dur: 28, delay: -5, wave: '-24px', op: 0.56, gold: false },
            { top: '31%', size: 3.8, dur: 36, delay: -19, wave: '28px', op: 0.48, gold: true },
            { top: '49%', size: 3.0, dur: 31, delay: -11, wave: '-20px', op: 0.5, gold: false },
            { top: '65%', size: 3.6, dur: 38, delay: -27, wave: '24px', op: 0.46, gold: true },
            { top: '81%', size: 3.0, dur: 33, delay: -14, wave: '-22px', op: 0.5, gold: false },
          ];

      for (const s of nightSpecs) {
        const star = document.createElement('span');
        star.className = s.gold ? 'night-drifter night-drifter--gold' : 'night-drifter';
        star.style.top = s.top;
        star.style.width = `${s.size}px`;
        star.style.height = `${s.size}px`;
        star.style.setProperty('--dur', `${s.dur}s`);
        star.style.setProperty('--delay', `${s.delay}s`);
        star.style.setProperty('--wave', s.wave);
        star.style.setProperty('--op', String(s.op));
        bgFrag.appendChild(star);
      }

      const bgBalloonSvg = (fill) =>
        `<svg viewBox="0 0 36 56" aria-hidden="true"><ellipse cx="18" cy="18" rx="13" ry="15.5" fill="${fill}" opacity="0.88"/><ellipse cx="13.5" cy="13" rx="3.4" ry="5.5" fill="#ffffff" opacity="0.46"/><path d="M18 33.5 L15.5 37 L20.5 37 Z" fill="${fill}" opacity="0.88"/><path d="M18 37 Q13 44 19 49 T17 55" fill="none" stroke="${fill}" stroke-width="1.3" opacity="0.55"/></svg>`;

      const balloonSpecs = isMobile
        ? [
            { top: '26%', size: 26, dur: 30, delay: -7, op: 0.42, color: '#fb7185', rtl: false },
            { top: '58%', size: 24, dur: 34, delay: -19, op: 0.4, color: '#fbbf24', rtl: true },
            { top: '78%', size: 26, dur: 32, delay: -14, op: 0.38, color: '#38bdf8', rtl: false },
          ]
        : [
            { top: '18%', size: 30, dur: 29, delay: -6, op: 0.46, color: '#fb7185', rtl: false },
            { top: '38%', size: 28, dur: 35, delay: -21, op: 0.44, color: '#fbbf24', rtl: true },
            { top: '54%', size: 32, dur: 32, delay: -12, op: 0.42, color: '#38bdf8', rtl: false },
            { top: '70%', size: 26, dur: 37, delay: -28, op: 0.42, color: '#a78bfa', rtl: true },
            { top: '82%', size: 28, dur: 33, delay: -16, op: 0.4, color: '#34d399', rtl: false },
          ];

      for (const b of balloonSpecs) {
        const node = document.createElement('span');
        node.className = b.rtl ? 'pastel-balloon pastel-balloon--rtl' : 'pastel-balloon';
        node.style.top = b.top;
        node.style.width = `${b.size}px`;
        node.style.setProperty('--dur', `${b.dur}s`);
        node.style.setProperty('--delay', `${b.delay}s`);
        node.style.setProperty('--op', String(b.op));
        node.innerHTML = bgBalloonSvg(b.color);
        bgFrag.appendChild(node);
      }

      ambientLayer.appendChild(bgFrag);
    }

    if (!isMotionActive()) return;
    let seed = seasonId.charCodeAt(0) * 193 + 31;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };

    // A) Background golden Lichtpunkte
    if (ambientLayer) {
      const frag = document.createDocumentFragment();
      const lightCount = isMobile ? 5 : 8;
      for (let i = 0; i < lightCount; i++) {
        const el = document.createElement('span');
        el.className = 'ambient-particle ambient-particle--lightpoint';
        const size = (3 + rnd() * 2.8).toFixed(1);
        el.style.left = `${(6 + rnd() * 88).toFixed(1)}%`;
        el.style.top = `${(48 + rnd() * 48).toFixed(1)}%`;
        el.style.width = `${size}px`;
        el.style.height = `${size}px`;
        el.style.setProperty('--dur', `${(14 + rnd() * 10).toFixed(1)}s`);
        el.style.setProperty('--delay', `${(-rnd() * 14).toFixed(1)}s`);
        el.style.setProperty('--drift', `${((rnd() - 0.5) * 60).toFixed(0)}px`);
        el.style.setProperty('--op', (0.38 + rnd() * 0.28).toFixed(2));
        frag.appendChild(el);
      }
      ambientLayer.appendChild(frag);
    }

    // B) Delicate, unmistakable seasonal foreground veil (spread across the entire viewport immediately!)
    if (seasonOverlay) {
      const frag = document.createDocumentFragment();
      const count = isMobile ? 9 : 14;
      for (let i = 0; i < count; i++) {
        const el = document.createElement('span');
        el.className = `season-particle season-particle--${seasonId}`;
        const size = seasonId === 'summer'
          ? 7 + rnd() * 6
          : seasonId === 'winter'
            ? 11 + rnd() * 7
            : 13 + rnd() * 7;
        // Spread horizontally, keeping slight emphasis near screen margins so central reading stays effortless
        const lane = (i + 0.25 + rnd() * 0.5) / count;
        el.style.left = `${(4 + lane * 92).toFixed(1)}%`;
        el.style.top = seasonId === 'summer'
          ? `${(52 + rnd() * 44).toFixed(1)}%`
          : '0%';
        el.style.width = `${size.toFixed(1)}px`;
        el.style.height = `${size.toFixed(1)}px`;
        const dur = 11 + rnd() * 9;
        // Negative staggered delay ensures shapes are ALREADY visible mid-screen the instant you switch seasons!
        el.style.setProperty('--dur', `${dur.toFixed(1)}s`);
        el.style.setProperty('--delay', `${(-(i / count) * dur).toFixed(1)}s`);
        el.style.setProperty('--drift', `${(seasonId === 'summer' ? (rnd() - 0.5) * 80 : 28 + rnd() * 58).toFixed(0)}px`);
        el.style.setProperty('--op', (0.42 + rnd() * 0.28).toFixed(2));
        if (SVG_SHAPES[seasonId]) {
          el.innerHTML = SVG_SHAPES[seasonId];
        }
        frag.appendChild(el);
      }
      seasonOverlay.appendChild(frag);
    }
  };

  renderAmbientParticles(currentSeason);

  const saveMotionChoice = (value) => {
    try {
      localStorage.setItem('gs-motion', value);
      sessionStorage.setItem('gs-motion', value);
    } catch {
      // Ignore storage restrictions
    }
  };

  let syncTidePlayback = () => {};

  if (motionBtn) {
    motionBtn.addEventListener('click', () => {
      if (isMotionActive()) {
        root.dataset.motion = 'paused';
      } else {
        root.dataset.motion = 'force';
      }
      syncMotionButton();
      renderAmbientParticles(currentSeason);
      syncTidePlayback();
      saveMotionChoice(root.dataset.motion || 'running');
    });
  }

  if (seasonBtn) {
    seasonBtn.addEventListener('click', () => {
      const idx = SEASONS.findIndex((s) => s.id === currentSeason);
      currentSeason = SEASONS[(idx + 1) % SEASONS.length].id;
      // Clicking the seasonal button explicitly activates effects even on corporate PCs with reduced-motion!
      if (!isMotionActive()) {
        root.dataset.motion = 'force';
        syncMotionButton();
        saveMotionChoice('force');
      }
      renderAmbientParticles(currentSeason);
      syncTidePlayback();
    });
  }

  // 3. Smooth one-shot count-up for Hero highlight numbers (e.g. 20+)
  if (isMotionActive() && 'IntersectionObserver' in window) {
    const counters = document.querySelectorAll('[data-count-to]');
    const countObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target;
          countObserver.unobserve(el);
          const target = Number(el.getAttribute('data-count-to'));
          const suffix = el.getAttribute('data-count-suffix') || '';
          const duration = 900;
          const start = performance.now();
          const step = (now) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = `${Math.round(target * eased)}${suffix}`;
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.5 }
    );
    counters.forEach((c) => countObserver.observe(c));
  }

  // 4. Desktop pointer spotlight glow on glass cards
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (canHover) {
    document.querySelectorAll('.glass-card').forEach((card) => {
      card.addEventListener('pointermove', (ev) => {
        if (!isMotionActive()) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${Math.round(ev.clientX - rect.left)}px`);
        card.style.setProperty('--my', `${Math.round(ev.clientY - rect.top)}px`);
      }, { passive: true });
    });
  }

  // 5. Active section highlight across desktop nav & mobile bottom dock
  const sections = ['start', 'projekte', 'geschichte', 'ki', 'haltung', 'kontakt']
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const navLinks = Array.from(document.querySelectorAll('[data-nav-target]'));

  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    const setActive = (id) => {
      navLinks.forEach((link) => {
        const target = link.getAttribute('data-nav-target');
        const active =
          target === id ||
          (id === 'ki' && target === 'projekte') ||
          (id === 'haltung' && target === 'geschichte');
        link.classList.toggle('is-active', active);
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length) {
          setActive(visible[0].target.id);
        }
      },
      { rootMargin: '-20% 0px -55% 0px', threshold: [0, 0.05, 0.15] }
    );

    sections.forEach((sec) => observer.observe(sec));
  }

  // 6. Native Modal Lightbox (<dialog closedby="any">) with Modern Web Guidance fallbacks
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbTitle = document.getElementById('lightbox-title');
  const lbCaption = document.getElementById('lightbox-caption');

  if (lightbox && lbImg && lbTitle && lbCaption) {
    let supportsDisplayTransition;
    const canTransitionDisplay = () => {
      if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
      if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
        return false;
      }
      const probe = document.createElement('div');
      probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
      document.body.appendChild(probe);
      getComputedStyle(probe).display;
      probe.style.display = 'none';
      supportsDisplayTransition = getComputedStyle(probe).display === 'block';
      probe.remove();
      return supportsDisplayTransition;
    };

    const supportsTopLayerExit = () =>
      Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());

    const closeLightbox = async () => {
      if (!lightbox.open) return;
      if (!supportsTopLayerExit()) {
        lightbox.setAttribute('data-closing', '');
        const animations = lightbox.getAnimations({ subtree: true });
        if (animations.length > 0) {
          await Promise.race([
            Promise.allSettled(animations.map((a) => a.finished)),
            new Promise((r) => setTimeout(r, 600)),
          ]);
        }
        if (!lightbox.hasAttribute('data-closing')) return;
        lightbox.removeAttribute('data-closing');
      }
      lightbox.close();
    };

    document.querySelectorAll('[data-lightbox-src]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        lbImg.src = trigger.getAttribute('data-lightbox-src') || '';
        lbImg.alt = trigger.getAttribute('data-lightbox-alt') || '';
        lbTitle.textContent = trigger.getAttribute('data-lightbox-title') || 'Großansicht';
        lbCaption.textContent = trigger.getAttribute('data-lightbox-caption') || '';
        lightbox.removeAttribute('data-closing');
        lightbox.showModal();
      });
    });

    const closeBtn = document.getElementById('lightbox-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => closeLightbox());
    }

    lightbox.addEventListener('cancel', (ev) => {
      if (!supportsTopLayerExit()) {
        ev.preventDefault();
        closeLightbox();
      }
    });

    lightbox.addEventListener('close', () => {
      lightbox.returnValue = '';
    });

    // Safari fallback for closedby="any" light dismiss
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (ev) => {
        const r = lightbox.getBoundingClientRect();
        return ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom;
      };
      let pressedOutside = false;
      lightbox.addEventListener('pointerdown', (ev) => {
        pressedOutside = outside(ev);
      });
      lightbox.addEventListener('pointerup', (ev) => {
        if (pressedOutside && outside(ev)) {
          closeLightbox();
        }
      });
    }
  }

  // WattFuchs Gezeiten-Vorschau: läuft sichtbar ruhig mit (nur bei ausdrücklicher Pause anhalten)
  const tideVideo = document.querySelector('[data-watt-tide]');
  if (tideVideo) {
    const tideLabel = document.querySelector('[data-watt-tide-label]');
    let tideVisible = true;

    const syncTideLabel = () => {
      if (!tideLabel) return;
      const t = tideVideo.currentTime || 0;
      const d = tideVideo.duration || 20.25;
      const p = d > 0 ? t / d : 0;
      if (p < 0.08 || p > 0.92) {
        tideLabel.textContent = 'Niedrigwasser · Neuwerk frei';
      } else if (p < 0.42) {
        tideLabel.textContent = 'Flut läuft auf · Simulation';
      } else if (p < 0.58) {
        tideLabel.textContent = 'Hochwasser · Simulation';
      } else {
        tideLabel.textContent = 'Ebbe · Wasser zieht sich zurück';
      }
    };

    const prevSync = syncTidePlayback;
    syncTidePlayback = () => {
      prevSync();
      if (root.dataset.motion === 'paused' || !tideVisible) {
        tideVideo.pause();
      } else {
        tideVideo.muted = true;
        tideVideo.play().catch(() => {});
      }
    };

    tideVideo.addEventListener('timeupdate', syncTideLabel);

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            tideVisible = entry.isIntersecting;
            syncTidePlayback();
          }
        },
        { threshold: 0.15 }
      );
      io.observe(tideVideo);
    } else {
      syncTidePlayback();
    }
  }

  // WanderFuchs 3D-Tourflug-Vorschau (Baldeneysee & Partnachklamm im sanften Wechsel)
  const wanderVideo = document.querySelector('[data-wander-flight]');
  if (wanderVideo) {
    const wanderLabel = document.querySelector('[data-wander-flight-label]');
    let wanderVisible = true;

    const syncWanderLabel = () => {
      if (!wanderLabel) return;
      const t = wanderVideo.currentTime || 0;
      const d = wanderVideo.duration || 22.0;
      const p = d > 0 ? t / d : 0;
      if (p < 0.48 || p > 0.96) {
        wanderLabel.textContent = 'Baldeneysee · 3D-Tourflug';
      } else {
        wanderLabel.textContent = 'Partnachklamm · 3D-Alpenflug';
      }
    };

    const prevSyncWander = syncTidePlayback;
    syncTidePlayback = () => {
      prevSyncWander();
      if (root.dataset.motion === 'paused' || !wanderVisible) {
        wanderVideo.pause();
      } else {
        wanderVideo.muted = true;
        wanderVideo.play().catch(() => {});
      }
    };

    wanderVideo.addEventListener('timeupdate', syncWanderLabel);

    if ('IntersectionObserver' in window) {
      const wio = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            wanderVisible = entry.isIntersecting;
            syncTidePlayback();
          }
        },
        { threshold: 0.15 }
      );
      wio.observe(wanderVideo);
    } else {
      syncTidePlayback();
    }
  }

  // TürchenKalender 365 Zwillings-Bühne: echte Jahreszeiten-Bilder + lokale Partikel
  const kalenderStage = document.querySelector('[data-kalender-stage]');
  if (kalenderStage) {
    const kImg = kalenderStage.querySelector('[data-kalender-img]');
    const kFx = kalenderStage.querySelector('[data-kalender-fx]');
    const kLabel = kalenderStage.querySelector('[data-kalender-label]');
    const kBtns = Array.from(kalenderStage.querySelectorAll('[data-kseason]'));

    const K_META = {
      winter: { img: '/assets/kalender-winter.jpg', label: 'TürchenKalender · Winter' },
      spring: { img: '/assets/kalender-spring.jpg', label: 'TürchenKalender · Frühling' },
      summer: { img: '/assets/kalender-summer.jpg', label: 'TürchenKalender · Sommer' },
      autumn: { img: '/assets/kalender-autumn.jpg', label: 'TürchenKalender · Herbst' },
    };

    const BALLOON_COLORS = ['#fb7185', '#fbbf24', '#38bdf8', '#a78bfa', '#34d399'];
    const FLOWER_COLORS = ['#f472b6', '#fb7185', '#fbbf24', '#c084fc', '#60a5fa'];
    const LEAF_COLORS = ['#f97316', '#ef4444', '#f59e0b', '#eab308'];

    const balloonSvg = (color) =>
      `<svg viewBox="0 0 24 32" width="18" height="24" aria-hidden="true"><ellipse cx="12" cy="11" rx="8.5" ry="10" fill="${color}"/><ellipse cx="9" cy="8" rx="2.3" ry="3.8" fill="#ffffff" opacity="0.45"/><path d="M12 21 L10.5 23 L13.5 23 Z" fill="${color}"/><path d="M12 23 Q10 27 13 31" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.75"/></svg>`;

    const flowerSvg = (color) =>
      `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><g fill="${color}"><circle cx="12" cy="6" r="4.2"/><circle cx="18" cy="12" r="4.2"/><circle cx="12" cy="18" r="4.2"/><circle cx="6" cy="12" r="4.2"/></g><circle cx="12" cy="12" r="3.4" fill="#fde047"/></svg>`;

    const leafSvg = (color) =>
      `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M20 4 C13 3.5 7 7 5 13 C4.3 15 4.2 17 4.5 19 C6.5 19.3 8.5 19.1 10.5 18.4 C16.5 16.2 19.5 10 20 4 Z" fill="${color}"/><path d="M4.5 19 L14.5 9.5" stroke="#fff7ed" stroke-width="1.3" stroke-linecap="round" opacity="0.75"/></svg>`;

    const snowSvg =
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M2 12h20M5 5l14 14M19 5L5 19"/><circle cx="12" cy="12" r="2.2" fill="#ffffff" stroke="none"/></svg>';

    const renderKalenderSeason = (seasonId) => {
      const id = K_META[seasonId] ? seasonId : 'winter';
      kalenderStage.dataset.season = id;
      if (kImg) kImg.src = K_META[id].img;
      if (kLabel) kLabel.textContent = K_META[id].label;
      kBtns.forEach((b) => {
        const active = b.dataset.kseason === id;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      if (!kFx) return;
      kFx.replaceChildren();
      const count = 9;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < count; i++) {
        const item = document.createElement('span');
        item.className = `kfx-item kfx-item--${id}`;
        const lane = ((i + 0.5) / count) * 86 + 7;
        item.style.left = `${lane.toFixed(1)}%`;
        const dur = (5.6 + ((i * 1.37) % 3.6)).toFixed(1);
        const delay = (-((i * 1.13) % 6.5)).toFixed(1);
        const drift = (((i % 2 === 0 ? 1 : -1) * (12 + (i * 5) % 18))).toFixed(0);
        item.style.setProperty('--dur', `${dur}s`);
        item.style.setProperty('--delay', `${delay}s`);
        item.style.setProperty('--drift', `${drift}px`);
        if (id === 'winter') item.innerHTML = snowSvg;
        else if (id === 'summer') item.innerHTML = balloonSvg(BALLOON_COLORS[i % BALLOON_COLORS.length]);
        else if (id === 'spring') item.innerHTML = flowerSvg(FLOWER_COLORS[i % FLOWER_COLORS.length]);
        else item.innerHTML = leafSvg(LEAF_COLORS[i % LEAF_COLORS.length]);
        frag.appendChild(item);
      }
      kFx.appendChild(frag);
    };

    renderKalenderSeason(currentSeason);

    kBtns.forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        renderKalenderSeason(btn.dataset.kseason);
      });
    });

    // Auch mit dem globalen Jahreszeiten-Umschalter unten synchron bleiben
    if (seasonBtn) {
      seasonBtn.addEventListener('click', () => {
        renderKalenderSeason(currentSeason);
      });
    }
  }

  // TourFuchs Spotlight: ruhiger Hell↔Dunkel-Wechsel + 3 echte Ansichten (Lichterkarte · Gebiete · 12 Bezirke)
  const tfStage = document.querySelector('[data-tourfuchs-stage]');
  if (tfStage) {
    const tfSlides = Array.from(tfStage.querySelectorAll('[data-tf-slide]'));
    const tfBtns = Array.from(tfStage.querySelectorAll('[data-tf-btn]'));
    const tfZoom = tfStage.querySelector('[data-tf-zoom]');
    const tfCaption = tfStage.querySelector('[data-tf-caption]');

    const TF_META = {
      dark: {
        src: '/assets/tourfuchs-spot.jpg?v=20261227i',
        title: 'TourFuchs – Die Lichterkarte (Dunkelmodus)',
        alt: 'TourFuchs Lichterkarte im Dunkelmodus mit realistischer Verteilung der Kunden-Lichtpunkte über Deutschland',
        caption: 'Echte TourFuchs-Ansicht im Dunkelmodus mit realistischer Ballungsraum-Verteilung (Demo-Daten). 100 % lokal im Browser.',
        barPrefix: '✦ Lichterkarte',
        barSuffix: ' · Dunkelmodus',
      },
      light: {
        src: '/assets/tourfuchs-light.jpg?v=20261227i',
        title: 'TourFuchs – Vertriebsgebiete im hellen Modus',
        alt: 'TourFuchs im hellen Modus mit farbigen Vertriebsgebieten Nord, Ost und Süd',
        caption: 'Dieselbe Karte im hellen Tageslicht-Modus mit klar abgegrenzten Vertriebsgebieten (Nord · Ost · Süd).',
        barPrefix: '🗺️ Gebiete',
        barSuffix: ' · Nord, Ost & Süd',
      },
      bezirke: {
        src: '/assets/tourfuchs-bezirke.jpg',
        title: 'TourFuchs GeoFuchs – 12 Vertriebsbezirke & Planung',
        alt: 'TourFuchs GeoFuchs im hellen Modus mit 12 farbigen Vertriebsbezirken, Umsatz-Kapseln und Gebietsplanung',
        caption: 'Detailansicht der Gebietsplanung im hellen Modus: 12 Bezirke auf Landkreisebene mit Umsatz-Übersicht (Demo-Daten).',
        barPrefix: '📊 12 Bezirke',
        barSuffix: ' · Gebietsplanung',
      },
    };

    let activeView = root.dataset.theme === 'pastel' ? 'light' : 'dark';
    let pinnedToBezirke = false;
    let tfVisible = true;
    let tfTimer = null;

    const showTfView = (viewId) => {
      const id = TF_META[viewId] ? viewId : 'dark';
      activeView = id;
      const meta = TF_META[id];
      tfSlides.forEach((img) => {
        img.classList.toggle('is-active', img.dataset.tfSlide === id);
      });
      tfBtns.forEach((btn) => {
        const active = btn.dataset.tfBtn === id;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      if (tfZoom) {
        tfZoom.setAttribute('data-lightbox-src', meta.src);
        tfZoom.setAttribute('data-lightbox-title', meta.title);
        tfZoom.setAttribute('data-lightbox-alt', meta.alt);
        tfZoom.setAttribute('data-lightbox-caption', meta.caption);
      }
      if (tfCaption) {
        tfCaption.textContent = '';
        const strong = document.createElement('strong');
        strong.textContent = meta.barPrefix;
        tfCaption.append(strong, document.createTextNode(meta.barSuffix));
      }
    };

    const stopTfCycle = () => {
      if (tfTimer) {
        clearInterval(tfTimer);
        tfTimer = null;
      }
    };

    const startTfCycle = () => {
      stopTfCycle();
      if (pinnedToBezirke || !tfVisible || root.dataset.motion === 'paused') return;
      tfTimer = setInterval(() => {
        if (pinnedToBezirke || !tfVisible || root.dataset.motion === 'paused') return;
        showTfView(activeView === 'dark' ? 'light' : 'dark');
      }, 8000);
    };

    showTfView(activeView);
    startTfCycle();

    tfBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tfBtn;
        if (target === 'bezirke') {
          pinnedToBezirke = true;
          stopTfCycle();
          showTfView('bezirke');
        } else {
          pinnedToBezirke = false;
          showTfView(target);
          startTfCycle();
        }
      });
    });

    // Wenn der Besucher das Seiten-Theme wechselt (Pastell-Tag ↔ Sternennacht), folgt TourFuchs harmonisch
    themeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!pinnedToBezirke) {
          showTfView(root.dataset.theme === 'pastel' ? 'light' : 'dark');
          startTfCycle();
        }
      });
    });

    if (motionBtn) {
      motionBtn.addEventListener('click', () => {
        if (root.dataset.motion === 'paused') stopTfCycle();
        else startTfCycle();
      });
    }

    if ('IntersectionObserver' in window) {
      const tfIo = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            tfVisible = entry.isIntersecting;
            if (tfVisible) startTfCycle();
            else stopTfCycle();
          }
        },
        { threshold: 0.2 }
      );
      tfIo.observe(tfStage);
    }
  }

  // 7. 3er-Gruppen-Filter für Projekte (#projekte)
  const filterBtns = Array.from(document.querySelectorAll('[data-project-filter]'));
  const filterItems = Array.from(document.querySelectorAll('#projekte [data-category]'));
  const bentoGridEl = document.querySelector('#projekte .bento-grid');

  if (filterBtns.length && filterItems.length) {
    const applyProjectFilter = (category) => {
      filterBtns.forEach((btn) => {
        const active = btn.dataset.projectFilter === category;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      const visibleBento = [];
      filterItems.forEach((el) => {
        const cats = (el.dataset.category || '').split(/\s+/);
        const match = category === 'all' || cats.includes(category);
        el.classList.toggle('is-filtered-out', !match);
        el.classList.toggle('is-filtered-visible', match);
        el.classList.remove('is-span-full');
        if (match) {
          el.classList.add('is-visible');
          if (el.classList.contains('bento-card')) visibleBento.push(el);
        }
      });

      // Bei ungerader Kartenzahl in der gefilterten Ansicht (z. B. Natur: 3 Karten)
      // spannt die letzte sichtbare Karte sauber über die volle Breite statt eine Lücke zu lassen.
      if (category !== 'all' && visibleBento.length % 2 === 1) {
        visibleBento[visibleBento.length - 1].classList.add('is-span-full');
      }
      syncTidePlayback();
    };

      filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          applyProjectFilter(btn.dataset.projectFilter || 'all');
        });
      });
    }

  // 8. Hochformat-Fokus auf Smartphones (installierte PWA sperrt Portrait, Querformat-Hinweis abschaltbar)
  try {
    if (window.matchMedia('(display-mode: standalone)').matches && screen.orientation?.lock) {
      screen.orientation.lock('portrait').catch(() => {});
    }
  } catch {
    // Ignore unsupported browser orientation lock
  }

  const portraitDismiss = document.getElementById('portrait-guard-dismiss');
  if (portraitDismiss) {
    portraitDismiss.addEventListener('click', () => {
      root.dataset.allowLandscape = '1';
    });
  }
})();

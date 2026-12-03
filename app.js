(() => {
  "use strict";

  /* ============================================================
     APP STATE & REALISTIC SAMPLE DATA
  ============================================================ */
  const state = {
    currentScreen: "welcome",
    permissions: {
      wearable: false,
      calendar: false,
      notifications: false,
    },
    activeQuickIntervention: null,
    recommendationsApplied: false,
    selectedHeatmapIndex: 10, // Default selected cell: Wed 3P Drift
  };

  // Sample daily rhythm curve (8A to 6P, score 0-100)
  const dailyRhythmData = [
    { time: "8A", score: 78, status: "focus" },
    { time: "9:30A", score: 88, status: "focus" },
    { time: "11A", score: 85, status: "focus" },
    { time: "12:30P", score: 77, status: "focus" },
    { time: "2:42P", score: 72, status: "drift", isNow: true },
    { time: "4:30P", score: 76, status: "projected" },
    { time: "6P", score: 69, status: "projected" },
  ];

  // Sample 7-day x 4-slot cognitive heatmap
  const heatmapDays = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
  const heatmapSlots = [
    { label: "9A", fullTime: "9:00 AM" },
    { label: "12P", fullTime: "12:00 PM" },
    { label: "3P", fullTime: "3:00 PM" },
    { label: "6P", fullTime: "6:00 PM" },
  ];

  // 4 rows (time slots) x 7 cols (Mon-Sun)
  const heatmapCells = [
    // 9A
    { state: "focus", intensity: "high", score: 89, note: "Deep work block · High readiness after 7h 40m rest." },
    { state: "focus", intensity: "high", score: 86, note: "Spec writing session · Steady cadence, minimal switches." },
    { state: "focus", intensity: "high", score: 91, note: "Peak clarity · Uninterrupted morning architecture review." },
    { state: "focus", intensity: "high", score: 84, note: "Design critique prep · Strong baseline recovery." },
    { state: "focus", intensity: "soft", score: 79, note: "Sprint planning · Moderate load, steady focus." },
    { state: "focus", intensity: "soft", score: 82, note: "Light weekend reading · Relaxed cognitive rhythm." },
    { state: "focus", intensity: "soft", score: 80, note: "Weekly reset · Low strain, calm morning." },
    // 12P
    { state: "focus", intensity: "soft", score: 78, note: "Code review · Mild dip before lunch break." },
    { state: "drift", intensity: "high", score: 71, note: "Back-to-back standups · Early drift cues surfaced." },
    { state: "focus", intensity: "soft", score: 76, note: "1:1 check-ins · Balanced pacing with short break." },
    { state: "focus", intensity: "soft", score: 77, note: "Async triage · Stable attention before midday meal." },
    { state: "drift", intensity: "high", score: 70, note: "Cross-team sync · Context switching elevated." },
    { state: "focus", intensity: "high", score: 85, note: "Unstructured afternoon · High restorative energy." },
    { state: "focus", intensity: "high", score: 84, note: "Offline recharge · Consistent calm readiness." },
    // 3P
    { state: "drift", intensity: "high", score: 69, note: "Post-lunch drift · Two consecutive strategy calls." },
    { state: "overload", intensity: "high", score: 54, note: "Overload spike · 3h continuous meetings without buffer." },
    { state: "drift", intensity: "high", score: 68, note: "Afternoon drift · 4-min breathing reset stabilized score." },
    { state: "drift", intensity: "high", score: 72, note: "Today (live sample) · Mild drift ahead of 3 PM sync." },
    { state: "overload", intensity: "high", score: 58, note: "Friday wrap overload · Rapid Slack & ticket triage." },
    { state: "focus", intensity: "soft", score: 79, note: "Low digital load · Calm recovery trajectory." },
    { state: "focus", intensity: "soft", score: 81, note: "Gentle planning · Good readiness entering Monday." },
    // 6P
    { state: "focus", intensity: "soft", score: 75, note: "Shutdown ritual · Clean transition out of workday." },
    { state: "drift", intensity: "high", score: 65, note: "Late email check · Delayed mental wind-down." },
    { state: "focus", intensity: "soft", score: 74, note: "Evening walk · Cognitive tension eased quickly." },
    { state: "focus", intensity: "soft", score: 75, note: "Projected steady wind-down after afternoon buffer." },
    { state: "drift", intensity: "high", score: 66, note: "End-of-week fatigue · Early evening rest recommended." },
    { state: "focus", intensity: "high", score: 86, note: "Restorative evening · No work notifications." },
    { state: "focus", intensity: "high", score: 87, note: "Full recovery · Ready for the week ahead." },
  ];

  /* ============================================================
     DOM REFERENCES
  ============================================================ */
  const screens = {
    welcome: document.getElementById("screen-welcome"),
    permissions: document.getElementById("screen-permissions"),
    dashboard: document.getElementById("screen-dashboard"),
    breathing: document.getElementById("screen-breathing"),
    insights: document.getElementById("screen-insights"),
  };

  const loadingOverlay = document.getElementById("loading-overlay");
  const loadingMessage = document.getElementById("loading-message");

  // Screen 1 & 2
  const btnBeginSetup = document.getElementById("btn-begin-setup");
  const btnBackWelcome = document.getElementById("btn-back-welcome");
  const btnContinueDashboard = document.getElementById("btn-continue-dashboard");
  const permissionsHelper = document.getElementById("permissions-helper");
  const connectButtons = document.querySelectorAll("[data-connect]");

  // Screen 3
  const btnOpenSetup = document.getElementById("btn-open-setup");
  const dashboardSuccessBanner = document.getElementById("dashboard-success-banner");
  const btnDismissBanner = document.getElementById("btn-dismiss-banner");
  const gaugeProgressArc = document.getElementById("gauge-progress-arc");
  const dailySparklineSvg = document.getElementById("daily-sparkline-svg");
  const btnInterventionBreathing = document.getElementById("btn-intervention-breathing");
  const quickInterventionButtons = document.querySelectorAll("[data-quick-intervention]");
  const quickInterventionFeedback = document.getElementById("quick-intervention-feedback");
  const navToInsightsFromDash = document.getElementById("nav-to-insights-from-dash");

  // Screen 4
  const btnBackDashboardBreath = document.getElementById("btn-back-dashboard-breath");
  const btnToggleBreathPause = document.getElementById("btn-toggle-breath-pause");
  const breathPauseLabel = document.getElementById("breath-pause-label");
  const btnEndSession = document.getElementById("btn-end-session");
  const breathRing = document.getElementById("breath-ring");
  const breathHalo = document.getElementById("breath-halo");
  const breathPhaseLabel = document.getElementById("breath-phase-label");
  const breathCountdown = document.getElementById("breath-countdown");
  const breathCycleText = document.getElementById("breath-cycle-text");
  const breathElapsedText = document.getElementById("breath-elapsed-text");
  const phasePills = document.querySelectorAll(".phase-step");
  const cycleBarFills = document.querySelectorAll(".cycle-bar-fill");

  // Screen 5
  const btnBackDashboardInsights = document.getElementById("btn-back-dashboard-insights");
  const navToDashFromInsights = document.getElementById("nav-to-dash-from-insights");
  const heatmapGrid = document.getElementById("heatmap-grid");
  const tooltipTime = document.getElementById("tooltip-time");
  const tooltipBadge = document.getElementById("tooltip-badge");
  const tooltipDetail = document.getElementById("tooltip-detail");
  const btnApplyAll = document.getElementById("btn-apply-all");
  const recAppliedBadge = document.getElementById("rec-applied-badge");

  // Modal
  const confirmModal = document.getElementById("confirm-modal");
  const btnModalCancel = document.getElementById("btn-modal-cancel");
  const btnModalConfirm = document.getElementById("btn-modal-confirm");

  /* ============================================================
     NAVIGATION & LOADING HELPERS
  ============================================================ */
  function navigateTo(targetKey) {
    if (!screens[targetKey]) return;

    if (state.currentScreen === "breathing" && targetKey !== "breathing") {
      stopBreathingSession();
    }

    Object.entries(screens).forEach(([key, el]) => {
      if (key === targetKey) {
        el.hidden = false;
        requestAnimationFrame(() => {
          el.classList.add("screen--active");
        });
      } else {
        el.classList.remove("screen--active");
        el.hidden = true;
      }
    });

    state.currentScreen = targetKey;

    if (targetKey === "dashboard") {
      animateGauge(72);
    } else if (targetKey === "breathing") {
      startBreathingSession();
    }
  }

  function withLoading(message, durationMs, callback) {
    loadingMessage.textContent = message;
    loadingOverlay.hidden = false;
    window.setTimeout(() => {
      loadingOverlay.hidden = true;
      callback();
    }, durationMs);
  }

  /* ============================================================
     SCREEN 1 & 2: ONBOARDING & PERMISSIONS
  ============================================================ */
  btnBeginSetup.addEventListener("click", () => {
    navigateTo("permissions");
  });

  btnBackWelcome.addEventListener("click", () => {
    navigateTo("welcome");
  });

  function updatePermissionsUI() {
    const wearableConnected = state.permissions.wearable;
    btnContinueDashboard.disabled = !wearableConnected;

    if (wearableConnected) {
      permissionsHelper.innerHTML =
        '<strong>Wearable ready.</strong> You can continue now or connect optional signals.';
    } else {
      permissionsHelper.innerHTML =
        'Connect <strong>Wearable</strong> to unlock your dashboard.';
    }
  }

  connectButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.connect;
      const card = btn.closest(".permission-card");
      if (!key || btn.classList.contains("is-loading")) return;

      // Toggle off cleanly if already connected
      if (state.permissions[key]) {
        state.permissions[key] = false;
        btn.classList.remove("is-connected");
        btn.setAttribute("aria-pressed", "false");
        btn.textContent = "Connect";
        card.classList.remove("is-connected");
        updatePermissionsUI();
        return;
      }

      // Simulated connecting loading state
      btn.classList.add("is-loading");
      btn.disabled = true;
      btn.innerHTML = '<span class="mini-spinner" aria-hidden="true"></span><span>Connecting…</span>';

      window.setTimeout(() => {
        state.permissions[key] = true;
        btn.classList.remove("is-loading");
        btn.disabled = false;
        btn.classList.add("is-connected");
        btn.setAttribute("aria-pressed", "true");
        btn.innerHTML =
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Connected</span>';
        card.classList.add("is-connected");
        updatePermissionsUI();
      }, 480);
    });
  });

  btnContinueDashboard.addEventListener("click", () => {
    if (!state.permissions.wearable) return;
    withLoading("Calibrating sample baseline rhythm…", 550, () => {
      navigateTo("dashboard");
    });
  });

  /* ============================================================
     SCREEN 3: COGNITIVE DASHBOARD (GAUGE, SPARKLINE, INTERVENTIONS)
  ============================================================ */
  function animateGauge(score) {
    const totalLength = gaugeProgressArc.getTotalLength();
    gaugeProgressArc.style.strokeDasharray = `${totalLength}`;
    gaugeProgressArc.style.strokeDashoffset = `${totalLength}`;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const clamped = Math.max(0, Math.min(100, score));
        const offset = totalLength * (1 - clamped / 100);
        gaugeProgressArc.style.strokeDashoffset = `${offset}`;
      });
    });
  }

  function renderSparkline() {
    const width = 313;
    const height = 96;
    const padX = 10;
    const padTop = 14;
    const padBottom = 14;
    const plotW = width - padX * 2;
    const plotH = height - padTop - padBottom;

    const minVal = 50;
    const maxVal = 96;

    const points = dailyRhythmData.map((d, idx) => {
      const x = padX + (idx / (dailyRhythmData.length - 1)) * plotW;
      const norm = (d.score - minVal) / (maxVal - minVal);
      const y = padTop + (1 - norm) * plotH;
      return { ...d, x, y };
    });

    const buildSmoothPath = (pts) => {
      if (pts.length < 2) return "";
      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const cx = ((p0.x + p1.x) / 2).toFixed(1);
        d += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
      }
      return d;
    };

    const nowIdx = points.findIndex((p) => p.isNow);
    const pastPoints = points.slice(0, nowIdx + 1);
    const futurePoints = points.slice(nowIdx);

    const pastPath = buildSmoothPath(pastPoints);
    const futurePath = buildSmoothPath(futurePoints);
    const areaPath = `${pastPath} L ${pastPoints[pastPoints.length - 1].x.toFixed(1)} ${height} L ${pastPoints[0].x.toFixed(1)} ${height} Z`;
    const nowPt = points[nowIdx];

    dailySparklineSvg.innerHTML = `
      <defs>
        <linearGradient id="sparkAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#4caf7d" stop-opacity="0.28" />
          <stop offset="100%" stop-color="#4caf7d" stop-opacity="0" />
        </linearGradient>
        <linearGradient id="sparkLineGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#4caf7d" />
          <stop offset="75%" stop-color="#4caf7d" />
          <stop offset="100%" stop-color="#f5a623" />
        </linearGradient>
      </defs>
      <line x1="0" y1="${padTop + plotH * 0.5}" x2="${width}" y2="${padTop + plotH * 0.5}" stroke="rgba(143,163,192,0.12)" stroke-dasharray="3 4" />
      <path d="${areaPath}" fill="url(#sparkAreaGrad)" />
      <path d="${pastPath}" fill="none" stroke="url(#sparkLineGrad)" stroke-width="2.5" stroke-linecap="round" />
      <path d="${futurePath}" fill="none" stroke="rgba(143,163,192,0.45)" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round" />
      <circle cx="${nowPt.x.toFixed(1)}" cy="${nowPt.y.toFixed(1)}" r="8" fill="rgba(245,166,35,0.22)" />
      <circle cx="${nowPt.x.toFixed(1)}" cy="${nowPt.y.toFixed(1)}" r="4.2" fill="#f5a623" stroke="#0f1b2d" stroke-width="1.8" />
    `;
  }

  btnOpenSetup.addEventListener("click", () => {
    navigateTo("permissions");
  });

  btnDismissBanner.addEventListener("click", () => {
    dashboardSuccessBanner.hidden = true;
  });

  btnInterventionBreathing.addEventListener("click", () => {
    dashboardSuccessBanner.hidden = true;
    navigateTo("breathing");
  });

  quickInterventionButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.quickIntervention;
      const tag = btn.querySelector("[data-tag-for]");

      // Clear previous active states
      quickInterventionButtons.forEach((other) => {
        other.classList.remove("is-active");
        const otherTag = other.querySelector("[data-tag-for]");
        if (otherTag) {
          otherTag.textContent = other.dataset.quickIntervention === "walk" ? "START" : "QUEUE";
        }
      });

      if (state.activeQuickIntervention === id) {
        state.activeQuickIntervention = null;
        quickInterventionFeedback.hidden = true;
        return;
      }

      if (tag) tag.textContent = "…";
      window.setTimeout(() => {
        state.activeQuickIntervention = id;
        btn.classList.add("is-active");
        if (tag) tag.textContent = "ACTIVE";
        quickInterventionFeedback.hidden = false;
        quickInterventionFeedback.textContent =
          id === "walk"
            ? "3-minute gaze & posture timer queued (sample preview). Try Box Breathing for the full guided session."
            : "10-minute brown noise focus buffer armed ahead of your 3:00 PM sync (sample preview).";
      }, 240);
    });
  });

  navToInsightsFromDash.addEventListener("click", () => {
    navigateTo("insights");
  });

  /* ============================================================
     SCREEN 4: BOX BREATHING INTERVENTION (4s Inhale / 4s Hold / 4s Exhale)
  ============================================================ */
  const BREATH_PHASES = [
    { key: "inhale", label: "Inhale", durationSec: 4 },
    { key: "hold", label: "Hold", durationSec: 4 },
    { key: "exhale", label: "Exhale", durationSec: 4 },
  ];
  const CYCLE_SEC = 12; // 4 + 4 + 4
  const TARGET_CYCLES = 4;
  const MIN_SCALE = 0.68;
  const MAX_SCALE = 1.04;

  let breathRafId = null;
  let breathPaused = false;
  let breathElapsedMs = 0;
  let breathLastTs = null;

  function easeInOutSine(t) {
    return -(Math.cos(Math.PI * t) - 1) / 2;
  }

  function formatSeconds(totalSec) {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function updateBreathingVisuals(elapsedMs) {
    const totalSec = elapsedMs / 1000;
    const currentCycleIndex = Math.floor(totalSec / CYCLE_SEC);
    const displayCycle = Math.min(currentCycleIndex + 1, TARGET_CYCLES);
    const inCycleSec = totalSec % CYCLE_SEC;

    let phaseIndex = 0;
    let phaseElapsed = inCycleSec;
    if (inCycleSec >= 8) {
      phaseIndex = 2;
      phaseElapsed = inCycleSec - 8;
    } else if (inCycleSec >= 4) {
      phaseIndex = 1;
      phaseElapsed = inCycleSec - 4;
    }

    const phase = BREATH_PHASES[phaseIndex];
    const progress = Math.min(1, Math.max(0, phaseElapsed / phase.durationSec));
    const remaining = Math.max(1, Math.ceil(phase.durationSec - phaseElapsed));

    // Circle scale
    let scale = MIN_SCALE;
    if (phase.key === "inhale") {
      scale = MIN_SCALE + (MAX_SCALE - MIN_SCALE) * easeInOutSine(progress);
    } else if (phase.key === "hold") {
      scale = MAX_SCALE;
    } else {
      scale = MAX_SCALE - (MAX_SCALE - MIN_SCALE) * easeInOutSine(progress);
    }

    breathRing.style.transform = `scale(${scale.toFixed(4)})`;
    breathHalo.style.transform = `scale(${(scale * 1.06).toFixed(4)})`;
    breathHalo.style.opacity = phase.key === "hold" ? "0.95" : "0.72";

    breathPhaseLabel.textContent = phase.label;
    breathCountdown.textContent = `${remaining}s`;
    breathCycleText.textContent =
      currentCycleIndex >= TARGET_CYCLES
        ? `CYCLE ${currentCycleIndex + 1} · BONUS`
        : `CYCLE ${displayCycle} OF ${TARGET_CYCLES}`;
    breathElapsedText.textContent = formatSeconds(Math.floor(totalSec));

    phasePills.forEach((pill) => {
      pill.classList.toggle("phase-step--active", pill.dataset.phase === phase.key);
    });

    cycleBarFills.forEach((fill, idx) => {
      if (idx < currentCycleIndex) {
        fill.style.width = "100%";
      } else if (idx === currentCycleIndex) {
        fill.style.width = `${Math.min(100, (inCycleSec / CYCLE_SEC) * 100).toFixed(1)}%`;
      } else {
        fill.style.width = "0%";
      }
    });
  }

  function breathTick(ts) {
    if (breathLastTs === null) breathLastTs = ts;
    const delta = ts - breathLastTs;
    breathLastTs = ts;

    if (!breathPaused) {
      breathElapsedMs += delta;
      updateBreathingVisuals(breathElapsedMs);
    }

    breathRafId = requestAnimationFrame(breathTick);
  }

  function startBreathingSession() {
    stopBreathingSession();
    breathPaused = false;
    breathElapsedMs = 0;
    breathLastTs = null;
    breathPauseLabel.textContent = "PAUSE";
    updateBreathingVisuals(0);
    breathRafId = requestAnimationFrame(breathTick);
  }

  function stopBreathingSession() {
    if (breathRafId !== null) {
      cancelAnimationFrame(breathRafId);
      breathRafId = null;
    }
  }

  btnToggleBreathPause.addEventListener("click", () => {
    breathPaused = !breathPaused;
    breathPauseLabel.textContent = breathPaused ? "RESUME" : "PAUSE";
    if (!breathPaused) {
      breathLastTs = performance.now();
    }
  });

  btnBackDashboardBreath.addEventListener("click", () => {
    navigateTo("dashboard");
  });

  btnEndSession.addEventListener("click", () => {
    stopBreathingSession();
    withLoading("Logging breathing reset…", 420, () => {
      dashboardSuccessBanner.hidden = false;
      navigateTo("dashboard");
    });
  });

  /* ============================================================
     SCREEN 5: WEEKLY INSIGHTS (HEATMAP & MODAL)
  ============================================================ */
  function renderHeatmap() {
    heatmapGrid.innerHTML = "";

    // Top-left empty corner
    const corner = document.createElement("div");
    heatmapGrid.appendChild(corner);

    // Day column headers
    heatmapDays.forEach((day) => {
      const col = document.createElement("div");
      col.className = "heatmap-col-label";
      col.textContent = day;
      heatmapGrid.appendChild(col);
    });

    // Rows by time slot
    heatmapSlots.forEach((slot, rowIdx) => {
      const rowLabel = document.createElement("div");
      rowLabel.className = "heatmap-row-label";
      rowLabel.textContent = slot.label;
      heatmapGrid.appendChild(rowLabel);

      heatmapDays.forEach((day, colIdx) => {
        const index = rowIdx * 7 + colIdx;
        const cellData = heatmapCells[index];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "heatmap-cell";

        if (cellData.state === "focus") {
          btn.classList.add(
            cellData.intensity === "high" ? "heatmap-cell--focus" : "heatmap-cell--focus-soft"
          );
        } else if (cellData.state === "drift") {
          btn.classList.add("heatmap-cell--drift");
        } else {
          btn.classList.add("heatmap-cell--overload");
        }

        if (index === state.selectedHeatmapIndex) {
          btn.classList.add("is-selected");
        }

        btn.setAttribute(
          "aria-label",
          `${day} ${slot.fullTime}: ${cellData.state.toUpperCase()}, score ${cellData.score}`
        );

        const selectCell = () => {
          state.selectedHeatmapIndex = index;
          heatmapGrid.querySelectorAll(".heatmap-cell").forEach((el) => el.classList.remove("is-selected"));
          btn.classList.add("is-selected");
          updateHeatmapTooltip(day, slot.fullTime, cellData);
        };

        btn.addEventListener("click", selectCell);
        btn.addEventListener("mouseenter", selectCell);
        btn.addEventListener("focus", selectCell);

        heatmapGrid.appendChild(btn);
      });
    });

    // Initialize default tooltip
    const initialIdx = state.selectedHeatmapIndex;
    const initRow = Math.floor(initialIdx / 7);
    const initCol = initialIdx % 7;
    updateHeatmapTooltip(
      heatmapDays[initCol],
      heatmapSlots[initRow].fullTime,
      heatmapCells[initialIdx]
    );
  }

  function updateHeatmapTooltip(day, fullTime, cell) {
    tooltipTime.textContent = `${day} · ${fullTime}`;
    tooltipBadge.textContent = `${cell.state.toUpperCase()} · ${cell.score}`;
    tooltipBadge.className = `state-pill state-pill--${cell.state}`;
    tooltipDetail.textContent = cell.note;
  }

  btnBackDashboardInsights.addEventListener("click", () => {
    navigateTo("dashboard");
  });

  navToDashFromInsights.addEventListener("click", () => {
    navigateTo("dashboard");
  });

  // Modal workflow
  function openConfirmModal() {
    if (state.recommendationsApplied) return;
    confirmModal.hidden = false;
    btnModalConfirm.focus();
  }

  function closeConfirmModal() {
    confirmModal.hidden = true;
  }

  btnApplyAll.addEventListener("click", openConfirmModal);
  btnModalCancel.addEventListener("click", closeConfirmModal);

  confirmModal.addEventListener("click", (e) => {
    if (e.target === confirmModal) closeConfirmModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !confirmModal.hidden) {
      closeConfirmModal();
    }
  });

  btnModalConfirm.addEventListener("click", () => {
    closeConfirmModal();
    withLoading("Applying rhythm plan to sample week…", 520, () => {
      state.recommendationsApplied = true;
      recAppliedBadge.hidden = false;
      btnApplyAll.textContent = "All Recommendations Applied ✓";
      btnApplyAll.disabled = true;
    });
  });

  /* ============================================================
     INIT
  ============================================================ */
  renderSparkline();
  renderHeatmap();
  updatePermissionsUI();
})();

/**
 * OwlEngine
 * - Generates illustrated botanical tree branches (bark, lichen spots, mimosa leaves,
 *   golden blossoms, terracotta pods) across all landing page sections.
 * - Flies the articulated owl organically along curved trajectories from branch to branch
 *   as the user scrolls (randomly selecting top-to-bottom perches in view).
 * - When scrolling stops, runs an autonomous lifelike idle state machine:
 *   1. Head turn / curious tilt (隨機轉頭)
 *   2. Natural single/double blink (眨眼)
 *   3. Feather preening with floating downy feathers (理毛)
 *   4. Temporary fly-off to catch a scurrying field mouse & return proudly (暫時飛走抓老鼠)
 */

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const rand = (min, max) => min + Math.random() * (max - min);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function cubicBezier(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return (
    u * u * u * p0 +
    3 * u * u * t * p1 +
    3 * u * t * t * p2 +
    t * t * t * p3
  );
}

/**
 * Generates an SVG string for an illustrated botanical tree branch
 * matching the Reference 1 (mimosa fronds & golden blossoms) & Reference 2 (lichen bark & terracotta pods) art style.
 */
function createBranchSVG(side, variant) {
  const isRight = side === "right";
  const hasBlossom = variant % 2 === 0;
  const hasPod = variant % 2 === 1;

  // Flip horizontally inside SVG for right-side branches so bark & perch geometry stay exact
  const flipTransform = isRight ? "translate(440, 0) scale(-1, 1)" : "";

  return `
    <svg viewBox="0 0 440 220" aria-hidden="true">
      <g transform="${flipTransform}">
        <!-- Mimosa / Fern Pinnate Foliage behind branch (Reference 1 style) -->
        <g fill="#216847" opacity="0.92">
          <g transform="translate(88, 92) rotate(-32)">
            <line x1="0" y1="0" x2="78" y2="0" stroke="#184C35" stroke-width="2.2" />
            ${Array.from({ length: 8 }, (_, i) => {
              const x = 10 + i * 9;
              return `<ellipse cx="${x}" cy="-7" rx="3.2" ry="7.5" fill="#2A7A50" />
                      <ellipse cx="${x}" cy="7" rx="3.2" ry="7.5" fill="#1F6342" />`;
            }).join("")}
          </g>
          <g transform="translate(154, 126) rotate(24)">
            <line x1="0" y1="0" x2="72" y2="0" stroke="#184C35" stroke-width="2" />
            ${Array.from({ length: 7 }, (_, i) => {
              const x = 10 + i * 9;
              return `<ellipse cx="${x}" cy="-6.5" rx="3" ry="7" fill="#328758" />
                      <ellipse cx="${x}" cy="6.5" rx="3" ry="7" fill="#216644" />`;
            }).join("")}
          </g>
          <g transform="translate(272, 102) rotate(-18)">
            <line x1="0" y1="0" x2="84" y2="0" stroke="#184C35" stroke-width="2" />
            ${Array.from({ length: 8 }, (_, i) => {
              const x = 10 + i * 9.5;
              return `<ellipse cx="${x}" cy="-6.5" rx="3" ry="6.8" fill="#2D7E52" />
                      <ellipse cx="${x}" cy="6.5" rx="3" ry="6.8" fill="#1E5F3E" />`;
            }).join("")}
          </g>
          <g transform="translate(216, 134) rotate(36)">
            <line x1="0" y1="0" x2="58" y2="0" stroke="#184C35" stroke-width="1.8" />
            ${Array.from({ length: 6 }, (_, i) => {
              const x = 8 + i * 8.5;
              return `<ellipse cx="${x}" cy="-5.5" rx="2.6" ry="5.8" fill="#3C915C" />
                      <ellipse cx="${x}" cy="5.5" rx="2.6" ry="5.8" fill="#246A46" />`;
            }).join("")}
          </g>
        </g>

        <!-- Secondary upper twig -->
        <path d="M120,104 C155,78 192,62 238,52" fill="none" stroke="url(#branch-grad-warm)" stroke-width="9" stroke-linecap="round" />

        <!-- Main Sturdy Perch Bough (Perch ledge runs smoothly around x: 180..275, y: ~106) -->
        <path d="M-24,132 C58,122 128,104 205,105 C265,106 318,112 378,94 C394,89 406,82 414,76"
              fill="none" stroke="url(#branch-grad-dark)" stroke-width="28" stroke-linecap="round" />
        <!-- Bark highlight & grain ridges -->
        <path d="M-16,124 C62,115 130,98 205,99 C264,100 315,106 374,89"
              fill="none" stroke="#85583A" stroke-width="4.5" stroke-linecap="round" opacity="0.45" />
        <path d="M18,136 C92,126 154,114 232,114 C282,114 328,116 372,101"
              fill="none" stroke="#24120A" stroke-width="3" stroke-linecap="round" opacity="0.45" />

        <!-- Pale Sage Lichen Spots on Bark (Signature Detail from Reference 2!) -->
        <g fill="#A8B594" opacity="0.52">
          <ellipse cx="52" cy="122" rx="11" ry="6.5" transform="rotate(-8 52 122)" />
          <ellipse cx="74" cy="128" rx="6.5" ry="4.5" />
          <ellipse cx="136" cy="112" rx="9" ry="5" transform="rotate(-5 136 112)" />
          <ellipse cx="298" cy="109" rx="7.5" ry="4.2" transform="rotate(-12 298 109)" />
        </g>

        ${hasBlossom ? `
        <!-- Golden Clustered Mimosa Blossom (Signature Detail from Reference 1!) -->
        <g transform="translate(366, 76) rotate(18)">
          <path d="M0,-24 L6,-4 L-6,-4 Z" fill="#E87A24" />
          <circle cx="0" cy="0" r="14" fill="url(#mimosa-flower-grad)" />
          <circle cx="-10" cy="6" r="9.5" fill="#F8C846" />
          <circle cx="10" cy="5" r="9.5" fill="#F5B42E" />
          <circle cx="-4" cy="14" r="8.5" fill="#FFD966" />
          <circle cx="6" cy="14" r="8" fill="#EAA024" />
          <g fill="#FFF5BA" opacity="0.85">
            <circle cx="-4" cy="-3" r="2.2" />
            <circle cx="5" cy="1" r="2" />
            <circle cx="-9" cy="8" r="1.9" />
            <circle cx="2" cy="11" r="2.1" />
            <circle cx="10" cy="7" r="1.8" />
          </g>
        </g>` : ""}

        ${hasPod ? `
        <!-- Hanging Terracotta Forest Seed Pod (Signature Detail from Reference 2!) -->
        <g class="pod-sway" transform="translate(116, 124)">
          <line x1="0" y1="0" x2="0" y2="18" stroke="#4D2D1B" stroke-width="2.4" />
          <path d="M0,16 C14,32 14,62 0,78 C-14,62 -14,32 0,16 Z" fill="url(#pod-grad)" />
          <path d="M0,20 C6,35 6,59 0,74 M0,20 C-6,35 -6,59 0,74" fill="none" stroke="#5A1F10" stroke-width="1.2" opacity="0.55" />
        </g>` : ""}
      </g>
    </svg>
  `;
}

export class OwlEngine {
  constructor({ owlEl, branchesLayer, mouseEl, forestCanvas, hudTextEl, hudDotEl }) {
    this.owlEl = owlEl;
    this.headEl = owlEl.querySelector("#owl-head");
    this.faceEl = owlEl.querySelector("#owl-face");
    this.branchesLayer = branchesLayer;
    this.mouseEl = mouseEl;
    this.forestCanvas = forestCanvas;
    this.hudTextEl = hudTextEl;
    this.hudDotEl = hudDotEl;

    this.perches = [];
    this.currentPerch = null;
    this.pos = { x: 200, y: 200 };
    this.facing = 1; // 1 = right, -1 = left
    this.scale = 1;

    this.state = "perched"; // 'perched' | 'flying' | 'hunting'
    this.flightRaf = null;
    this.scrollTimer = null;
    this.idleTimer = null;
    this.idleSubTimers = [];
    this.huntTimers = [];
    this.lastScrollY = window.scrollY;
    this.lastFlightAt = 0;
    this.minFlightCooldownMs = 5200; // Keep reading peaceful; avoid frequent flights
    this.lastIdleAction = null;
    this.idleCountSinceHunt = 0;

    this.init();
  }

  init() {
    this.buildBranches();
    this.placeOnInitialPerch();
    this.bindEvents();
    this.scheduleNextIdle(2600);
  }

  setHud(text, mode = "idle") {
    if (this.hudTextEl) this.hudTextEl.textContent = text;
    if (this.hudDotEl) {
      this.hudDotEl.classList.remove("flying", "hunting");
      if (mode === "flying") this.hudDotEl.classList.add("flying");
      if (mode === "hunting") this.hudDotEl.classList.add("hunting");
    }
  }

  /**
   * Builds 10–11 illustrated tree branches positioned organically from top to bottom
   * on left and right sides across all sections.
   */
  buildBranches() {
    this.branchesLayer.innerHTML = "";
    this.perches = [];

    const docHeight = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight,
      3400
    );
    const vw = window.innerWidth;
    const isCompact = vw < 960;
    const branchW = isCompact ? 280 : 440;
    const branchH = isCompact ? 150 : 220;
    this.scale = vw < 600 ? 0.68 : isCompact ? 0.8 : 1;

    // Layout branches cleanly across the forest margins from top hero canopy down to footer
    // First two hero perches use explicit upper-canopy pixel positions so the owl always greets high above the HUD!
    const layoutSpecs = [
      { topPx: 175,   side: "right", variant: 0 },
      { topPx: 345,   side: "left",  variant: 1 },
      { ratio: 0.215, side: "right", variant: 2 },
      { ratio: 0.315, side: "left",  variant: 3 },
      { ratio: 0.415, side: "right", variant: 4 },
      { ratio: 0.515, side: "left",  variant: 5 },
      { ratio: 0.615, side: "right", variant: 6 },
      { ratio: 0.715, side: "left",  variant: 7 },
      { ratio: 0.815, side: "right", variant: 8 },
      { ratio: 0.905, side: "left",  variant: 9 },
    ];

    // Keep perches comfortably in the open forest side margins outside the 960px central content column
    const contentHalf = Math.min(480, vw * 0.47);
    const sideMargin = Math.max(0, (vw - contentHalf * 2) / 2);
    const targetPerchFromEdge = sideMargin >= 130
      ? clamp(sideMargin * 0.48, 72, 134)
      : clamp(vw * 0.045, 34, 54);

    // In the 440x220 SVG, sturdy flat bark perch sits at local x ~ 52% and local y ~ 44.5%
    const perchLocalX = branchW * 0.52;
    const perchLocalY = branchH * 0.445;

    layoutSpecs.forEach((spec, idx) => {
      const top = spec.topPx !== undefined ? spec.topPx : Math.round(docHeight * spec.ratio);
      const unit = document.createElement("div");
      unit.className = `branch-unit side-${spec.side}`;
      unit.style.top = `${top}px`;

      // Position branch so its perch ledge lands right at targetPerchFromEdge from viewport border
      const jitter = (idx % 2 === 0 ? 1 : -1) * 8;
      const offsetX = Math.round(targetPerchFromEdge + jitter - perchLocalX);
      if (spec.side === "left") {
        unit.style.left = `${offsetX}px`;
      } else {
        unit.style.right = `${offsetX}px`;
      }

      unit.innerHTML = createBranchSVG(spec.side, spec.variant);
      this.branchesLayer.appendChild(unit);

      const perchDocX =
        spec.side === "left"
          ? clamp(offsetX + perchLocalX, 58, vw - 58)
          : clamp(vw - offsetX - perchLocalX, 58, vw - 58);
      const perchDocY = top + perchLocalY;

      this.perches.push({
        id: idx,
        side: spec.side,
        el: unit,
        x: perchDocX,
        y: perchDocY,
        // Keep slight organic landing variation safely within the open forest margin
        minX: clamp(perchDocX - 14, 52, vw - 52),
        maxX: clamp(perchDocX + 14, 52, vw - 52),
      });
    });
  }

  placeOnInitialPerch() {
    // Pick randomly between the top two hero branches so even initial load feels organic!
    const topCandidates = this.perches.slice(0, 2);
    const chosen = pick(topCandidates) || this.perches[0];
    this.currentPerch = chosen;
    this.pos = { x: chosen.x, y: chosen.y };
    this.facing = chosen.side === "right" ? -1 : 1;
    this.owlEl.classList.add("is-perched");
    this.applyOwlTransform(0);
  }

  applyOwlTransform(bankDeg = 0) {
    this.owlEl.style.transform = `translate3d(${this.pos.x.toFixed(1)}px, ${this.pos.y.toFixed(1)}px, 0) scale(${this.scale}) scaleX(${this.facing}) rotate(${bankDeg.toFixed(1)}deg)`;
  }

  triggerBranchBounce(perch, type = "land") {
    if (!perch || !perch.el) return;
    const cls = type === "land" ? "bounce-land" : "bounce-takeoff";
    perch.el.classList.remove("bounce-land", "bounce-takeoff");
    void perch.el.offsetWidth; // Force reflow for replay
    perch.el.classList.add(cls);

    // Spawn rustling leaves on the viewport canvas at the branch's screen coordinates
    if (this.forestCanvas) {
      const vx = perch.x;
      const vy = perch.y - window.scrollY;
      if (vy > -60 && vy < window.innerHeight + 60) {
        this.forestCanvas.spawnLeafBurst(vx, vy, type === "land" ? 6 : 4);
      }
    }
  }

  bindEvents() {
    // Scroll follower: triggers random branch flight as user scrolls down/up
    window.addEventListener(
      "scroll",
      () => {
        this.onScroll();
      },
      { passive: true }
    );

    // Recalculate branch perch coordinates cleanly on resize
    let resizeTimeout = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        const prevId = this.currentPerch ? this.currentPerch.id : 0;
        this.buildBranches();
        const updated = this.perches[prevId] || this.perches[0];
        if (updated && this.state === "perched") {
          this.currentPerch = updated;
          this.pos = { x: updated.x, y: updated.y };
          this.facing = updated.side === "right" ? -1 : 1;
          this.applyOwlTransform(0);
        }
      }, 220);
    });

    // Re-sync branch positions once web fonts & images settle
    window.addEventListener("load", () => {
      const prevId = this.currentPerch ? this.currentPerch.id : 0;
      this.buildBranches();
      const updated = this.perches[prevId] || this.perches[0];
      if (updated && this.state === "perched") {
        this.currentPerch = updated;
        this.pos = { x: updated.x, y: updated.y };
        this.facing = updated.side === "right" ? -1 : 1;
        this.applyOwlTransform(0);
      }
    });

    // Cute interactive reaction when clicking directly on the owl!
    this.owlEl.addEventListener("click", () => {
      if (this.state !== "perched") return;
      this.clearIdleEffects();
      this.owlEl.classList.add("is-alert");
      this.setHeadPose(rand(-22, 22), rand(-5, 5));
      this.setHud("貓頭鷹被你輕輕喚醒，歪頭看著你！");
      this.forestCanvas?.spawnFeathers(this.pos.x, this.pos.y - window.scrollY - 30, 1);
      const t = setTimeout(() => {
        this.owlEl.classList.remove("is-alert");
        this.setHeadPose(0, 0);
        this.setHud("貓頭鷹正靜靜停棲在樹枝上");
        this.scheduleNextIdle(2800);
      }, 1500);
      this.idleSubTimers.push(t);
    });
  }

  onScroll() {
    const sy = window.scrollY;
    const scrollDelta = sy - this.lastScrollY;
    this.lastScrollY = sy;

    // Pause idle scheduler while user is actively scrolling
    this.cancelIdleSchedule();

    // Wait calmly until scrolling settles (~680ms) before deciding to fly,
    // and only fly if the owl has actually scrolled off-screen — never distracting mid-read!
    clearTimeout(this.scrollTimer);
    this.scrollTimer = setTimeout(() => {
      if (this.state !== "perched" || !this.currentPerch) return;

      const curSy = window.scrollY;
      const vh = window.innerHeight;
      const owlScreenY = this.pos.y - curSy;
      const isOffScreen = owlScreenY < -35 || owlScreenY > vh + 35;
      const isWayFarOffScreen = owlScreenY < -vh * 0.45 || owlScreenY > vh * 1.45;
      const cooldownReady = performance.now() - this.lastFlightAt >= this.minFlightCooldownMs;

      if (isWayFarOffScreen || (isOffScreen && cooldownReady)) {
        this.pickAndFlyToVisibleBranch(scrollDelta >= 0 ? "down" : "up");
      } else {
        // Still comfortably visible or resting -> resume gentle idle watching
        this.scheduleNextIdle(2800);
      }
    }, 680);
  }

  /**
   * Finds tree branches currently inside the visible viewport (or nearest to viewport center)
   * and randomly picks a fresh branch to fly to.
   */
  pickAndFlyToVisibleBranch(direction = "down") {
    if (this.state === "hunting") return;
    const sy = window.scrollY;
    const vh = window.innerHeight;
    const viewTop = sy + 96;
    const viewBottom = sy + vh - 86;
    const viewMid = sy + vh * 0.48;

    // Candidate perches clearly inside the current viewport
    let candidates = this.perches.filter(
      (p) => p.y >= viewTop && p.y <= viewBottom && p !== this.currentPerch
    );

    // If scrolling down/up fast and only 0 candidates strictly inside, expand slightly
    if (candidates.length === 0) {
      candidates = this.perches
        .filter((p) => p !== this.currentPerch)
        .sort((a, b) => Math.abs(a.y - viewMid) - Math.abs(b.y - viewMid))
        .slice(0, 2);
    }

    // Slight preference for alternating left/right sides for graceful zigzag forest flight, still randomized!
    if (candidates.length > 1 && this.currentPerch) {
      const oppositeSide = candidates.filter((p) => p.side !== this.currentPerch.side);
      if (oppositeSide.length > 0 && Math.random() < 0.72) {
        candidates = oppositeSide;
      }
    }

    // If scrolling down, slightly bias toward lower visible branches for natural top-to-bottom progression
    if (candidates.length > 1 && direction === "down") {
      candidates.sort((a, b) => b.y - a.y);
      const chosen = Math.random() < 0.7 ? candidates[0] : pick(candidates);
      this.flyToPerch(chosen);
      return;
    }

    const chosen = pick(candidates);
    if (chosen) {
      this.flyToPerch(chosen);
    }
  }

  /**
   * Animates the owl flying along a curved Bézier path with spreading striped wings
   * from its current location to the target branch perch.
   */
  flyToPerch(targetPerch, options = {}) {
    if (!targetPerch) return;
    if (this.flightRaf) cancelAnimationFrame(this.flightRaf);
    this.cancelIdleSchedule();
    this.clearIdleEffects();

    const { onArrive = null, durationOverride = null, keepMouse = false, silentHud = false } = options;

    if (!keepMouse) {
      this.owlEl.classList.remove("has-mouse");
    }

    const startPerch = this.currentPerch;
    if (startPerch && this.state === "perched") {
      this.triggerBranchBounce(startPerch, "takeoff");
    }

    this.state = options.asHunting ? "hunting" : "flying";
    this.owlEl.classList.remove("is-perched");
    this.owlEl.classList.add("is-flying");
    this.owlEl.style.opacity = "1";

    if (!silentHud) {
      this.setHud("貓頭鷹展翅飛往林間樹枝…", "flying");
    }

    const startX = this.pos.x;
    const startY = this.pos.y;
    const endX = rand(targetPerch.minX, targetPerch.maxX);
    const endY = targetPerch.y;
    const dx = endX - startX;
    const dy = endY - startY;
    const dist = Math.hypot(dx, dy);

    // Face the horizontal direction of travel
    if (Math.abs(dx) > 12) {
      this.facing = dx >= 0 ? 1 : -1;
    }

    // Sweeping organic Bézier control points (swoops slightly toward the center clearing then flares onto the bough!)
    const centerBias = window.innerWidth * 0.5;
    const cp1x = startX + (centerBias - startX) * 0.35 + rand(-50, 50);
    const cp1y = startY + dy * 0.25 - clamp(dist * 0.16, 40, 130);
    const cp2x = endX + (centerBias - endX) * 0.28 + rand(-40, 40);
    const cp2y = endY - clamp(dist * 0.18, 45, 110);

    const duration = durationOverride || clamp(820 + dist * 0.65, 900, 1550);
    const startTime = performance.now();
    this.lastFlightAt = startTime;

    const step = (now) => {
      const rawT = clamp((now - startTime) / duration, 0, 1);
      const t = easeInOutCubic(rawT);

      const prevX = this.pos.x;
      const prevY = this.pos.y;
      this.pos.x = cubicBezier(startX, cp1x, cp2x, endX, t);
      this.pos.y = cubicBezier(startY, cp1y, cp2y, endY, t);

      // Compute subtle banking angle aligned to velocity vector
      const vx = this.pos.x - prevX;
      const vy = this.pos.y - prevY;
      const bank = clamp((vy * 0.45) * this.facing + (vx * 0.14), -18, 18) * (1 - rawT * 0.65);

      this.applyOwlTransform(bank);

      if (rawT < 1) {
        this.flightRaf = requestAnimationFrame(step);
      } else {
        this.flightRaf = null;
        this.currentPerch = targetPerch;
        this.pos.x = endX;
        this.pos.y = endY;
        // Turn gently inward toward the page content once perched
        this.facing = targetPerch.side === "right" ? -1 : 1;
        this.owlEl.classList.remove("is-flying");
        this.owlEl.classList.add("is-perched");
        this.applyOwlTransform(0);
        this.triggerBranchBounce(targetPerch, "land");

        if (onArrive) {
          onArrive();
        } else {
          this.state = "perched";
          this.setHud("貓頭鷹正靜靜停棲在樹枝上");
          this.scheduleNextIdle(2000);
        }
      }
    };

    this.flightRaf = requestAnimationFrame(step);
  }

  /* ========================================================================
     AUTONOMOUS IDLE BEHAVIOR STATE MACHINE (When scrolling stops)
     ======================================================================== */
  cancelIdleSchedule() {
    clearTimeout(this.idleTimer);
    this.idleTimer = null;
    for (const t of this.idleSubTimers) clearTimeout(t);
    this.idleSubTimers = [];
  }

  clearIdleEffects() {
    this.owlEl.classList.remove("is-blinking", "is-preening", "is-alert");
    this.setHeadPose(0, 0);
  }

  setHeadPose(rotateDeg, faceShiftX = 0, faceShiftY = 0) {
    if (this.headEl) {
      this.headEl.style.transform = `rotate(${rotateDeg.toFixed(1)}deg)`;
    }
    if (this.faceEl) {
      this.faceEl.style.transform = `translate(${faceShiftX.toFixed(1)}px, ${faceShiftY.toFixed(1)}px)`;
    }
  }

  scheduleNextIdle(delayMs = null) {
    this.cancelIdleSchedule();
    if (this.state !== "perched") return;
    // Calm, unhurried intervals so the reader isn't distracted
    const wait = delayMs ?? rand(4600, 8200);
    this.idleTimer = setTimeout(() => {
      if (this.state !== "perched") return;
      this.performRandomIdleBehavior();
    }, wait);
  }

  performRandomIdleBehavior() {
    // Mostly peaceful perched micro-behaviors; automatic mouse hunt happens only occasionally
    const pool = ["headTurn", "headTurn", "blink", "blink", "blink", "preen", "preen"];
    if (this.idleCountSinceHunt >= 5) {
      pool.push("huntMouse");
    }

    const filtered = pool.filter((a) => a !== this.lastIdleAction);
    const action = pick(filtered);
    this.lastIdleAction = action;

    if (action === "huntMouse") {
      this.idleCountSinceHunt = 0;
      this.triggerMouseHunt();
      return;
    }

    this.idleCountSinceHunt++;
    if (action === "headTurn") this.doHeadTurn();
    else if (action === "blink") this.doBlink();
    else if (action === "preen") this.doPreen();
  }

  // Behavior 1: Curious Head Turn & Tilt (隨機轉頭)
  doHeadTurn() {
    const dir = Math.random() < 0.5 ? -1 : 1;
    const tilt = dir * rand(16, 28);
    const shiftX = dir * rand(5, 8);
    this.setHeadPose(tilt, shiftX, -1);
    this.setHud("貓頭鷹正好奇地轉頭張望森林");

    const t1 = setTimeout(() => {
      // Occasionally glance to the opposite side like a real inquisitive owl!
      if (Math.random() < 0.52) {
        this.setHeadPose(-tilt * 0.85, -shiftX * 0.85, 1);
        const t2 = setTimeout(() => {
          this.setHeadPose(0, 0, 0);
          this.setHud("貓頭鷹正靜靜停棲在樹枝上");
          this.scheduleNextIdle();
        }, 1250);
        this.idleSubTimers.push(t2);
      } else {
        this.setHeadPose(0, 0, 0);
        this.setHud("貓頭鷹正靜靜停棲在樹枝上");
        this.scheduleNextIdle();
      }
    }, 1400);
    this.idleSubTimers.push(t1);
  }

  // Behavior 2: Natural Single or Double Blink (眨眼)
  doBlink() {
    const doubleBlink = Math.random() < 0.55;
    this.setHud("貓頭鷹正輕輕眨眼小憩");
    this.owlEl.classList.add("is-blinking");

    const t1 = setTimeout(() => {
      this.owlEl.classList.remove("is-blinking");
      if (doubleBlink) {
        const t2 = setTimeout(() => {
          this.owlEl.classList.add("is-blinking");
          const t3 = setTimeout(() => {
            this.owlEl.classList.remove("is-blinking");
            this.setHud("貓頭鷹正靜靜停棲在樹枝上");
            this.scheduleNextIdle();
          }, 170);
          this.idleSubTimers.push(t3);
        }, 240);
        this.idleSubTimers.push(t2);
      } else {
        this.setHud("貓頭鷹正靜靜停棲在樹枝上");
        this.scheduleNextIdle();
      }
    }, 180);
    this.idleSubTimers.push(t1);
  }

  // Behavior 3: Feather Preening + Floating Downy Feathers (理毛)
  doPreen() {
    this.setHeadPose(0, 0, 0);
    this.owlEl.classList.add("is-preening");
    this.setHud("貓頭鷹正低頭梳理胸前羽毛");

    // Release tiny downy feathers from the owl's chest partway through preening!
    const tFeather1 = setTimeout(() => {
      const vx = this.pos.x;
      const vy = this.pos.y - window.scrollY - 26;
      this.forestCanvas?.spawnFeathers(vx, vy, 2);
    }, 700);

    const tFeather2 = setTimeout(() => {
      const vx = this.pos.x;
      const vy = this.pos.y - window.scrollY - 22;
      this.forestCanvas?.spawnFeathers(vx, vy, 1);
    }, 1750);

    const tEnd = setTimeout(() => {
      this.owlEl.classList.remove("is-preening");
      this.setHud("貓頭鷹理完毛，神清氣爽地停棲著");
      const tReset = setTimeout(() => {
        if (this.state === "perched") this.setHud("貓頭鷹正靜靜停棲在樹枝上");
      }, 1600);
      this.idleSubTimers.push(tReset);
      this.scheduleNextIdle();
    }, 2950);

    this.idleSubTimers.push(tFeather1, tFeather2, tEnd);
  }

  // Behavior 4: Temporarily Fly Off to Catch a Field Mouse & Return! (暫時飛走抓老鼠)
  triggerMouseHunt() {
    if (this.state !== "perched" || !this.currentPerch) return;
    this.cancelIdleSchedule();
    this.clearIdleEffects();
    for (const t of this.huntTimers) clearTimeout(t);
    this.huntTimers = [];
    this.state = "hunting";

    const homePerch = this.currentPerch;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const sy = window.scrollY;

    // 1. Field mouse scurries along the bottom of the viewport!
    const mouseFromLeft = Math.random() < 0.5;
    const mouseStartX = mouseFromLeft ? -90 : vw + 90;
    const mouseMidX = vw * (mouseFromLeft ? 0.42 : 0.58);
    const mouseEndX = mouseFromLeft ? vw + 110 : -110;
    const mouseFlip = mouseFromLeft ? 1 : -1;

    this.owlEl.classList.add("is-alert");
    this.setHeadPose(mouseFromLeft ? -16 : 16, mouseFromLeft ? -6 : 6, 6);
    this.setHud("發現林間小田鼠！貓頭鷹凝神鎖定…", "hunting");

    // Animate scurrying field mouse across the forest floor
    let mouseRaf = null;
    if (this.mouseEl) {
      this.mouseEl.classList.add("is-running");
      const runStart = performance.now();
      const runDur = 2150;
      const animateMouse = (now) => {
        const p = clamp((now - runStart) / runDur, 0, 1);
        const mx = mouseStartX + (mouseEndX - mouseStartX) * p;
        const hop = Math.abs(Math.sin(p * Math.PI * 16)) * 4;
        this.mouseEl.style.transform = `translate3d(${mx.toFixed(1)}px, ${(-hop).toFixed(1)}px, 0) scaleX(${mouseFlip})`;
        if (p < 1) {
          mouseRaf = requestAnimationFrame(animateMouse);
        } else {
          this.mouseEl.classList.remove("is-running");
        }
      };
      mouseRaf = requestAnimationFrame(animateMouse);
    }

    // 2. After locking eyes on the mouse (1.05s), owl swoops off-screen downward!
    const tSwoop = setTimeout(() => {
      this.owlEl.classList.remove("is-alert");
      this.setHeadPose(0, 0, 0);
      this.triggerBranchBounce(homePerch, "takeoff");
      this.owlEl.classList.remove("is-perched");
      this.owlEl.classList.add("is-flying");
      this.setHud("貓頭鷹展翅俯衝，飛離樹枝抓老鼠！", "hunting");

      const startX = this.pos.x;
      const startY = this.pos.y;
      const diveTargetX = clamp(mouseMidX + (mouseFromLeft ? 120 : -120), 80, vw - 80);
      const diveTargetY = window.scrollY + vh + 170; // Dive completely off bottom of viewport!
      this.facing = diveTargetX >= startX ? 1 : -1;

      const diveStart = performance.now();
      const diveDur = 920;

      const diveStep = (now) => {
        const t = clamp((now - diveStart) / diveDur, 0, 1);
        const ease = t * t * (2.2 - 1.2 * t);
        this.pos.x = startX + (diveTargetX - startX) * ease;
        this.pos.y = startY + (diveTargetY - startY) * ease;
        const bank = (this.facing > 0 ? 22 : -22) * Math.sin(t * Math.PI);
        this.applyOwlTransform(bank);

        if (t < 1) {
          this.flightRaf = requestAnimationFrame(diveStep);
        } else {
          this.flightRaf = null;
          if (mouseRaf) cancelAnimationFrame(mouseRaf);
          this.mouseEl?.classList.remove("is-running");
          this.owlEl.style.opacity = "0";
          this.setHud("暫時飛離畫面，在林間草叢捕鼠中…", "hunting");

          // 3. Brief off-screen absence (1.9s), then triumphant return carrying the caught mouse!
          const tReturn = setTimeout(() => {
            // Choose a branch visible in the user's CURRENT viewport (even if they scrolled slightly!)
            const curSy = window.scrollY;
            const curMid = curSy + window.innerHeight * 0.45;
            const returnCandidates = this.perches
              .filter((p) => p.y >= curSy + 90 && p.y <= curSy + window.innerHeight - 90);
            const returnPerch =
              returnCandidates.length > 0
                ? pick(returnCandidates)
                : this.perches.slice().sort((a, b) => Math.abs(a.y - curMid) - Math.abs(b.y - curMid))[0];

            // Position owl off-screen below-opposite ready to swoop back up with the mouse!
            this.pos.x = returnPerch.side === "left" ? vw * 0.72 : vw * 0.28;
            this.pos.y = curSy + window.innerHeight + 130;
            this.owlEl.classList.add("has-mouse");
            this.owlEl.style.opacity = "1";
            this.setHud("滿載而歸！貓頭鷹抓到小田鼠飛回樹枝", "hunting");

            this.flyToPerch(returnPerch, {
              asHunting: true,
              keepMouse: true,
              silentHud: true,
              durationOverride: 1120,
              onArrive: () => {
                this.state = "perched";
                this.setHud("抓到小田鼠了！貓頭鷹得意地停在枝頭", "hunting");
                // Proud little head tilt + happy blink
                this.setHeadPose(14, 4, 0);
                const tHold = setTimeout(() => {
                  this.setHeadPose(0, 0, 0);
                  this.owlEl.classList.remove("has-mouse");
                  this.setHud("貓頭鷹享用完點心，繼續靜靜守護森林");
                  const tCalm = setTimeout(() => {
                    if (this.state === "perched") {
                      this.setHud("貓頭鷹正靜靜停棲在樹枝上");
                    }
                  }, 1800);
                  this.huntTimers.push(tCalm);
                  this.scheduleNextIdle(3000);
                }, 3600);
                this.huntTimers.push(tHold);
              },
            });
          }, 1900);
          this.huntTimers.push(tReturn);
        }
      };

      this.flightRaf = requestAnimationFrame(diveStep);
    }, 1050);

    this.huntTimers.push(tSwoop);
  }
}

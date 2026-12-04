// Interactive Skill Constellation (#/universe) — Zero-dependency ES module
import {
  TOPICS,
  RESOURCES,
  ROADMAPS,
  getTopic,
  getLevelName,
  getResourceByName,
} from "./data.js";
import { topicEmojiHtml } from "./quiz.js";

// Spectral stellar palette — pure #ffffff white-hot star cores with realistic topic coronas & volumetric nebulae
export const TOPIC_COLORS = {
  math: { hex: "#7dd3fc", rgb: "125, 211, 252", nebulaRgb: "29, 78, 216", name: "O-Type Blue-White Giant" },
  physics: { hex: "#c084fc", rgb: "192, 132, 252", nebulaRgb: "76, 29, 149", name: "Pulsar Violet-Indigo" },
  chem: { hex: "#34d399", rgb: "52, 211, 153", nebulaRgb: "15, 118, 110", name: "Ionized Emerald Nebula" },
  tech: { hex: "#38bdf8", rgb: "56, 189, 248", nebulaRgb: "29, 78, 216", name: "Electric Cyan-Blue" },
  mind: { hex: "#fb7185", rgb: "251, 113, 133", nebulaRgb: "157, 23, 77", name: "Warm Rose-Coral Star" },
  money: { hex: "#fbbf24", rgb: "251, 191, 36", nebulaRgb: "180, 83, 9", name: "G-Type Solar Gold" },
  world: { hex: "#2dd4bf", rgb: "45, 212, 191", nebulaRgb: "15, 118, 110", name: "Turquoise Supergiant" },
  media: { hex: "#f472b6", rgb: "244, 114, 182", nebulaRgb: "157, 23, 77", name: "Magenta-Pink Nova" },
};

// Organic spatial nebula anchors (world units centered near 0,0)
const CLUSTER_ANCHORS = {
  tech: { x: -75, y: 15, r: 280 },
  math: { x: -670, y: -270, r: 155 },
  physics: { x: 95, y: -495, r: 150 },
  chem: { x: 645, y: -285, r: 150 },
  mind: { x: 745, y: 95, r: 150 },
  money: { x: 525, y: 445, r: 150 },
  world: { x: -65, y: 505, r: 125 },
  media: { x: -665, y: 265, r: 145 },
};

const LEVEL_ORDER = { jh: 0, hs: 1, ug: 2, ms: 3, phd: 4 };

function esc(s) {
  return String(s || "").replace(/[&<>"]/g, (m) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
  }[m]));
}

function shortLabel(name) {
  if (name.length <= 24) return name;
  return name.slice(0, 22).trim() + "…";
}

// Consistent 1.5px-stroke geometric instrument icons (craft-floor icon discipline)
const ICONS = {
  zoomIn: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M8 3.5v9M3.5 8h9"/></svg>',
  zoomOut: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M3.5 8h9"/></svg>',
  reset: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="5.25"/><circle cx="8" cy="8" r="1.25" fill="currentColor" stroke="none"/><path d="M8 1.25v2M8 12.75v2M1.25 8h2M12.75 8h2"/></svg>',
  legend: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="3.25" cy="4.25" r="1.25"/><path d="M6.5 4.25h6.5"/><circle cx="3.25" cy="8" r="1.25"/><path d="M6.5 8h6.5"/><circle cx="3.25" cy="11.75" r="1.25"/><path d="M6.5 11.75h6.5"/></svg>',
  close: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
  external: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5h6.5V10M12.25 3.75L4.5 11.5"/></svg>',
  check: '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.25 8.5l3 3 6.5-7"/></svg>',
};

// Deterministic seeded pseudo-random helper for organic cosmic variance
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Computes deterministic, non-overlapping spatial coordinates for all 50 courses
 * across 8 topic nebulae using radial ring placement + label-aware force relaxation.
 */
export function computeConstellationLayout() {
  const byTopic = new Map();
  TOPICS.forEach((t) => byTopic.set(t[0], []));
  RESOURCES.forEach((r) => {
    if (!byTopic.has(r.t)) byTopic.set(r.t, []);
    byTopic.get(r.t).push(r);
  });

  const nodes = [];
  const rand = seeded(7862026);

  TOPICS.forEach(([topicId, topicName, emoji]) => {
    const anchor = CLUSTER_ANCHORS[topicId] || { x: 0, y: 0, r: 140 };
    const list = (byTopic.get(topicId) || [])
      .slice()
      .sort((a, b) => (LEVEL_ORDER[a.l[0]] || 0) - (LEVEL_ORDER[b.l[0]] || 0));

    if (topicId === "tech" && list.length > 8) {
      // Multi-ring spiral galaxy for the 17-course Tech constellation
      const innerCount = 6;
      const inner = list.slice(0, innerCount);
      const outer = list.slice(innerCount);

      inner.forEach((course, i) => {
        const angle = (i / inner.length) * Math.PI * 2 - Math.PI / 2;
        const radius = 128 + (i % 2) * 16;
        nodes.push({
          id: course.id,
          course,
          topicId,
          clusterX: anchor.x,
          clusterY: anchor.y,
          bx: anchor.x + Math.cos(angle) * radius,
          by: anchor.y + Math.sin(angle) * radius,
          x: anchor.x + Math.cos(angle) * radius,
          y: anchor.y + Math.sin(angle) * radius,
          ox: 0,
          oy: 0,
          phase: rand() * Math.PI * 2,
          color: TOPIC_COLORS[topicId] || TOPIC_COLORS.tech,
        });
      });

      outer.forEach((course, i) => {
        const angle = (i / outer.length) * Math.PI * 2 - Math.PI / 2 + 0.24;
        const radius = 268 + (i % 2) * 28;
        nodes.push({
          id: course.id,
          course,
          topicId,
          clusterX: anchor.x,
          clusterY: anchor.y,
          bx: anchor.x + Math.cos(angle) * radius,
          by: anchor.y + Math.sin(angle) * radius,
          x: anchor.x + Math.cos(angle) * radius,
          y: anchor.y + Math.sin(angle) * radius,
          ox: 0,
          oy: 0,
          phase: rand() * Math.PI * 2,
          color: TOPIC_COLORS[topicId] || TOPIC_COLORS.tech,
        });
      });
    } else {
      const baseR = list.length <= 3 ? 98 : list.length <= 5 ? 124 : 142;
      list.forEach((course, i) => {
        const angle = (i / list.length) * Math.PI * 2 - Math.PI / 2 + (rand() - 0.5) * 0.14;
        const radius = baseR + (i % 2) * 20;
        nodes.push({
          id: course.id,
          course,
          topicId,
          clusterX: anchor.x,
          clusterY: anchor.y,
          bx: anchor.x + Math.cos(angle) * radius,
          by: anchor.y + Math.sin(angle) * radius,
          x: anchor.x + Math.cos(angle) * radius,
          y: anchor.y + Math.sin(angle) * radius,
          ox: 0,
          oy: 0,
          phase: rand() * Math.PI * 2,
          color: TOPIC_COLORS[topicId] || TOPIC_COLORS.tech,
        });
      });
    }
  });

  // Deterministic label-aware force relaxation so labels never collide at default zoom
  const LABEL_W = 166;
  const LABEL_H = 54;
  const MIN_DIST = 78;

  for (let iter = 0; iter < 90; iter++) {
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        let dx = b.bx - a.bx;
        let dy = b.by - a.by;
        if (dx === 0 && dy === 0) {
          dx = 0.5;
          dy = 0.5;
        }
        const dist = Math.hypot(dx, dy) || 1;

        // Circular minimum distance check
        if (dist < MIN_DIST) {
          const push = (MIN_DIST - dist) * 0.45;
          const nx = dx / dist;
          const ny = dy / dist;
          a.bx -= nx * push;
          a.by -= ny * push;
          b.bx += nx * push;
          b.by += ny * push;
          dx = b.bx - a.bx;
          dy = b.by - a.by;
        }

        // Elliptical label bounding-box check
        const ex = dx / LABEL_W;
        const ey = dy / LABEL_H;
        const e2 = ex * ex + ey * ey;
        if (e2 < 1) {
          const eDist = Math.sqrt(e2) || 0.01;
          const overlap = (1 - eDist) * 0.48;
          const px = (ex / eDist) * LABEL_W * overlap * 0.35;
          const py = (ey / eDist) * LABEL_H * overlap * 0.55;
          a.bx -= px;
          a.by -= py;
          b.bx += px;
          b.by += py;
        }
      }
    }

    // Gentle spring tether keeping nodes anchored in their home nebula
    const tether = iter < 65 ? 0.014 : 0.004;
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      n.bx += (n.clusterX - n.bx) * tether;
      n.by += (n.clusterY - n.by) * tether;
    }
  }

  // Compute exact settled cluster centers & radii for nebula rendering
  const clusters = TOPICS.map(([topicId, topicName, emoji]) => {
    const members = nodes.filter((n) => n.topicId === topicId);
    const cx = members.reduce((s, n) => s + n.bx, 0) / (members.length || 1);
    const cy = members.reduce((s, n) => s + n.by, 0) / (members.length || 1);
    const maxR = members.reduce((m, n) => Math.max(m, Math.hypot(n.bx - cx, n.by - cy)), 90);
    const minY = members.reduce((m, n) => Math.min(m, n.by), cy);
    return {
      topicId,
      topicName,
      emoji,
      color: TOPIC_COLORS[topicId] || TOPIC_COLORS.tech,
      cx,
      cy,
      radius: maxR + 95,
      labelY: minY - 42,
    };
  });

  nodes.forEach((n) => {
    n.x = n.bx;
    n.y = n.by;
  });

  // Compute overall world bounds
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  nodes.forEach((n) => {
    minX = Math.min(minX, n.bx - 110);
    maxX = Math.max(maxX, n.bx + 110);
    minY = Math.min(minY, n.by - 85);
    maxY = Math.max(maxY, n.by + 85);
  });

  return { nodes, clusters, bounds: { minX, maxX, minY, maxY } };
}

/**
 * Resolves all 9 ROADMAPS from js/data.js into directed sequential constellation edges.
 */
export function buildRoadmapEdges() {
  const edges = [];
  const edgeKeys = new Set();

  ROADMAPS.forEach((rm) => {
    const resolved = rm.steps
      .map((step, idx) => ({
        step,
        idx,
        course: getResourceByName(step.courseName),
      }))
      .filter((x) => x.course);

    for (let i = 0; i < resolved.length - 1; i++) {
      const from = resolved[i].course;
      const to = resolved[i + 1].course;
      if (from.id === to.id) continue;
      const pairKey = `${rm.id}:${from.id}->${to.id}`;
      if (edgeKeys.has(pairKey)) continue;
      edgeKeys.add(pairKey);
      edges.push({
        fromId: from.id,
        toId: to.id,
        roadmapId: rm.id,
        roadmapTitle: rm.title,
        stepIndex: i,
        totalSteps: resolved.length,
      });
    }
  });

  return edges;
}

/**
 * Reads per-course quiz mastery percentages from localStorage (`os_quiz_stats`),
 * supporting both `byCourse` and legacy `recent` entries seamlessly.
 */
export function readCourseQuizMap(rawOverride) {
  let stats = rawOverride;
  if (!stats && typeof localStorage !== "undefined") {
    try {
      stats = JSON.parse(localStorage.getItem("os_quiz_stats") || "null");
    } catch (_) {
      stats = null;
    }
  }
  const map = {};
  if (!stats || typeof stats !== "object") return map;

  if (stats.byCourse && typeof stats.byCourse === "object") {
    for (const [cid, entry] of Object.entries(stats.byCourse)) {
      if (!cid || cid === "all" || !entry) continue;
      const pct = typeof entry.bestPct === "number" ? entry.bestPct : entry.lastPct;
      if (typeof pct === "number") {
        map[cid] = {
          bestPct: pct,
          lastPct: typeof entry.lastPct === "number" ? entry.lastPct : pct,
          attempts: entry.attempts || 1,
        };
      }
    }
  }

  if (Array.isArray(stats.recent)) {
    for (const rec of stats.recent) {
      if (!rec || !rec.courseId || rec.courseId === "all") continue;
      const pct =
        typeof rec.pct === "number"
          ? rec.pct
          : rec.total
          ? Math.round((rec.score / rec.total) * 100)
          : 0;
      const prev = map[rec.courseId];
      if (!prev) {
        map[rec.courseId] = { bestPct: pct, lastPct: pct, attempts: 1 };
      } else {
        prev.bestPct = Math.max(prev.bestPct, pct);
      }
    }
  }

  return map;
}

// ---------- Module Lifecycle State ----------

let cleanupFns = [];
let rafId = null;
let resizeObserver = null;

export function renderUniverseView() {
  const roadmapOpts = ROADMAPS.map(
    (rm) => `<option value="${rm.id}">${esc(rm.title.replace(" (From Scratch)", ""))}</option>`
  ).join("");

  const courseJumpGroups = TOPICS.map(([tid, tName, emoji]) => {
    const items = RESOURCES.filter((r) => r.t === tid)
      .map((r) => `<option value="${r.id}">${esc(r.n)}</option>`)
      .join("");
    return `<optgroup label="${emoji} ${esc(tName)}">${items}</optgroup>`;
  }).join("");

  return `
    <div class="uni-wrap" id="uni-wrap">
      <canvas
        class="uni-canvas"
        id="uni-canvas"
        role="application"
        aria-label="Interactive Skill Constellation map of 50 OpenShelf courses"
      ></canvas>

      <div class="uni-sr-only" id="uni-live" aria-live="polite" aria-atomic="true"></div>

      <div class="uni-toolbar" role="toolbar" aria-label="Skill Constellation filters">
        <div class="uni-tb-row">
          <div class="uni-brand">
            <span class="uni-brand-dot" aria-hidden="true"></span>
            <strong>Skill Constellation</strong>
          </div>
          <span class="uni-stats mono" id="uni-stats">0/50 lit</span>
        </div>

        <div class="uni-tb-row uni-tb-selects">
          <select class="uni-select" id="uni-roadmap" aria-label="Filter by learning roadmap">
            <option value="all">All Constellations (${ROADMAPS.length} Roadmaps)</option>
            ${roadmapOpts}
          </select>
          <select class="uni-select" id="uni-jump" aria-label="Jump to a course star">
            <option value="">Jump to course…</option>
            ${courseJumpGroups}
          </select>
        </div>
      </div>

      <div class="uni-rail-wrap">
        <div class="uni-legend" id="uni-legend" hidden>
          <div><span class="uni-lg-dot unstarted"></span><span>Unstarted pinpoint star</span></div>
          <div><span class="uni-lg-dot done"></span><span>Completed star (os_done)</span></div>
          <div><span class="uni-lg-ring gold"></span><span>Quizzed · ≥80% gold orbit</span></div>
          <div><span class="uni-lg-ring ice"></span><span>Quizzed · &lt;80% ice-cyan orbit</span></div>
          <div><span class="uni-lg-trail"></span><span>Next recommended step</span></div>
        </div>

        <div class="uni-rail" role="toolbar" aria-label="Map view controls">
          <button type="button" class="uni-btn uni-btn-ic" id="uni-zoom-out" aria-label="Zoom out" title="Zoom out (−)">${ICONS.zoomOut}</button>
          <button type="button" class="uni-btn uni-zoom-readout mono" id="uni-reset" title="Reset view (0)">
            ${ICONS.reset}
            <span id="uni-zoom-pct">100%</span>
            <span class="uni-reset-lbl">Reset</span>
          </button>
          <button type="button" class="uni-btn uni-btn-ic" id="uni-zoom-in" aria-label="Zoom in" title="Zoom in (+)">${ICONS.zoomIn}</button>
          <span class="uni-rail-sep" aria-hidden="true"></span>
          <button type="button" class="uni-btn uni-btn-legend" id="uni-legend-btn" aria-expanded="false" aria-controls="uni-legend">${ICONS.legend}<span>Legend</span></button>
        </div>
      </div>

      <div class="uni-tooltip" id="uni-tooltip" role="tooltip" hidden></div>

      <aside class="uni-inspector" id="uni-inspector" aria-label="Course node inspector" aria-hidden="true"></aside>

      <div class="uni-hint mono" id="uni-hint">Drag · Scroll to zoom · / jump · 0 reset · [ ] step</div>
    </div>
  `;
}

export function unmountUniverseView() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }
  cleanupFns.forEach((fn) => {
    try {
      fn();
    } catch (_) {}
  });
  cleanupFns = [];
}

export function mountUniverseView(container, callbacks = {}) {
  unmountUniverseView();

  const wrap = document.getElementById("uni-wrap");
  const canvas = document.getElementById("uni-canvas");
  const tooltipEl = document.getElementById("uni-tooltip");
  const inspectorEl = document.getElementById("uni-inspector");
  const statsEl = document.getElementById("uni-stats");
  const zoomPctEl = document.getElementById("uni-zoom-pct");
  const liveEl = document.getElementById("uni-live");
  const roadmapSelect = document.getElementById("uni-roadmap");
  const jumpSelect = document.getElementById("uni-jump");
  const legendBtn = document.getElementById("uni-legend-btn");
  const legendEl = document.getElementById("uni-legend");
  if (!wrap || !canvas) return;

  function announce(msg) {
    if (!liveEl) return;
    liveEl.textContent = liveEl.textContent === msg ? `${msg}\u00A0` : msg;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const getDoneMap = callbacks.getDoneMap || (() => ({}));
  const toggleDone = callbacks.toggleDone || (() => false);
  const onAskAdvisor = callbacks.onAskAdvisor || (() => {});
  const initialCourseId = callbacks.initialCourseId || null;

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Build spatial constellation & roadmap graph
  const { nodes, clusters, bounds } = computeConstellationLayout();
  const edges = buildRoadmapEdges();
  const nodeById = new Map(nodes.map((n) => [n.id, n]));

  // Precompute direct roadmap neighbors for hover physics & inspector navigation
  const neighbors = new Map();
  const prereqs = new Map();
  const nextSteps = new Map();
  const nodeRoadmaps = new Map();
  nodes.forEach((n) => {
    neighbors.set(n.id, new Set());
    prereqs.set(n.id, new Set());
    nextSteps.set(n.id, new Set());
    nodeRoadmaps.set(n.id, new Set());
  });
  edges.forEach((e) => {
    neighbors.get(e.fromId)?.add(e.toId);
    neighbors.get(e.toId)?.add(e.fromId);
    nextSteps.get(e.fromId)?.add(e.toId);
    prereqs.get(e.toId)?.add(e.fromId);
    nodeRoadmaps.get(e.fromId)?.add(e.roadmapId);
    nodeRoadmaps.get(e.toId)?.add(e.roadmapId);
  });

  // Far layer: 340 crisp white (#ffffff) and cool blue-white (#dbeafe) micro-stars across 3 parallax depths
  const dustRand = seeded(420786);
  const parallaxPlanes = [0.18, 0.48, 0.85];
  const starTints = ["255, 255, 255", "255, 255, 255", "219, 234, 254", "219, 234, 254", "248, 250, 252"];
  const dust = Array.from({ length: 340 }, (_, idx) => {
    const plane = parallaxPlanes[idx % 3];
    const mag = dustRand();
    return {
      nx: dustRand(),
      ny: dustRand(),
      depth: plane + (dustRand() - 0.5) * 0.1,
      size: mag > 0.93 ? 1.2 + dustRand() * 0.45 : 0.35 + dustRand() * 0.72,
      alpha: mag > 0.93 ? 0.68 + dustRand() * 0.28 : 0.16 + dustRand() * 0.46,
      twinkleSpeed: 0.7 + dustRand() * 2.4,
      twinklePhase: dustRand() * Math.PI * 2,
      tint: starTints[Math.floor(dustRand() * starTints.length)],
      vx: (dustRand() - 0.5) * 0.000007 * plane,
      vy: (dustRand() - 0.5) * 0.000007 * plane,
    };
  });

  // Mid layer: broad atmospheric deep-space volumetric nebula clouds (blended with 'screen')
  const ambientNebulae = [
    { x: -340, y: -240, rx: 560, ry: 420, rot: -0.35, rgb: "29, 78, 216", a: 0.16 }, // celestial blue (#1d4ed8)
    { x: 180, y: -420, rx: 520, ry: 360, rot: 0.25, rgb: "76, 29, 149", a: 0.2 },   // deep violet (#4c1d95)
    { x: 520, y: -120, rx: 480, ry: 380, rot: -0.2, rgb: "15, 118, 110", a: 0.15 }, // cosmic teal (#0f766e)
    { x: -520, y: 240, rx: 520, ry: 360, rot: 0.4, rgb: "157, 23, 77", a: 0.15 },   // warm magenta/rose (#9d174d)
    { x: 560, y: 260, rx: 460, ry: 360, rot: -0.3, rgb: "157, 23, 77", a: 0.12 },   // warm rose dust (#9d174d)
    { x: -40, y: 420, rx: 480, ry: 320, rot: 0.15, rgb: "15, 118, 110", a: 0.14 },  // cosmic teal (#0f766e)
    { x: -90, y: 30, rx: 520, ry: 420, rot: -0.15, rgb: "76, 29, 149", a: 0.11 },   // deep violet veil
  ];

  // Occasional shooting star state (spawns every 8–14s unless prefers-reduced-motion)
  let shootingStar = null;
  let nextMeteorAt = (performance.now() * 0.001) + 4.5 + Math.random() * 5.5;

  function spawnShootingStar(t) {
    const fromRight = Math.random() > 0.45;
    const x0 = fromRight ? W * (0.48 + Math.random() * 0.48) : W * (0.04 + Math.random() * 0.44);
    const y0 = H * (0.04 + Math.random() * 0.34);
    const angle = fromRight
      ? Math.PI * (0.68 + Math.random() * 0.14)
      : Math.PI * (0.18 + Math.random() * 0.14);
    const dist = Math.min(W, H) * (0.34 + Math.random() * 0.24);
    const dur = 0.68 + Math.random() * 0.28;
    shootingStar = {
      startTime: t,
      dur,
      x0,
      y0,
      dx: Math.cos(angle) * dist,
      dy: Math.sin(angle) * dist,
      tailLen: 70 + Math.random() * 55,
    };
    nextMeteorAt = t + 8 + Math.random() * 6; // 8–14 seconds
  }

  // Live state
  let quizMap = readCourseQuizMap();
  let activeRoadmap = "all";
  let selectedId = null;
  let hoveredId = null;
  let lastZoomPctShown = -1;
  // Authored delight: starlight ignition shockwave rings when a user completes a course
  const ignitions = [];

  // Viewport & Camera state (with target for smooth tweening)
  let W = wrap.clientWidth || window.innerWidth;
  let H = wrap.clientHeight || (window.innerHeight - 68);
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const cam = { x: 0, y: 0, zoom: 0.72 };
  const targetCam = { x: 0, y: 0, zoom: 0.72 };
  const pointer = { sx: W / 2, sy: H / 2, inside: false };

  // Multi-pointer tracking (mouse drag + mobile pinch-to-zoom)
  const activePointers = new Map();
  let isDragging = false;
  let dragMoved = 0;
  let lastDragX = 0;
  let lastDragY = 0;
  let pinchStartDist = 0;
  let pinchStartZoom = 1;
  let pinchMidX = 0;
  let pinchMidY = 0;

  function worldToScreen(wx, wy) {
    return {
      x: (wx - cam.x) * cam.zoom + W / 2,
      y: (wy - cam.y) * cam.zoom + H / 2,
    };
  }

  function screenToWorld(sx, sy, c = cam) {
    return {
      x: (sx - W / 2) / c.zoom + c.x,
      y: (sy - H / 2) / c.zoom + c.y,
    };
  }

  function computeFitCamera(nodeSubset = nodes) {
    if (!nodeSubset.length) return { x: 0, y: 0, zoom: 0.75 };
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    nodeSubset.forEach((n) => {
      x0 = Math.min(x0, n.bx - 125);
      x1 = Math.max(x1, n.bx + 125);
      y0 = Math.min(y0, n.by - 95);
      y1 = Math.max(y1, n.by + 95);
    });
    const spanX = Math.max(x1 - x0, 360);
    const spanY = Math.max(y1 - y0, 260);
    const padTop = W <= 640 ? 115 : 80;
    const padX = W <= 640 ? 28 : 64;
    const availW = Math.max(W - padX * 2, 240);
    const availH = Math.max(H - padTop - 44, 220);
    const zoom = Math.max(0.42, Math.min(1.35, Math.min(availW / spanX, availH / spanY)));
    return {
      x: (x0 + x1) / 2,
      y: (y0 + y1) / 2 - (padTop - 44) / (2 * zoom),
      zoom,
    };
  }

  function fitCamera(nodeSubset = nodes, instant = false) {
    const fitted = computeFitCamera(nodeSubset);
    targetCam.x = fitted.x;
    targetCam.y = fitted.y;
    targetCam.zoom = fitted.zoom;
    if (instant || reducedMotion) {
      cam.x = fitted.x;
      cam.y = fitted.y;
      cam.zoom = fitted.zoom;
    }
  }

  function focusNode(nodeId, instant = false) {
    const node = nodeById.get(nodeId);
    if (!node) return;
    selectedId = nodeId;
    if (jumpSelect) jumpSelect.value = nodeId;

    const desiredZoom = Math.max(cam.zoom, W <= 640 ? 1.05 : 1.18);
    // Offset camera right on desktop so star sits neatly centered to the left of the inspector card
    const offsetX = W > 720 ? 175 / desiredZoom : 0;
    const offsetY = W <= 720 ? 115 / desiredZoom : 0;
    targetCam.x = node.bx + offsetX;
    targetCam.y = node.by + offsetY;
    targetCam.zoom = Math.min(2.2, desiredZoom);

    if (instant || reducedMotion) {
      cam.x = targetCam.x;
      cam.y = targetCam.y;
      cam.zoom = targetCam.zoom;
    }
    renderInspector();
  }

  function clearSelection() {
    selectedId = null;
    if (jumpSelect) jumpSelect.value = "";
    renderInspector();
  }

  function updateStatsPill() {
    if (!statsEl) return;
    const doneMap = getDoneMap();
    const lit = RESOURCES.filter((r) => doneMap[r.id]).length;
    const quizzed = Object.keys(quizMap).length;
    statsEl.textContent = `${lit}/${RESOURCES.length} lit · ${quizzed} quizzed`;
  }

  function getRoadmapNodeSet(roadmapId) {
    if (roadmapId === "all") return null;
    const rm = ROADMAPS.find((r) => r.id === roadmapId);
    if (!rm) return null;
    const set = new Set();
    rm.steps.forEach((s) => {
      const c = getResourceByName(s.courseName);
      if (c) set.add(c.id);
    });
    return set;
  }

  function renderInspector() {
    if (!inspectorEl) return;
    if (!selectedId) {
      inspectorEl.classList.remove("open");
      inspectorEl.setAttribute("aria-hidden", "true");
      return;
    }

    const node = nodeById.get(selectedId);
    if (!node) return;
    const c = node.course;
    const doneMap = getDoneMap();
    const isDone = !!doneMap[c.id];
    const qInfo = quizMap[c.id] || null;
    const [, topicName] = getTopic(c.t);
    const col = node.color;

    const prevNodes = [...(prereqs.get(c.id) || [])]
      .map((id) => nodeById.get(id))
      .filter(Boolean);
    const nextNodes = [...(nextSteps.get(c.id) || [])]
      .map((id) => nodeById.get(id))
      .filter(Boolean);

    const masteryBadge = qInfo
      ? `<div class="uni-mastery ${qInfo.bestPct >= 80 ? "gold" : "ice"}">
          <span class="uni-lg-ring ${qInfo.bestPct >= 80 ? "gold" : "ice"}"></span>
          <span>Quiz mastery: <strong>${qInfo.bestPct}%</strong> (${qInfo.attempts} ${qInfo.attempts === 1 ? "attempt" : "attempts"})</span>
        </div>`
      : "";

    const connectionsHtml =
      prevNodes.length || nextNodes.length
        ? `<div class="uni-ins-sec">
            <span class="uni-ins-lbl">Constellation path</span>
            <div class="uni-conn-list">
              ${prevNodes
                .map(
                  (pn) =>
                    `<button type="button" class="uni-conn-chip" data-jump="${pn.id}">← ${esc(pn.course.n)}</button>`
                )
                .join("")}
              ${nextNodes
                .map(
                  (nn) =>
                    `<button type="button" class="uni-conn-chip next" data-jump="${nn.id}">${esc(nn.course.n)} →</button>`
                )
                .join("")}
            </div>
          </div>`
        : "";

    inspectorEl.style.setProperty("--node-accent", col.hex);
    inspectorEl.style.setProperty("--node-rgb", col.rgb);
    inspectorEl.innerHTML = `
      <div class="uni-sheet-handle" aria-hidden="true"><span></span></div>
      <div class="uni-ins-head">
        <div class="uni-ins-title-wrap">
          ${topicEmojiHtml(c.t, "md")}
          <div class="uni-ins-heading">
            <h2>${esc(c.n)}</h2>
            <div class="uni-meta-line">
              <span class="uni-topic-pill" style="color:${col.hex};border-color:rgba(${col.rgb},.38);background:rgba(${col.rgb},.11)">${esc(topicName)}</span>
              ${c.l.map((lv) => `<span class="uni-lvl-badge">${esc(getLevelName(lv))}</span>`).join("")}
            </div>
          </div>
        </div>
        <button type="button" class="uni-close-btn" id="uni-ins-close" aria-label="Close inspector" title="Close (Esc)">${ICONS.close}</button>
      </div>

      <div class="uni-ins-body">
        <p class="uni-ins-desc">${esc(c.d)}</p>

        ${masteryBadge}

        <button type="button" class="uni-done-toggle${isDone ? " is-done" : ""}" id="uni-toggle-done" aria-pressed="${isDone}">
          <span class="uni-done-chk" aria-hidden="true">${isDone ? ICONS.check : ""}</span>
          <span>${isDone ? "Completed · Star illuminated" : "Mark course as completed"}</span>
        </button>

        <div class="uni-ins-sec">
          <span class="uni-ins-lbl">Syllabus modules</span>
          <div class="uni-mod-chips">
            ${(c.modules || [])
              .map((m) => `<span class="uni-mod-chip">${esc(m)}</span>`)
              .join("")}
          </div>
        </div>

        ${connectionsHtml}
      </div>

      <div class="uni-ins-foot">
        <a class="uni-act-primary" href="${c.u}" target="_blank" rel="noopener"><span>Open Course</span>${ICONS.external}</a>
        <div class="uni-act-pair">
          <a class="uni-act-sec" href="#/quiz/${c.id}">Quiz This Node</a>
          <button type="button" class="uni-act-sec" id="uni-ask-ai">Ask AI Advisor</button>
        </div>
      </div>
    `;

    inspectorEl.classList.add("open");
    inspectorEl.setAttribute("aria-hidden", "false");
  }

  function updateTooltip() {
    if (!tooltipEl) return;
    if (!hoveredId || isDragging) {
      tooltipEl.hidden = true;
      return;
    }
    const node = nodeById.get(hoveredId);
    if (!node) {
      tooltipEl.hidden = true;
      return;
    }
    const doneMap = getDoneMap();
    const isDone = !!doneMap[node.id];
    const qInfo = quizMap[node.id];
    const [, topicName] = getTopic(node.topicId);
    const pos = worldToScreen(node.x, node.y);

    const statusBits = [isDone ? "✓ Completed" : "Unstarted"];
    if (qInfo) statusBits.push(`Quiz ${qInfo.bestPct}%`);

    tooltipEl.innerHTML = `
      <div class="uni-tt-head">
        <span class="uni-tt-dot" style="background:${node.color.hex}"></span>
        <strong>${esc(node.course.n)}</strong>
      </div>
      <div class="uni-tt-meta mono">${esc(topicName)} · ${esc(statusBits.join(" · "))}</div>
    `;
    tooltipEl.hidden = false;

    const ttW = tooltipEl.offsetWidth || 220;
    const ttH = tooltipEl.offsetHeight || 54;
    let tx = pos.x + 16;
    let ty = pos.y - ttH - 12;
    if (tx + ttW > W - 14) tx = pos.x - ttW - 16;
    if (ty < 14) ty = pos.y + 18;
    tx = Math.max(12, Math.min(W - ttW - 12, tx));
    ty = Math.max(12, Math.min(H - ttH - 12, ty));
    tooltipEl.style.transform = `translate3d(${tx.toFixed(0)}px, ${ty.toFixed(0)}px, 0)`;
  }

  function hitTestNode(sx, sy) {
    let best = null;
    let bestDist = 24; // generous screen-space hit radius
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const sp = worldToScreen(n.x, n.y);
      const d = Math.hypot(sp.x - sx, sp.y - sy);
      if (d < bestDist) {
        bestDist = d;
        best = n;
      }
    }
    return best;
  }

  function resize() {
    W = wrap.clientWidth || window.innerWidth;
    H = wrap.clientHeight || (window.innerHeight - 68);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // ---------- 60fps Canvas Render Loop ----------

  function drawFrame(nowMs) {
    const t = nowMs * 0.001;
    const doneMap = getDoneMap();

    // Smooth camera easing
    if (!reducedMotion) {
      const ease = 0.14;
      cam.x += (targetCam.x - cam.x) * ease;
      cam.y += (targetCam.y - cam.y) * ease;
      cam.zoom += (targetCam.zoom - cam.zoom) * ease;
    } else {
      cam.x = targetCam.x;
      cam.y = targetCam.y;
      cam.zoom = targetCam.zoom;
    }

    // Hover gravitational pull physics on connected prerequisite / next-step stars
    const focusAnchorId = hoveredId;
    const focusNeighbors = focusAnchorId ? neighbors.get(focusAnchorId) : null;
    const pointerWorld = pointer.inside ? screenToWorld(pointer.sx, pointer.sy) : null;

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      let targetOx = 0;
      let targetOy = 0;

      if (!reducedMotion && focusAnchorId && focusNeighbors && focusNeighbors.has(n.id) && pointerWorld) {
        const dx = pointerWorld.x - n.bx;
        const dy = pointerWorld.y - n.by;
        const dist = Math.hypot(dx, dy) || 1;
        const pull = Math.min(15, 2200 / (dist + 120));
        targetOx = (dx / dist) * pull;
        targetOy = (dy / dist) * pull;
      }

      if (reducedMotion) {
        n.ox = 0;
        n.oy = 0;
      } else {
        n.ox += (targetOx - n.ox) * 0.14;
        n.oy += (targetOy - n.oy) * 0.14;
      }
      n.x = n.bx + n.ox;
      n.y = n.by + n.oy;
    }

    // 1. Deep-Space Cosmos void (#070b19 -> #02040a)
    const bgGrad = ctx.createRadialGradient(
      W * 0.5,
      H * 0.44,
      Math.min(W, H) * 0.05,
      W * 0.5,
      H * 0.5,
      Math.max(W, H) * 0.82
    );
    bgGrad.addColorStop(0, "#070b19");
    bgGrad.addColorStop(0.54, "#040712");
    bgGrad.addColorStop(1, "#02040a");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Far layer: 3-plane parallax crisp white (#ffffff) & cool blue-white (#dbeafe) micro-stars
    const pxOff = !reducedMotion && pointer.inside ? (pointer.sx / W - 0.5) * -34 : 0;
    const pyOff = !reducedMotion && pointer.inside ? (pointer.sy / H - 0.5) * -34 : 0;
    for (let i = 0; i < dust.length; i++) {
      const p = dust[i];
      if (!reducedMotion) {
        p.nx = (p.nx + p.vx + 1) % 1;
        p.ny = (p.ny + p.vy + 1) % 1;
      }
      const dx = ((p.nx * W + pxOff * p.depth - cam.x * 0.036 * p.depth) % W + W) % W;
      const dy = ((p.ny * H + pyOff * p.depth - cam.y * 0.036 * p.depth) % H + H) % H;
      const twinkle = reducedMotion
        ? 1
        : 0.62 + 0.38 * Math.sin(t * p.twinkleSpeed + p.twinklePhase);
      ctx.fillStyle = `rgba(${p.tint}, ${(p.alpha * twinkle).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(dx, dy, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2b. Occasional shooting star (fast-fading diagonal meteor every 8–14s; disabled under reduced motion)
    if (!reducedMotion) {
      if (!shootingStar && t >= nextMeteorAt) {
        spawnShootingStar(t);
      }
      if (shootingStar) {
        const p = (t - shootingStar.startTime) / shootingStar.dur;
        if (p >= 1) {
          shootingStar = null;
        } else {
          const ease = 1 - Math.pow(1 - p, 2);
          const hx = shootingStar.x0 + shootingStar.dx * ease;
          const hy = shootingStar.y0 + shootingStar.dy * ease;
          const len = Math.hypot(shootingStar.dx, shootingStar.dy) || 1;
          const ux = shootingStar.dx / len;
          const uy = shootingStar.dy / len;
          const tail = shootingStar.tailLen * (1 - p * 0.35);
          const tx = hx - ux * tail;
          const ty = hy - uy * tail;
          const env = Math.sin(Math.PI * p);

          ctx.save();
          ctx.globalCompositeOperation = "screen";
          const mGrad = ctx.createLinearGradient(tx, ty, hx, hy);
          mGrad.addColorStop(0, "rgba(219, 234, 254, 0)");
          mGrad.addColorStop(0.65, `rgba(219, 234, 254, ${(0.48 * env).toFixed(3)})`);
          mGrad.addColorStop(1, `rgba(255, 255, 255, ${(0.95 * env).toFixed(3)})`);
          ctx.strokeStyle = mGrad;
          ctx.lineWidth = 1.65;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(hx, hy);
          ctx.stroke();

          const hGlow = ctx.createRadialGradient(hx, hy, 0.3, hx, hy, 5.5);
          hGlow.addColorStop(0, `rgba(255, 255, 255, ${(0.95 * env).toFixed(3)})`);
          hGlow.addColorStop(0.45, `rgba(219, 234, 254, ${(0.4 * env).toFixed(3)})`);
          hGlow.addColorStop(1, "rgba(219, 234, 254, 0)");
          ctx.fillStyle = hGlow;
          ctx.beginPath();
          ctx.arc(hx, hy, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    // Determine active highlight sets
    const filterSet = getRoadmapNodeSet(activeRoadmap);
    const activeFocusId = hoveredId || selectedId;
    const activeRoadmapSet =
      activeRoadmap !== "all"
        ? new Set([activeRoadmap])
        : activeFocusId
        ? nodeRoadmaps.get(activeFocusId)
        : null;

    // 3. Transform into world space for volumetric nebulae, celestial graticule, starlight filaments & stellar nodes
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);

    // Subtle astronomical atlas graticule (concentric orbital arcs & cardinal bearings)
    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
    ctx.lineWidth = 1 / Math.max(cam.zoom, 0.5);
    [240, 480, 740, 1020].forEach((gr) => {
      ctx.beginPath();
      ctx.arc(-40, 10, gr, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.strokeStyle = "rgba(255, 255, 255, 0.022)";
    ctx.beginPath();
    ctx.moveTo(-1080, 10);
    ctx.lineTo(1000, 10);
    ctx.moveTo(-40, -760);
    ctx.lineTo(-40, 780);
    ctx.stroke();
    ctx.restore();

    // 3a. Mid layer: volumetric screen-blended cosmic dust nebulae
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < ambientNebulae.length; i++) {
      const nb = ambientNebulae[i];
      ctx.save();
      ctx.translate(nb.x, nb.y);
      ctx.rotate(nb.rot);
      ctx.scale(1, nb.ry / nb.rx);
      const g = ctx.createRadialGradient(0, 0, nb.rx * 0.06, 0, 0, nb.rx);
      g.addColorStop(0, `rgba(${nb.rgb}, ${nb.a})`);
      g.addColorStop(0.48, `rgba(${nb.rgb}, ${(nb.a * 0.42).toFixed(3)})`);
      g.addColorStop(1, `rgba(${nb.rgb}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, nb.rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Subtle per-cluster volumetric spectral dust clouds
    clusters.forEach((cl) => {
      const dim = filterSet && !nodes.some((n) => n.topicId === cl.topicId && filterSet.has(n.id));
      const alphaScale = dim ? 0.25 : 1;
      const nRgb = cl.color.nebulaRgb || cl.color.rgb;

      const neb = ctx.createRadialGradient(cl.cx, cl.cy, 12, cl.cx, cl.cy, cl.radius * 1.15);
      neb.addColorStop(0, `rgba(${nRgb}, ${(0.18 * alphaScale).toFixed(3)})`);
      neb.addColorStop(0.45, `rgba(${cl.color.rgb}, ${(0.065 * alphaScale).toFixed(3)})`);
      neb.addColorStop(1, `rgba(${nRgb}, 0)`);
      ctx.fillStyle = neb;
      ctx.beginPath();
      ctx.arc(cl.cx, cl.cy, cl.radius * 1.15, 0, Math.PI * 2);
      ctx.fill();

      // Secondary offset wisp for organic volumetric cloud shape
      const wx = cl.cx + Math.cos(cl.cx * 0.01) * (cl.radius * 0.28);
      const wy = cl.cy + Math.sin(cl.cy * 0.01) * (cl.radius * 0.22);
      const wisp = ctx.createRadialGradient(wx, wy, 8, wx, wy, cl.radius * 0.78);
      wisp.addColorStop(0, `rgba(${cl.color.rgb}, ${(0.08 * alphaScale).toFixed(3)})`);
      wisp.addColorStop(1, `rgba(${cl.color.rgb}, 0)`);
      ctx.fillStyle = wisp;
      ctx.beginPath();
      ctx.arc(wx, wy, cl.radius * 0.78, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // Cluster constellation titles
    clusters.forEach((cl) => {
      const dim = filterSet && !nodes.some((n) => n.topicId === cl.topicId && filterSet.has(n.id));
      const alphaScale = dim ? 0.28 : 1;
      ctx.save();
      ctx.font = '600 12.5px "JetBrains Mono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = `rgba(${cl.color.rgb}, ${(0.78 * alphaScale).toFixed(2)})`;
      ctx.fillText(`${cl.emoji}  ${cl.topicName.toUpperCase()}`, cl.cx, cl.labelY);
      ctx.restore();
    });

    // 3b. Constellation Starlight Filaments & Spectral-Tinted Completed Beams
    const firstUnstartedByRoadmap = new Map();
    edges.forEach((e) => {
      if (!firstUnstartedByRoadmap.has(e.roadmapId) && !doneMap[e.fromId] && !doneMap[e.toId]) {
        firstUnstartedByRoadmap.set(e.roadmapId, e);
      }
    });

    edges.forEach((e) => {
      const from = nodeById.get(e.fromId);
      const to = nodeById.get(e.toId);
      if (!from || !to) return;

      const inFilter = activeRoadmap === "all" || e.roadmapId === activeRoadmap;
      const isHighlightedRoadmap = activeRoadmapSet ? activeRoadmapSet.has(e.roadmapId) : false;
      const fromDone = !!doneMap[from.id];
      const toDone = !!doneMap[to.id];
      const isCompletedPath = fromDone && toDone;
      const isNextRecommended =
        (fromDone && !toDone) ||
        (activeRoadmap !== "all" && firstUnstartedByRoadmap.get(e.roadmapId) === e);

      const baseOpacity = !inFilter
        ? 0.04
        : activeFocusId && !isHighlightedRoadmap && activeRoadmap === "all"
        ? 0.08
        : 1;

      ctx.save();
      if (isCompletedPath) {
        // Rich spectral outer glow (screen-blended)
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const glowGrad = ctx.createLinearGradient(from.x, from.y, to.x, to.y);
        glowGrad.addColorStop(0, `rgba(${from.color.rgb}, ${(0.38 * baseOpacity).toFixed(3)})`);
        glowGrad.addColorStop(1, `rgba(${to.color.rgb}, ${(0.38 * baseOpacity).toFixed(3)})`);
        ctx.strokeStyle = glowGrad;
        ctx.lineWidth = 6.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
        ctx.restore();

        // Luminous white-hot inner beam
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.92 * baseOpacity).toFixed(3)})`;
        ctx.lineWidth = 1.75;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
      } else if (isNextRecommended && inFilter) {
        // Subtle spectral aura beneath animated dashed trail
        ctx.strokeStyle = `rgba(${to.color.rgb}, ${(0.22 * baseOpacity).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.setLineDash([7, 7]);
        ctx.lineDashOffset = reducedMotion ? 0 : -t * 26;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();

        // Crisp white animated dashed filament
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.82 * baseOpacity).toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
        ctx.setLineDash([]);

        // Traveling pure-white starlight pulse
        if (!reducedMotion) {
          const prog = (t * 0.42 + e.stepIndex * 0.23) % 1;
          const px = from.x + (to.x - from.x) * prog;
          const py = from.y + (to.y - from.y) * prog;
          ctx.fillStyle = `rgba(255, 255, 255, ${(0.96 * baseOpacity).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Thin crisp starlight filament (rgba(255,255,255,0.16), spectral tint when highlighted)
        ctx.strokeStyle = isHighlightedRoadmap
          ? `rgba(${to.color.rgb}, ${(0.52 * baseOpacity).toFixed(3)})`
          : `rgba(255, 255, 255, ${(0.16 * baseOpacity).toFixed(3)})`;
        ctx.lineWidth = isHighlightedRoadmap ? 1.45 : 1;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
      }
      ctx.restore();
    });

    // 3c. Realistic Stellar Course Nodes — Bright #ffffff White Cores + Spectral Coronas + Planetary Orbit Rings
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const isDone = !!doneMap[n.id];
      const qInfo = quizMap[n.id];
      const isSelected = n.id === selectedId;
      const isHovered = n.id === hoveredId;
      const isConnected = activeFocusId && neighbors.get(activeFocusId)?.has(n.id);
      const inFilter = !filterSet || filterSet.has(n.id);
      const dimmed =
        !inFilter ||
        (activeFocusId &&
          activeRoadmap === "all" &&
          !isSelected &&
          !isHovered &&
          !isConnected &&
          !(activeRoadmapSet && [...(nodeRoadmaps.get(n.id) || [])].some((r) => activeRoadmapSet.has(r))));

      const alpha = dimmed ? 0.22 : 1;
      const pulse = reducedMotion ? 0 : Math.sin(t * 2.1 + n.phase);
      // Unstarted: crisp pinpoint 2.8px white star; Completed: bright 5.4px white-hot core
      const baseR = isDone ? 5.4 : 2.8;
      const r = baseR + (isHovered || isSelected ? 1.5 : 0);

      ctx.save();
      ctx.globalAlpha = alpha;

      // Spectral corona (screen-blended bloom around the pure-white star core)
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      if (isDone || isHovered || isSelected) {
        const coronaR = isDone ? r * 5.2 + pulse * 2.4 : r * 4.5;
        const corona = ctx.createRadialGradient(n.x, n.y, r * 0.35, n.x, n.y, coronaR);
        corona.addColorStop(0, "rgba(255, 255, 255, 0.88)");
        corona.addColorStop(0.24, `rgba(${n.color.rgb}, ${isDone ? 0.62 : 0.44})`);
        corona.addColorStop(0.58, `rgba(${n.color.rgb}, ${isDone ? 0.2 : 0.12})`);
        corona.addColorStop(1, `rgba(${n.color.rgb}, 0)`);
        ctx.fillStyle = corona;
        ctx.beginPath();
        ctx.arc(n.x, n.y, coronaR, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Faint spectral-tinted aura around unstarted pinpoint white star
        const auraR = r * 4.8;
        const aura = ctx.createRadialGradient(n.x, n.y, 0.5, n.x, n.y, auraR);
        aura.addColorStop(0, `rgba(${n.color.rgb}, ${(0.32 + pulse * 0.08).toFixed(3)})`);
        aura.addColorStop(0.55, `rgba(${n.color.rgb}, ${(0.1 + pulse * 0.03).toFixed(3)})`);
        aura.addColorStop(1, `rgba(${n.color.rgb}, 0)`);
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(n.x, n.y, auraR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Quizzed concentric planetary orbit ring (Warm Solar Gold #fbbf24 >= 80%, Luminous Ice-Cyan #67e8f9 < 80%)
      if (qInfo) {
        const ringColor = qInfo.bestPct >= 80 ? "#fbbf24" : "#67e8f9";
        const ringRgb = qInfo.bestPct >= 80 ? "251, 191, 36" : "103, 232, 249";
        const ringR = Math.max(r + 8, 12.5);
        ctx.strokeStyle = `rgba(${ringRgb}, 0.85)`;
        ctx.lineWidth = qInfo.bestPct >= 80 ? 1.7 : 1.45;
        ctx.beginPath();
        ctx.arc(n.x, n.y, ringR, 0, Math.PI * 2);
        ctx.stroke();

        // Tiny orbiting moon dot
        const orbAngle = reducedMotion ? -Math.PI / 4 : t * 1.15 + n.phase;
        const sx = n.x + Math.cos(orbAngle) * ringR;
        const sy = n.y + Math.sin(orbAngle) * ringR;
        ctx.fillStyle = ringColor;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Selection focus ring
      if (isSelected) {
        ctx.strokeStyle = "rgba(255, 255, 255, 0.84)";
        ctx.lineWidth = 1.3;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(n.x, n.y, Math.max(r, 5.5) + (qInfo ? 14 : 8.5), 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // 4-point subtle telescope diffraction spikes (spectral-tinted outer rays, white-hot center)
      if (isDone) {
        const spLen = r * 3.8 + pulse * 1.5;
        const hGrad = ctx.createLinearGradient(n.x - spLen, n.y, n.x + spLen, n.y);
        hGrad.addColorStop(0, `rgba(${n.color.rgb}, 0)`);
        hGrad.addColorStop(0.28, `rgba(${n.color.rgb}, 0.55)`);
        hGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.98)");
        hGrad.addColorStop(0.72, `rgba(${n.color.rgb}, 0.55)`);
        hGrad.addColorStop(1, `rgba(${n.color.rgb}, 0)`);
        ctx.strokeStyle = hGrad;
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.moveTo(n.x - spLen, n.y);
        ctx.lineTo(n.x + spLen, n.y);
        ctx.stroke();

        const vGrad = ctx.createLinearGradient(n.x, n.y - spLen, n.x, n.y + spLen);
        vGrad.addColorStop(0, `rgba(${n.color.rgb}, 0)`);
        vGrad.addColorStop(0.28, `rgba(${n.color.rgb}, 0.55)`);
        vGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.98)");
        vGrad.addColorStop(0.72, `rgba(${n.color.rgb}, 0.55)`);
        vGrad.addColorStop(1, `rgba(${n.color.rgb}, 0)`);
        ctx.strokeStyle = vGrad;
        ctx.beginPath();
        ctx.moveTo(n.x, n.y - spLen);
        ctx.lineTo(n.x, n.y + spLen);
        ctx.stroke();

        // Delicate diagonal micro-rays
        const diag = spLen * 0.42;
        ctx.strokeStyle = `rgba(${n.color.rgb}, 0.34)`;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(n.x - diag, n.y - diag);
        ctx.lineTo(n.x + diag, n.y + diag);
        ctx.moveTo(n.x - diag, n.y + diag);
        ctx.lineTo(n.x + diag, n.y - diag);
        ctx.stroke();
      }

      // Pure white-hot stellar core (#ffffff) for both ignited & pinpoint unstarted stars
      const coreAlpha = isDone || isHovered || isSelected ? 1 : 0.78 + pulse * 0.16;
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, coreAlpha).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fill();

      // Crisp white star label with pitch-space contrast halo
      const labelY = n.y + Math.max(r, 4.5) + (qInfo ? 19 : 13);
      ctx.font = `${isDone || isHovered || isSelected ? "600" : "500"} 11.5px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = "rgba(2, 4, 10, 0.92)";
      const text = shortLabel(n.course.n);
      ctx.strokeText(text, n.x, labelY);
      ctx.fillStyle =
        isDone || isHovered || isSelected
          ? "#ffffff"
          : "rgba(226, 232, 240, 0.76)";
      ctx.fillText(text, n.x, labelY);

      ctx.restore();
    }

    // 3d. Authored delight: Starlight ignition shockwave rings on course completion
    if (!reducedMotion && ignitions.length) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = ignitions.length - 1; i >= 0; i--) {
        const ig = ignitions[i];
        const p = (t - ig.start) / 0.95;
        if (p >= 1) {
          ignitions.splice(i, 1);
          continue;
        }
        const ease = 1 - Math.pow(1 - p, 3);
        const rad = 10 + ease * 88;
        const fade = (1 - p) * (1 - p);
        ctx.strokeStyle = `rgba(${ig.rgb}, ${(0.72 * fade).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.8, 2.6 * (1 - p));
        ctx.beginPath();
        ctx.arc(ig.x, ig.y, rad, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.55 * fade).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(ig.x, ig.y, rad * 0.65, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();

    // Sync tabular optical zoom percentage without unnecessary DOM writes
    const zPct = Math.round(cam.zoom * 100);
    if (zoomPctEl && zPct !== lastZoomPctShown) {
      lastZoomPctShown = zPct;
      zoomPctEl.textContent = `${zPct}%`;
    }

    // Update hover tooltip screen position smoothly
    if (hoveredId) updateTooltip();

    rafId = requestAnimationFrame(drawFrame);
  }

  // ---------- Pointer, Wheel, Pinch & Keyboard Events ----------

  function onPointerDown(e) {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    canvas.setPointerCapture(e.pointerId);
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    activePointers.set(e.pointerId, { sx, sy });

    if (activePointers.size === 1) {
      isDragging = true;
      dragMoved = 0;
      lastDragX = sx;
      lastDragY = sy;
      canvas.style.cursor = "grabbing";
    } else if (activePointers.size === 2) {
      isDragging = false;
      const pts = [...activePointers.values()];
      pinchStartDist = Math.hypot(pts[1].sx - pts[0].sx, pts[1].sy - pts[0].sy) || 1;
      pinchStartZoom = targetCam.zoom;
      pinchMidX = (pts[0].sx + pts[1].sx) / 2;
      pinchMidY = (pts[0].sy + pts[1].sy) / 2;
    }
  }

  function onPointerMove(e) {
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    pointer.sx = sx;
    pointer.sy = sy;
    pointer.inside = true;

    if (activePointers.has(e.pointerId)) {
      activePointers.set(e.pointerId, { sx, sy });
    }

    if (activePointers.size === 2) {
      const pts = [...activePointers.values()];
      const curDist = Math.hypot(pts[1].sx - pts[0].sx, pts[1].sy - pts[0].sy) || 1;
      const curMidX = (pts[0].sx + pts[1].sx) / 2;
      const curMidY = (pts[0].sy + pts[1].sy) / 2;

      const beforeWorld = screenToWorld(pinchMidX, pinchMidY, targetCam);
      const nextZoom = Math.max(0.42, Math.min(2.6, pinchStartZoom * (curDist / pinchStartDist)));
      targetCam.zoom = nextZoom;
      targetCam.x = beforeWorld.x - (curMidX - W / 2) / nextZoom;
      targetCam.y = beforeWorld.y - (curMidY - H / 2) / nextZoom;
      pinchMidX = curMidX;
      pinchMidY = curMidY;
      return;
    }

    if (isDragging) {
      const dx = sx - lastDragX;
      const dy = sy - lastDragY;
      dragMoved += Math.hypot(dx, dy);
      targetCam.x -= dx / targetCam.zoom;
      targetCam.y -= dy / targetCam.zoom;
      lastDragX = sx;
      lastDragY = sy;
      if (tooltipEl) tooltipEl.hidden = true;
      return;
    }

    // Hover hit test
    const hit = hitTestNode(sx, sy);
    const nextHover = hit ? hit.id : null;
    if (nextHover !== hoveredId) {
      hoveredId = nextHover;
      canvas.style.cursor = hoveredId ? "pointer" : "grab";
      updateTooltip();
    }
  }

  function onPointerUp(e) {
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const wasSingleDrag = activePointers.size === 1 && isDragging;
    activePointers.delete(e.pointerId);

    if (activePointers.size < 2) {
      isDragging = false;
    }
    if (activePointers.size === 1) {
      const [rem] = activePointers.values();
      lastDragX = rem.sx;
      lastDragY = rem.sy;
      isDragging = true;
    }

    canvas.style.cursor = hoveredId ? "pointer" : "grab";

    if (wasSingleDrag && dragMoved < 6) {
      const hit = hitTestNode(sx, sy);
      if (hit) focusNode(hit.id);
      else clearSelection();
    }
  }

  function onPointerLeave() {
    pointer.inside = false;
    if (!isDragging) {
      hoveredId = null;
      if (tooltipEl) tooltipEl.hidden = true;
    }
  }

  function onWheel(e) {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const factor = e.deltaY < 0 ? 1.14 : 1 / 1.14;
    const before = screenToWorld(sx, sy, targetCam);
    const nextZoom = Math.max(0.42, Math.min(2.6, targetCam.zoom * factor));
    targetCam.zoom = nextZoom;
    targetCam.x = before.x - (sx - W / 2) / nextZoom;
    targetCam.y = before.y - (sy - H / 2) / nextZoom;
  }

  function zoomBy(factor) {
    targetCam.zoom = Math.max(0.42, Math.min(2.6, targetCam.zoom * factor));
  }

  function onRoadmapChange() {
    activeRoadmap = roadmapSelect.value;
    if (activeRoadmap === "all") {
      fitCamera(nodes);
      announce("Showing all 9 constellations across 50 courses");
    } else {
      const set = getRoadmapNodeSet(activeRoadmap);
      const subset = nodes.filter((n) => set && set.has(n.id));
      fitCamera(subset.length ? subset : nodes);
      const rm = ROADMAPS.find((r) => r.id === activeRoadmap);
      announce(`Filtered to ${rm ? rm.title : activeRoadmap} (${subset.length} courses)`);
    }
  }

  function onJumpChange() {
    const id = jumpSelect.value;
    if (id) focusNode(id);
    else clearSelection();
  }

  function resetView() {
    activeRoadmap = "all";
    if (roadmapSelect) roadmapSelect.value = "all";
    clearSelection();
    fitCamera(nodes);
    announce("View reset to full Skill Constellation");
  }

  function stepSelection(dir) {
    if (!selectedId) {
      focusNode(nodes[0].id);
      return;
    }
    const nextList = [...(nextSteps.get(selectedId) || [])];
    const prevList = [...(prereqs.get(selectedId) || [])];
    if (dir > 0 && nextList.length) {
      focusNode(nextList[0]);
      return;
    }
    if (dir < 0 && prevList.length) {
      focusNode(prevList[0]);
      return;
    }
    const idx = nodes.findIndex((n) => n.id === selectedId);
    const nextIdx = (idx + dir + nodes.length) % nodes.length;
    focusNode(nodes[nextIdx].id);
  }

  function onControlClick(e) {
    const t = e.target.closest("button");
    if (!t) return;
    if (t.id === "uni-zoom-in") zoomBy(1.25);
    else if (t.id === "uni-zoom-out") zoomBy(0.8);
    else if (t.id === "uni-reset") resetView();
    else if (t.id === "uni-legend-btn" && legendEl) {
      const nextHidden = !legendEl.hidden;
      legendEl.hidden = nextHidden;
      t.setAttribute("aria-expanded", String(!nextHidden));
    }
  }

  function onInspectorClick(e) {
    const jumpChip = e.target.closest("[data-jump]");
    const btn = e.target.closest("button");
    if (jumpChip) {
      focusNode(jumpChip.dataset.jump);
      return;
    }
    if (!btn) return;
    if (btn.id === "uni-ins-close") {
      clearSelection();
    } else if (btn.id === "uni-toggle-done" && selectedId) {
      const nowDone = toggleDone(selectedId);
      const node = nodeById.get(selectedId);
      if (nowDone && node && !reducedMotion) {
        ignitions.push({ x: node.x, y: node.y, rgb: node.color.rgb, start: performance.now() * 0.001 });
      }
      updateStatsPill();
      renderInspector();
      if (node) {
        const doneCount = RESOURCES.filter((r) => getDoneMap()[r.id]).length;
        announce(
          `${node.course.n} ${nowDone ? "marked completed" : "marked unstarted"}. ${doneCount} of ${RESOURCES.length} stars illuminated.`
        );
      }
    } else if (btn.id === "uni-ask-ai" && selectedId) {
      const node = nodeById.get(selectedId);
      if (node) {
        onAskAdvisor(
          `Tell me about "${node.course.n}" on OpenShelf: what prerequisites help, how should I study its modules, and what course should I take after it?`
        );
      }
    }
  }

  function onKeyDown(e) {
    const inField = e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
    if (e.key === "Escape") {
      if (legendEl && !legendEl.hidden) {
        legendEl.hidden = true;
        if (legendBtn) legendBtn.setAttribute("aria-expanded", "false");
        return;
      }
      if (selectedId) clearSelection();
      return;
    }
    if (inField || e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      zoomBy(1.22);
    } else if (e.key === "-" || e.key === "_") {
      e.preventDefault();
      zoomBy(0.82);
    } else if (e.key === "0") {
      e.preventDefault();
      resetView();
    } else if (e.key === "/") {
      e.preventDefault();
      if (jumpSelect) jumpSelect.focus();
    } else if (e.key === "]") {
      e.preventDefault();
      stepSelection(1);
    } else if (e.key === "[") {
      e.preventDefault();
      stepSelection(-1);
    }
  }

  function onStorage() {
    quizMap = readCourseQuizMap();
    updateStatsPill();
    if (selectedId) renderInspector();
  }

  // Bind listeners cleanly
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);
  canvas.addEventListener("pointerleave", onPointerLeave);
  canvas.addEventListener("wheel", onWheel, { passive: false });

  const railWrapEl = wrap.querySelector(".uni-rail-wrap");
  if (railWrapEl) railWrapEl.addEventListener("click", onControlClick);
  if (roadmapSelect) roadmapSelect.addEventListener("change", onRoadmapChange);
  if (jumpSelect) jumpSelect.addEventListener("change", onJumpChange);
  if (inspectorEl) inspectorEl.addEventListener("click", onInspectorClick);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("storage", onStorage);

  cleanupFns.push(() => {
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerup", onPointerUp);
    canvas.removeEventListener("pointercancel", onPointerUp);
    canvas.removeEventListener("pointerleave", onPointerLeave);
    canvas.removeEventListener("wheel", onWheel);
    if (railWrapEl) railWrapEl.removeEventListener("click", onControlClick);
    if (roadmapSelect) roadmapSelect.removeEventListener("change", onRoadmapChange);
    if (jumpSelect) jumpSelect.removeEventListener("change", onJumpChange);
    if (inspectorEl) inspectorEl.removeEventListener("click", onInspectorClick);
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("storage", onStorage);
  });

  // Initial sizing, camera framing & loop boot
  resize();
  fitCamera(nodes, true);
  updateStatsPill();

  if (initialCourseId && nodeById.has(initialCourseId)) {
    focusNode(initialCourseId, false);
  }

  if (typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(wrap);
  } else {
    window.addEventListener("resize", resize);
    cleanupFns.push(() => window.removeEventListener("resize", resize));
  }

  rafId = requestAnimationFrame(drawFrame);
}

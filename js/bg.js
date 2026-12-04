// Cursor-reactive dot-grid canvas background & hero tilt tracking

export function initBackground() {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const c = document.getElementById("bg");
  if (!c) return;
  const x = c.getContext("2d");
  if (!x) return;

  const S = 26;
  let W = 0;
  let H = 0;
  let P = [];
  const m = { x: -999, y: -999, vx: 0, vy: 0 };

  function size() {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    c.width = W * d;
    c.height = H * d;
    c.style.width = W + "px";
    c.style.height = H + "px";
    x.setTransform(d, 0, 0, d, 0, 0);
    P = [];
    for (let i = S / 2; i < W + S; i += S) {
      for (let j = S / 2; j < H + S; j += S) {
        P.push({ hx: i, hy: j, x: i, y: j, vx: 0, vy: 0 });
      }
    }
    if (reduced) draw();
  }

  function draw() {
    x.clearRect(0, 0, W, H);
    for (let n = 0; n < P.length; n++) {
      const p = P[n];
      const o = Math.min(Math.hypot(p.x - p.hx, p.y - p.hy), 30);
      x.fillStyle = "rgba(0,0,0," + (0.2 + o / 45) + ")";
      x.beginPath();
      x.arc(p.x, p.y, 1.1 + o / 16, 0, 6.283);
      x.fill();
    }
  }

  function step() {
    const R = 150;
    m.vx *= 0.88;
    m.vy *= 0.88;
    for (let n = 0; n < P.length; n++) {
      const p = P[n];
      const dx = p.x - m.x;
      const dy = p.y - m.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < R * R) {
        const d = Math.sqrt(d2) || 1;
        const f = 1 - d / R;
        p.vx += (dx / d) * f * 1.5 + m.vx * f * 0.07;
        p.vy += (dy / d) * f * 1.5 + m.vy * f * 0.07;
      }
      p.vx += (p.hx - p.x) * 0.035;
      p.vy += (p.hy - p.y) * 0.035;
      p.vx *= 0.87;
      p.vy *= 0.87;
      p.x += p.vx;
      p.y += p.vy;
    }
    draw();
    requestAnimationFrame(step);
  }

  window.addEventListener("resize", size);
  size();
  if (reduced) return;

  function mv(e) {
    m.vx = e.clientX - m.x;
    m.vy = e.clientY - m.y;
    m.x = e.clientX;
    m.y = e.clientY;
    const t = document.querySelector(".tilt");
    if (t) {
      t.style.setProperty("--rx", (e.clientY / H - 0.5) * -8 + "deg");
      t.style.setProperty("--ry", (e.clientX / W - 0.5) * 8 + "deg");
    }
  }

  window.addEventListener("pointermove", mv);
  window.addEventListener("pointerdown", mv);
  document.documentElement.addEventListener("mouseleave", () => {
    m.x = -999;
    m.y = -999;
  });
  requestAnimationFrame(step);
}

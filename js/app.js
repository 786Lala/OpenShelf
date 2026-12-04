// OpenShelf main router, core views, progress tracking & calculator
import {
  REPO,
  LEVELS,
  TOPICS,
  RESOURCES,
  LP,
  TK,
  PISA,
  NEWS,
  FOLLOW,
  RES,
  getLevelName,
  getTopicName,
} from "./data.js";
import {
  renderQuizView,
  mountQuizView,
  unmountQuizView,
  getQuizStats,
  topicEmojiHtml,
} from "./quiz.js";
import { initChatWidget, openAdvisorWithPrompt } from "./chat.js";
import { initBackground } from "./bg.js";
import {
  renderUniverseView,
  mountUniverseView,
  unmountUniverseView,
} from "./universe.js";

let done = {};
function loadDone() {
  try {
    done = JSON.parse(localStorage.getItem("os_done") || "{}");
  } catch (_) {
    done = {};
  }
}
loadDone();

function save() {
  try {
    localStorage.setItem("os_done", JSON.stringify(done));
  } catch (_) {}
}

function esc(s) {
  return String(s || "").replace(/[&<>"]/g, (m) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
  }[m]));
}

function stat(list) {
  const d = list.filter((r) => done[r.id]).length;
  return { d, n: list.length, p: list.length ? Math.round((d / list.length) * 100) : 0 };
}

function bar(p) {
  return `<div class="bar"><i data-w="${p}"></i></div>`;
}

const app = document.getElementById("app");
let second = "all";
let sq = "";
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
let ANS = 0;
let deg = true;

function q(s) {
  return Array.prototype.slice.call(document.querySelectorAll(s));
}

function lpBars() {
  return LP.map(
    (r) =>
      `<div class="br"><span>${r[0]}</span><div class="bar w"><i data-w="${r[1]}"></i></div><b>${r[1]}%</b></div>`
  ).join("");
}

function fbUrl() {
  return (
    REPO +
    "/issues/new?title=" +
    encodeURIComponent("Feedback: ") +
    "&body=" +
    encodeURIComponent("What should we fix or add?\n\nLink (if a resource):\n")
  );
}

function fbBand() {
  return `<section class="fb"><span class="mono" style="color:#9fb8a8">FEEDBACK</span><h2 style="margin:8px 0 12px">Help us make it <em style="color:#9fd1b3">better.</em></h2><p>Found a broken link, a resource at the wrong level, or something we should add? Send a note and we will review it.</p><a class="btn" href="${fbUrl()}" target="_blank" rel="noopener">Send feedback →</a></section>`;
}

function matrix() {
  const sh = ["Jr high", "High sch.", "Undergrad", "Master’s", "PhD"];
  let h =
    '<div class="mx"><div class="h"></div>' +
    LEVELS.map((_, i) => `<div class="h" style="justify-content:center">${sh[i]}</div>`).join("");
  TOPICS.forEach((t) => {
    h += `<div class="h">${topicEmojiHtml(t[0], "inline")}<span>${t[1]}</span></div>`;
    LEVELS.forEach((l) => {
      const n = RESOURCES.filter((r) => r.t === t[0] && r.l.indexOf(l[0]) > -1).length;
      h += `<a href="#/level/${l[0]}" style="background:rgba(43,89,66,${n ? Math.min(0.12 + n * 0.15, 0.9) : 0.05});color:${n > 4 ? "#fff" : "var(--ink)"}" aria-label="${t[1]}, ${l[1]}: ${n} resources">${n || "–"}</a>`;
    });
  });
  return `<div style="overflow-x:auto">${h}</div></div>`;
}

function resCard(r) {
  return `<article class="nw"><span class="mono">${r[2]}<span class="oa">${r[0]}</span></span><h3>${r[1]}</h3><p>${r[3]}</p><a style="font-weight:600;color:var(--g)" href="${r[4]}" target="_blank" rel="noopener">Read it free ↗</a></article>`;
}

function home() {
  const s = stat(RESOURCES);
  const tk = TK.concat(TK)
    .map((t) => `<span>${t}</span>`)
    .join("");
  return (
    `<a class="ann mono" href="#/quiz">NEW · Course Quiz Generator &amp; Free In-Browser AI Study Advisor — test your skills or ask for a study roadmap →</a>` +
    `<section class="hero"><div><span class="pill mono">OPEN LEARNING LIBRARY · SDG 4 &amp; 10</span>` +
    `<h1>Same age. <em>Unequal chances.</em></h1><p class="lead">Seven in ten 10-year-olds in low and middle income countries can’t read a simple text. OpenShelf puts free learning in one place, so anyone can start.</p>` +
    `<div class="acts"><a class="btn" href="#/explore">Open the library →</a><a class="btn o" href="#/quiz">Generate a quiz</a></div>` +
    `<p class="mono" style="margin-top:18px">No account. No cloud. Your progress &amp; local AI stay in this browser.</p></div>` +
    `<div class="tilt"><div class="mono">Reading at age 10 · World Bank</div><h3>Who can read, and who can’t.</h3>${lpBars()}` +
    `<p class="mono" style="margin:14px 0 0">Share of 10-year-olds who can’t read and understand a simple text.</p><p class="mono" style="margin:6px 0 0">Your progress on the shelf: ${s.p}%</p></div></section>` +
    `<div class="tk" aria-label="Key global education statistics"><div class="tkin">${tk}</div></div>` +
    `<div class="src mono"><span style="font:500 .75rem JetBrains Mono,monospace">DATA FROM</span><span>World Bank</span><span>UNESCO</span><span>OECD PISA</span><span>UNICEF</span><span>ITU</span></div>` +
    `<section class="sec"><div class="band"><div><b data-n="${RESOURCES.length}" data-s="">${RESOURCES.length}</b><p>curated free resources</p></div><div><b data-n="${LEVELS.length}" data-s="">${LEVELS.length}</b><p>education levels, junior high to PhD</p></div><div><b data-n="${TOPICS.length}" data-s="">${TOPICS.length}</b><p>subject areas</p></div><div><b data-n="0" data-s="">0</b><p>accounts needed</p></div><div><b>$0</b><p>cost to use</p></div></div></section>` +
    `<section class="sec"><h2>Our <em>mission</em></h2><p>Make good free learning easy to find, and show the evidence for why it matters.</p><div class="g">` +
    `<div class="tile"><span class="mono">01</span><h3>Curate</h3><span>One shelf of free resources sorted by level and topic, so finding the right course takes minutes.</span></div>` +
    `<div class="tile"><span class="mono">02</span><h3>Practice &amp; guide</h3><span>Generate topic quizzes from any course and ask our free Study Advisor for a step-by-step path from scratch.</span></div>` +
    `<div class="tile"><span class="mono">03</span><h3>Open</h3><span>Free to use, with sources cited and room for anyone to suggest corrections.</span></div></div></section>` +
    `<section class="sec"><h2>Coverage <em>matrix</em></h2><p>How many resources sit at each level and topic. Empty cells are gaps we are still filling.</p>${matrix()}</section>` +
    `<section class="sec"><h2>How we <em>choose</em></h2><div class="g"><div class="tile"><h3>Free to start</h3><span>You should not have to pay to begin.</span></div><div class="tile"><h3>Reputable</h3><span>Universities, public institutions and well-known open projects.</span></div><div class="tile"><h3>Level-labelled</h3><span>Every resource is tagged by level and topic.</span></div><div class="tile"><h3>Honest about gaps</h3><span>The matrix above shows what is still missing.</span></div></div></section>` +
    `<section class="sec"><h2>The <em>evidence</em></h2><p>Open reports and research behind the project.</p><div class="g" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">${RES.slice(0, 3).map(resCard).join("")}</div><p style="margin-top:16px"><a class="btn o" href="#/research">Open the research library →</a></p></section>` +
    `<section class="sec"><h2>Who it’s <em>for</em></h2><div class="g"><div class="tile"><h3>Students</h3><span>Find what to study next at your level and quiz yourself on course topics.</span></div><div class="tile"><h3>Teachers</h3><span>Point learners to free, trusted material.</span></div><div class="tile"><h3>Self-learners</h3><span>Start from zero, with a Study Advisor and no account required.</span></div></div></section>` +
    `<section class="sec" id="how"><h2>How it <em>works</em></h2><p>Three steps, no sign-up.</p><div class="g">` +
    `<div class="tile"><h3>1. Pick a level or ask AI</h3><span>Browse junior high to PhD, or ask the floating Study Advisor what to take from scratch.</span></div>` +
    `<div class="tile"><h3>2. Learn &amp; quiz yourself</h3><span>Open any free course and generate a custom quiz covering the exact topics you want to practice.</span></div>` +
    `<div class="tile"><h3>3. Tick it off</h3><span>Progress saves in your browser. Back it up with a code to use on another device.</span></div></div></section>` +
    fbBand()
  );
}

function row(r) {
  const on = !!done[r.id];
  return (
    `<li class="row">` +
    `<button class="chk" data-id="${r.id}" aria-pressed="${on}" aria-label="Mark ${esc(r.n)} as done">${on ? "✓" : ""}</button>` +
    `<div class="row-body"><a class="t" href="${r.u}" target="_blank" rel="noopener">${esc(r.n)}</a><p>${esc(r.d)}</p>` +
    `<span class="mono tag">${getTopicName(r.t)}</span><span class="mono">${r.l.map(getLevelName).join(", ")}</span></div>` +
    `<div class="row-acts"><a class="row-quiz" href="#/quiz/${r.id}">Quiz</a><a class="go" href="${r.u}" target="_blank" rel="noopener">Open ↗</a></div></li>`
  );
}

function srHtml() {
  const query = sq.toLowerCase().trim();
  if (!query) return "";
  const results = RESOURCES.filter((x) =>
    `${x.n} ${x.d} ${getTopicName(x.t)} ${(x.modules || []).join(" ")}`.toLowerCase().includes(query)
  ).slice(0, 12);
  return results.length
    ? results.map(row).join("")
    : '<li class="mono">No match. Try another word.</li>';
}

function explore() {
  return (
    `<section class="sec" style="padding-bottom:0">` +
    `<div class="exp-bar"><input class="sb" id="sq" type="search" placeholder="Search every resource or topic…" value="${esc(sq)}" aria-label="Search every resource"><a class="btn o exp-uni-btn" href="#/universe">🌌 Explore in Skill Universe</a></div>` +
    `<ul class="rows" id="sr" style="padding:14px 0 0">${srHtml()}</ul></section>` +
    `<section class="sec"><h2>Start with your <em>level.</em></h2><p>Studying advanced algebra? Go straight to Undergraduate and find it there.</p><div class="g">` +
    LEVELS.map((l) => {
      const s = stat(RESOURCES.filter((r) => r.l.indexOf(l[0]) > -1));
      return `<a class="tile" href="#/level/${l[0]}"><span class="mono">${s.n} resources</span><h3>${l[1]}</h3>${bar(s.p)}</a>`;
    }).join("") +
    `</div></section>` +
    `<section class="sec"><h2>Or browse by <em>topic.</em></h2><p>See every level of one subject together.</p><div class="g">` +
    TOPICS.map((t) => {
      const s = stat(RESOURCES.filter((r) => r.t === t[0]));
      return `<a class="tile" href="#/topic/${t[0]}"><div class="tile-head"><span class="mono">${s.n} resources</span>${topicEmojiHtml(t[0])}</div><h3>${t[1]}</h3>${bar(s.p)}</a>`;
    }).join("") +
    `</div></section>`
  );
}

function divide() {
  const k = second === "all" ? "math" : second;
  const d = PISA[k] || PISA.math;
  function col(a, cls, t) {
    return (
      `<div class="pan"><h3>${t}</h3>` +
      a
        .map(
          (r) =>
            `<div class="br"><span>${r[0]}</span><div class="bar${cls}"><i data-w="${(r[1] / 6.5).toFixed(1)}"></i></div><b>${r[1]}</b></div>`
        )
        .join("") +
      `</div>`
    );
  }
  const ST = [
    ["273M", "children and young people are out of school, rising for the seventh year in a row.", "UNESCO, 2026"],
    ["44M", "more teachers are needed by 2030. Sub-Saharan Africa must nearly double its teaching force, from 8M to 15M.", "UNESCO Teacher Task Force"],
    ["$70B", "a year is the education funding gap in sub-Saharan Africa, the largest of any region.", "UNESCO GEM Report"],
    ["85", "points separate advantaged and disadvantaged students in science across OECD countries.", "OECD, PISA 2025"],
    ["6M", "more children could be out of school by the end of 2026 because of aid cuts.", "UNICEF, 2025"],
    ["2.2B", "people are still offline, which locks them out of free online learning.", "ITU, 2025"],
  ];
  return (
    `<section class="crumb"><h1>The learning <em>divide</em></h1><p class="note" style="margin-top:12px">Where you are born still decides how much you learn. These are the latest comparable numbers on learning quality and access, with sources.</p></section>` +
    `<section class="sec"><h2 style="font-size:1.6rem">Reading at age 10</h2><p>Share of 10-year-olds who can’t read and understand a simple text.</p><div class="pan" style="max-width:640px">${lpBars()}<p class="mono" style="margin:10px 0 0">World Bank and UNESCO. Central Sahel figure from a 2025 World Bank release.</p></div></section>` +
    `<section class="sec"><h2 style="font-size:1.6rem">PISA 2025: how 15-year-olds score</h2><p>Mean scores out of a full 0 to 650 scale. The gap in ${{ math: "mathematics", read: "reading", sci: "science" }[k]} between the top and bottom of the table is ${d.top[0][1] - d.low[0][1]} points.</p>` +
    `<div class="chips" role="group" aria-label="Subject">${[
      ["math", "Mathematics"],
      ["read", "Reading"],
      ["sci", "Science"],
    ]
      .map(
        (o) =>
          `<button class="chip" data-f="${o[0]}" aria-pressed="${k === o[0]}">${o[1]}</button>`
      )
      .join("")}</div>` +
    `<div class="vs">${col(d.top, "", "Highest scores")}${col(d.low, " w", "Lowest scores")}</div></section>` +
    `<section class="sec"><h2 style="font-size:1.6rem">Behind the numbers</h2><div class="sg">${ST.map(
      (x) => `<div class="pan stat"><b>${x[0]}</b><p>${x[1]}</p><span class="mono">${x[2]}</span></div>`
    ).join("")}</div></section>` +
    `<section class="sec"><h2 style="font-size:1.6rem">Read this before you quote it</h2>` +
    `<p class="note">There is no single official "education quality index". This page uses the best comparable measures: PISA for 15-year-olds in 91 participating systems, and learning poverty for younger children. PISA only covers students in school and many of the poorest countries do not take part, so the true gap is likely wider than the chart shows. The OECD also notes that the socio-economic gap narrowed between 2022 and 2025 mainly because advantaged students scored lower, not because disadvantaged students improved. Chinese Taipei is the OECD’s name for Taiwan. B-S-J-Z is Beijing, Shanghai, Jiangsu and Zhejiang.</p>` +
    `<p class="note"><a href="https://www.oecd.org/en/publications/2026/09/pisa-2025-results-volume-i_5265bfb1/" target="_blank" rel="noopener">OECD PISA 2025</a> · <a href="https://www.worldbank.org/en/topic/education/brief/what-is-learning-poverty" target="_blank" rel="noopener">World Bank learning poverty</a> · <a href="https://www.teachertaskforce.org" target="_blank" rel="noopener">UNESCO Teacher Task Force</a></p></section>`
  );
}

function research() {
  return (
    `<section class="crumb"><h1>Research <em>library</em></h1><p class="note" style="margin-top:12px">Reports and studies you can read free online, with links to the original sources. Checked November 2026.</p></section>` +
    `<section class="sec"><h2 style="font-size:1.6rem">Open research on free learning resources</h2><p>What the evidence says about open educational resources and what works for learning.</p><div class="g" style="grid-template-columns:repeat(auto-fill,minmax(320px,1fr))">${RES.map(resCard).join("")}</div></section>` +
    `<section class="sec"><h2 style="font-size:1.6rem">Recent reports</h2><div class="g" style="grid-template-columns:1fr">${NEWS.map(
      (n) =>
        `<article class="nw"><span class="mono">${n[0]} · ${n[3]}</span><h3>${n[1]}</h3><p>${n[2]}</p><a style="font-weight:600;color:var(--g)" href="${n[4]}" target="_blank" rel="noopener">Read the source ↗</a></article>`
    ).join("")}</div></section>` +
    `<section class="sec"><h2 style="font-size:1.6rem">Data portals</h2><p>Open datasets and publishers to follow for new releases. Upcoming: PISA English-as-a-foreign-language results (April 2027) and the digital-world report (May 2027).</p><div class="pp">${FOLLOW.map(
      (f) =>
        `<div><a class="t" style="font-weight:700" href="${f[1]}" target="_blank" rel="noopener">${f[0]} ↗</a></div>`
    ).join("")}</div></section>` +
    fbBand()
  );
}

function listView(kind, key) {
  const base = RESOURCES.filter((r) => (kind === "level" ? r.l.indexOf(key) > -1 : r.t === key));
  const other = kind === "level" ? TOPICS : LEVELS;
  const filtered =
    second === "all"
      ? base
      : base.filter((r) => (kind === "level" ? r.t === second : r.l.indexOf(second) > -1));
  const s = stat(base);
  const title = kind === "level" ? getLevelName(key) : getTopicName(key);
  const headingHtml =
    kind === "topic"
      ? `<div class="crumb-title">${topicEmojiHtml(key, "lg")}<h1>${title}</h1></div>`
      : `<h1 style="margin-top:10px">${title}</h1>`;

  return (
    `<section class="crumb"><a class="mono" href="#/explore">← All levels and topics</a>${headingHtml}<p class="mono">${s.d} of ${s.n} done</p>${bar(s.p)}` +
    `<div class="chips" role="group" aria-label="Filter">${[
      ["all", kind === "level" ? "All topics" : "All levels"],
    ]
      .concat(other)
      .map(
        (o) =>
          `<button class="chip" data-f="${o[0]}" aria-pressed="${second === o[0]}">${o[1]}</button>`
      )
      .join("")}</div></section>` +
    `<ul class="rows">${filtered.length ? filtered.map(row).join("") : '<li class="mono">Nothing here yet. More resources are added regularly.</li>'}</ul>`
  );
}

function backup() {
  return btoa(JSON.stringify(Object.keys(done).filter((k) => done[k])));
}

function progress() {
  const s = stat(RESOURCES);
  const qStats = getQuizStats();
  const avgPct = qStats.totalQuestions
    ? Math.round((qStats.totalCorrect / qStats.totalQuestions) * 100)
    : 0;

  return (
    `<section class="crumb"><div class="crumb-row"><div><h1>My <em>progress</em></h1><p class="mono">${s.d} of ${s.n} resources done · saved on this device only</p></div><a class="btn o btn-sm" href="#/universe">🌌 Explore in Skill Universe</a></div>${bar(s.p)}</section>` +
    `<section class="sec"><h2 style="font-size:1.5rem">Quiz practice</h2>` +
    (qStats.taken
      ? `<div class="pp">
           <div><b>${qStats.taken}</b><p class="mono">${qStats.taken === 1 ? "quiz completed" : "quizzes completed"}</p></div>
           <div><b>${avgPct}%</b><p class="mono">average accuracy (${qStats.totalCorrect}/${qStats.totalQuestions})</p>${bar(avgPct)}</div>
           <div><b>Keep practising</b><p class="mono">Target weak spots</p><a class="btn o btn-sm" href="#/quiz" style="margin-top:8px">Open quiz generator →</a></div>
         </div>
         ${
           qStats.recent.length
             ? `<div class="pp" style="margin-top:12px">${qStats.recent
                 .map(
                   (rq) =>
                     `<div><b style="font-size:.92rem">${esc(rq.title)}</b><p class="mono">${rq.score}/${rq.total} (${rq.pct}%) · ${esc(rq.date)}</p>${bar(rq.pct)}</div>`
                 )
                 .join("")}</div>`
             : ""
         }`
      : `<div class="pan"><p style="margin:0 0 10px;color:var(--mute)">You haven’t completed a course quiz yet. Test yourself on any topic across OpenShelf.</p><a class="btn o btn-sm" href="#/quiz">Generate your first quiz →</a></div>`) +
    `</section>` +
    `<section class="sec"><h2 style="font-size:1.5rem">By level</h2><div class="pp">${LEVELS.map(
      (l) => {
        const x = stat(RESOURCES.filter((r) => r.l.indexOf(l[0]) > -1));
        return `<div><b>${l[1]}</b><p class="mono">${x.d}/${x.n}</p>${bar(x.p)}</div>`;
      }
    ).join("")}</div></section>` +
    `<section class="sec"><h2 style="font-size:1.5rem">By topic</h2><div class="pp">${TOPICS.map(
      (t) => {
        const x = stat(RESOURCES.filter((r) => r.t === t[0]));
        return `<div><div class="pp-head">${topicEmojiHtml(t[0], "xs")}<b>${t[1]}</b></div><p class="mono">${x.d}/${x.n}</p>${bar(x.p)}</div>`;
      }
    ).join("")}</div></section>` +
    `<section class="sec"><h2 style="font-size:1.5rem">Back up or move your progress</h2><p>Copy this code to keep it safe. Paste a code below to restore it on another device or browser.</p>` +
    `<textarea id="code" aria-label="Progress backup code" readonly>${backup()}</textarea><div class="acts" style="margin:12px 0"><button class="btn" id="copy">Copy my code</button></div>` +
    `<textarea id="paste" placeholder="Paste a code here" aria-label="Paste a progress code"></textarea><div class="acts" style="margin-top:12px"><button class="btn o" id="load">Restore progress</button><button class="btn o" id="reset">Reset everything</button></div><p class="mono" id="msg" aria-live="polite"></p></section>`
  );
}

// ---------- Scientific Calculator ----------

function calc(s) {
  s = s
    .replace(/÷/g, "/")
    .replace(/×/g, "*")
    .replace(/−/g, "-")
    .replace(/π/g, "pi")
    .replace(/√/g, "sqrt")
    .toLowerCase()
    .trim();
  const re = /\s*(\d+\.?\d*|\.\d+|[a-z]+|[-+*\/^!%()])/y;
  let m;
  const t = [];
  let i = 0;
  let p = 0;
  const PI = Math.PI;
  while (i < s.length) {
    re.lastIndex = i;
    m = re.exec(s);
    if (!m) throw 0;
    t.push(m[1]);
    i = re.lastIndex;
  }
  const A = (x) => (deg ? (x * PI) / 180 : x);
  const B = (x) => (deg ? (x * 180) / PI : x);
  const F = {
    sin: (x) => Math.sin(A(x)),
    cos: (x) => Math.cos(A(x)),
    tan: (x) => Math.tan(A(x)),
    asin: (x) => B(Math.asin(x)),
    acos: (x) => B(Math.acos(x)),
    atan: (x) => B(Math.atan(x)),
    ln: Math.log,
    log: Math.log10,
    sqrt: Math.sqrt,
    abs: Math.abs,
    exp: Math.exp,
  };
  const pk = () => t[p];
  function fa(n) {
    if (n < 0 || n % 1 || n > 170) throw 0;
    let r = 1;
    for (let j = 2; j <= n; j++) r *= j;
    return r;
  }
  function ex() {
    let v = tm();
    while (pk() === "+" || pk() === "-") {
      const o = t[p++];
      const r = tm();
      v = o === "+" ? v + r : v - r;
    }
    return v;
  }
  function tm() {
    let v = un();
    for (;;) {
      const k = pk();
      if (k === "*" || k === "/") {
        p++;
        const r = un();
        v = k === "*" ? v * r : v / r;
      } else if (k && (/^[\d.a-z]/.test(k) || k === "(")) {
        v *= un();
      } else return v;
    }
  }
  function un() {
    if (pk() === "-") {
      p++;
      return -un();
    }
    if (pk() === "+") {
      p++;
      return un();
    }
    const b = po();
    if (pk() === "^") {
      p++;
      return Math.pow(b, un());
    }
    return b;
  }
  function po() {
    let v = pr();
    while (pk() === "!" || pk() === "%") {
      v = t[p++] === "!" ? fa(v) : v / 100;
    }
    return v;
  }
  function pr() {
    const k = t[p++];
    if (k === undefined) throw 0;
    if (k === "(") {
      const v = ex();
      if (pk() === ")") p++;
      return v;
    }
    if (/^[\d.]/.test(k)) return parseFloat(k);
    if (k === "pi") return PI;
    if (k === "e") return Math.E;
    if (k === "ans") return ANS;
    if (F[k]) {
      let a;
      if (pk() === "(") {
        p++;
        a = ex();
        if (pk() === ")") p++;
      } else a = un();
      return F[k](a);
    }
    throw 0;
  }
  const r = ex();
  if (p < t.length) throw 0;
  return r;
}

function calcView() {
  const K = [
    ["sin(", "cos(", "tan(", "ln(", "log("],
    ["asin(", "acos(", "atan(", "√(", "^"],
    ["(", ")", "π", "e", "!"],
    ["7", "8", "9", "÷", "DEL"],
    ["4", "5", "6", "×", "AC"],
    ["1", "2", "3", "−", "Ans"],
    ["0", ".", "%", "+", "="],
  ];
  return (
    `<section class="crumb"><h1>Scientific <em>calculator</em></h1><p class="mono">Type with your keyboard or tap the keys. Press Enter for the answer.</p></section>` +
    `<div class="calc"><div class="top"><button class="k op" style="padding:8px 14px" data-k="MODE" id="mode" aria-label="Switch between degrees and radians">${deg ? "DEG" : "RAD"}</button><div class="ce mono" id="ce"></div></div><input id="ci" inputmode="none" autocomplete="off" aria-label="Expression" placeholder="0"><div class="cr" id="cr" aria-live="polite"></div><div class="ck">` +
    K.map((r) =>
      r
        .map((k) => {
          const c = k === "=" ? " eq" : /^[0-9.]$/.test(k) ? "" : " op";
          return `<button class="k${c}" data-k="${k}">${k === "DEL" ? "⌫" : k}</button>`;
        })
        .join("")
    ).join("") +
    `</div></div>`
  );
}

function ev(f) {
  const i = document.getElementById("ci");
  const r = document.getElementById("cr");
  if (!i || !r) return;
  if (!i.value.trim()) {
    r.textContent = "";
    return;
  }
  try {
    let v = calc(i.value);
    if (!isFinite(v)) throw 0;
    if (Math.abs(v) < 1e-12) v = 0;
    const o = String(parseFloat(v.toPrecision(12)));
    r.classList.remove("er");
    if (f) {
      document.getElementById("ce").textContent = i.value + " =";
      ANS = v;
      i.value = o;
      r.textContent = "";
    } else {
      r.textContent = "= " + o;
    }
  } catch (_) {
    r.textContent = f ? "Error" : "";
    r.classList.toggle("er", !!f);
  }
}

function calcKey(k) {
  const i = document.getElementById("ci");
  if (!i) return;
  if (k === "AC") {
    i.value = "";
    document.getElementById("ce").textContent = "";
    document.getElementById("cr").textContent = "";
  } else if (k === "DEL") {
    let a = i.selectionStart;
    const b = i.selectionEnd;
    if (a === b && a > 0) a--;
    i.value = i.value.slice(0, a) + i.value.slice(b);
    i.setSelectionRange(a, a);
  } else if (k === "=") {
    ev(true);
    return;
  } else if (k === "MODE") {
    deg = !deg;
    document.getElementById("mode").textContent = deg ? "DEG" : "RAD";
  } else {
    const s = i.selectionStart;
    const e = i.selectionEnd;
    i.value = i.value.slice(0, s) + k + i.value.slice(e);
    i.setSelectionRange(s + k.length, s + k.length);
  }
  ev(false);
}

// ---------- Router & Post-Render Motion ----------

function post(keep) {
  const rm = keep || RM;
  if (rm) {
    q(".bar i[data-w]").forEach((i) => {
      i.style.transition = "none";
      i.style.width = i.dataset.w + "%";
    });
  } else {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        q(".bar i[data-w]").forEach((i) => {
          i.style.width = i.dataset.w + "%";
        });
      });
    });
  }

  if (!rm && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => {
          if (e.isIntersecting) {
            const el = e.target;
            el.classList.add("in");
            io.unobserve(el);
            setTimeout(() => {
              el.classList.remove("rv", "in");
            }, 1300);
          }
        });
      },
      { threshold: 0.1 }
    );
    q(".tile,.row,.facts>div,.pp>div,.sec>h2,.sec>p,.calc,.pan,.stat,.nw").forEach((el, n) => {
      el.classList.add("rv");
      el.style.setProperty("--d", (n % 6) * 0.06 + "s");
      io.observe(el);
    });
  }

  if (!rm) {
    q("[data-n]").forEach((b) => {
      const n = parseFloat(b.dataset.n);
      const sf = b.dataset.s;
      const d = b.dataset.n.indexOf(".") > -1 ? 1 : 0;
      let t0 = null;
      (function f(t) {
        if (t0 === null) t0 = t;
        const p = Math.min((t - t0) / 1300, 1);
        b.textContent = (n * (1 - Math.pow(1 - p, 3))).toFixed(d) + sf;
        if (p < 1) requestAnimationFrame(f);
      })(performance.now());
    });
  }

  const ci = document.getElementById("ci");
  if (ci && !keep) ci.focus({ preventScroll: true });
}

function route(keep) {
  loadDone();
  const h = location.hash.replace(/^#\/?/, "").split("/");
  let k = h[0] || "home";
  let html;

  if (k !== "quiz") unmountQuizView();
  if (k !== "universe") unmountUniverseView();

  try {
    if (k === "level" || k === "topic") html = listView(k, h[1]);
    else if (k === "explore") html = explore();
    else if (k === "universe") html = renderUniverseView();
    else if (k === "quiz") html = renderQuizView(h[1]);
    else if (k === "progress") html = progress();
    else if (k === "calculator") html = calcView();
    else if (k === "divide") html = divide();
    else if (k === "research") html = research();
    else if (k === "how") html = home();
    else html = home();
  } catch (_) {
    html = explore();
    k = "explore";
  }

  document.body.classList.toggle("universe-mode", k === "universe");
  app.innerHTML = html;

  if (k === "quiz") {
    mountQuizView(app, {
      onAskAdvisor: (prompt) => openAdvisorWithPrompt(prompt),
    });
  } else if (k === "universe") {
    mountUniverseView(app, {
      initialCourseId: h[1] || null,
      getDoneMap: () => done,
      toggleDone: (id) => {
        done[id] = !done[id];
        save();
        return !!done[id];
      },
      onAskAdvisor: (prompt) => openAdvisorWithPrompt(prompt),
    });
  } else {
    post(keep);
  }

  Array.prototype.forEach.call(document.querySelectorAll("#tabs a"), (a) => {
    const m =
      a.dataset.k === k ||
      (a.dataset.k === "explore" && (k === "level" || k === "topic"));
    if (m) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });

  if (k !== "how" && !keep) window.scrollTo(0, 0);
}

window.addEventListener("hashchange", () => {
  second = "all";
  if (location.hash === "#how") {
    const el = document.getElementById("how");
    if (el) el.scrollIntoView();
    return;
  }
  route();
});

app.addEventListener("click", (e) => {
  const c = e.target.closest(".chk");
  const f = e.target.closest(".chip[data-f]");
  const calcBtn = e.target.closest(".k");
  const t = e.target;

  if (c) {
    done[c.dataset.id] = !done[c.dataset.id];
    save();
    route(true);
  } else if (f) {
    second = f.dataset.f;
    route(true);
  } else if (calcBtn) {
    calcKey(calcBtn.dataset.k);
  } else if (t.id === "copy") {
    const m = document.getElementById("msg");
    try {
      navigator.clipboard.writeText(document.getElementById("code").value);
      m.textContent = "Code copied.";
    } catch (_) {
      document.getElementById("code").select();
      m.textContent = "Press Ctrl+C to copy.";
    }
  } else if (t.id === "load") {
    const m2 = document.getElementById("msg");
    try {
      const a = JSON.parse(atob(document.getElementById("paste").value.trim()));
      a.forEach((k) => {
        done[k] = true;
      });
      save();
      route();
      const mAfter = document.getElementById("msg");
      if (mAfter) mAfter.textContent = "Progress restored.";
    } catch (_) {
      m2.textContent = "That code didn’t work. Copy the full code and try again.";
    }
  } else if (t.id === "reset") {
    if (confirm("Reset all your progress on this device?")) {
      done = {};
      save();
      route();
    }
  }
});

app.addEventListener("keydown", (e) => {
  if (e.target.id === "ci" && e.key === "Enter") {
    e.preventDefault();
    ev(true);
  }
});

app.addEventListener("input", (e) => {
  if (e.target.id === "ci") ev(false);
  if (e.target.id === "sq") {
    sq = e.target.value;
    const sr = document.getElementById("sr");
    if (sr) sr.innerHTML = srHtml();
  }
});

// Boot application
initBackground();
initChatWidget({ getDoneMap: () => done });
route();

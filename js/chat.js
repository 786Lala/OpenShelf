// Persistent Floating AI Study Advisor Widget
import { getTopic } from "./data.js";
import {
  AI_MODELS,
  getAIState,
  subscribeAI,
  loadLocalAI,
  unloadLocalAI,
  setSelectedModel,
  askAdvisor,
} from "./ai.js";

const SESSION_KEY = "os_chat_history";

const STARTERS = [
  "What courses should I do to do frontend?",
  "Build me a cybersecurity roadmap from scratch",
  "How do I learn AI & machine learning from zero?",
  "What should I study next based on my progress?",
];

function esc(s) {
  return String(s || "").replace(/[&<>"]/g, (m) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
  }[m]));
}

// Safe markdown-lite formatter (escapes HTML first, then formats bold/italic/lists/paragraphs)
function formatMessage(text) {
  const safe = esc(text || "");
  const lines = safe.split("\n");
  const blocks = [];
  let listItems = [];

  function flushList() {
    if (listItems.length) {
      blocks.push(`<ul class="ch-list">${listItems.join("")}</ul>`);
      listItems = [];
    }
  }

  function inline(s) {
    return s
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>");
  }

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }
    if (/^[-•]\s+/.test(line)) {
      listItems.push(`<li>${inline(line.replace(/^[-•]\s+/, ""))}</li>`);
    } else {
      flushList();
      blocks.push(`<p>${inline(line)}</p>`);
    }
  }
  flushList();
  return blocks.join("");
}

let rootEl = null;
let getDoneMapFn = () => ({});
let isOpen = false;
let isSending = false;
let showModelSettings = false;
let messages = [];

function loadHistory() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "[]");
    if (Array.isArray(saved)) messages = saved;
  } catch (_) {
    messages = [];
  }
}

function saveHistory() {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(messages.slice(-24)));
  } catch (_) {}
}

function renderCourseChips(courses) {
  if (!courses || !courses.length) return "";
  const doneMap = getDoneMapFn();
  return `<div class="ch-courses">
    ${courses
      .map((c) => {
        const [, , emoji, animClass] = getTopic(c.t);
        const isDone = !!doneMap[c.id];
        return `<div class="ch-course">
          <span class="topic-em ${animClass} xs" aria-hidden="true">${emoji}</span>
          <a class="ch-c-name" href="${c.u}" target="_blank" rel="noopener">${esc(c.n)}${isDone ? " ✓" : ""} ↗</a>
          <a class="ch-c-quiz mono" href="#/quiz/${c.id}" data-close-mobile="1">Quiz</a>
        </div>`;
      })
      .join("")}
  </div>`;
}

function renderMessagesHtml() {
  if (!messages.length) {
    return `<div class="ch-empty">
      <p><strong>Ask me what to study from scratch.</strong></p>
      <p class="ch-muted">I know all 50 free courses on OpenShelf and your saved progress—ask for a step-by-step roadmap or course advice.</p>
      <div class="ch-starters">
        ${STARTERS.map(
          (q) => `<button type="button" class="ch-starter" data-q="${esc(q)}">${esc(q)}</button>`
        ).join("")}
      </div>
    </div>`;
  }

  return messages
    .map((m) => {
      const isUser = m.role === "user";
      return `<div class="ch-msg ${isUser ? "u" : "a"}">
        <div class="ch-bubble">
          ${isUser ? `<p>${esc(m.content)}</p>` : formatMessage(m.content)}
          ${!isUser && m.courses ? renderCourseChips(m.courses) : ""}
        </div>
        ${!isUser && m.mode ? `<span class="ch-tag mono">${m.mode === "webllm" ? "Local WebGPU AI" : "Instant Advisor"}</span>` : ""}
      </div>`;
    })
    .join("");
}

function renderModelBar() {
  const ai = getAIState();
  const pct = Math.round((ai.progress || 0) * 100);

  if (ai.status === "loading") {
    return `<div class="ch-ai-strip">
      <div class="mono">Loading ${esc(ai.modelShort)} (${pct}%)…</div>
      <div class="bar" style="margin-top:6px"><i style="width:${Math.max(5, pct)}%;transition:width .25s"></i></div>
      <div class="mono ch-ai-sub">${esc(ai.progressText)}</div>
    </div>`;
  }

  if (!showModelSettings && !ai.isReady && ai.status !== "error" && ai.status !== "unsupported") {
    return `<div class="ch-ai-strip ch-ai-compact">
      <span class="mono"><span class="ai-dot"></span>Instant Mode · Free</span>
      <button type="button" class="ch-mini-btn mono" id="ch-toggle-ai">Upgrade to Local WebGPU AI</button>
    </div>`;
  }

  if (ai.isReady && !showModelSettings) {
    return `<div class="ch-ai-strip ch-ai-compact">
      <span class="mono"><span class="ai-dot on"></span>Local AI · ${esc(ai.modelShort)}</span>
      <button type="button" class="ch-mini-btn mono" id="ch-toggle-ai">Model</button>
    </div>`;
  }

  const opts = AI_MODELS.map(
    (m) => `<option value="${m.id}"${m.id === ai.modelId ? " selected" : ""}>${esc(m.label)}</option>`
  ).join("");

  return `<div class="ch-ai-strip">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">
      <strong style="font-size:.82rem">In-Browser WebGPU AI (100% Free & Private)</strong>
      <button type="button" class="ch-mini-btn mono" id="ch-toggle-ai">Hide</button>
    </div>
    <p class="mono ch-ai-sub">Runs an open LLM locally in your browser with no account or server. First run caches model weights locally.</p>
    <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
      <select class="ai-select" id="ch-model" style="flex:1;min-width:160px" aria-label="Select local AI model">${opts}</select>
      ${
        ai.isReady
          ? `<button type="button" class="btn o btn-sm" id="ch-unload-ai">Switch to Instant</button>`
          : `<button type="button" class="btn btn-sm" id="ch-load-ai"${!ai.webGPU ? " disabled" : ""}>${ai.webGPU ? "Load AI" : "No WebGPU"}</button>`
      }
    </div>
    ${ai.progressText ? `<p class="mono ch-ai-sub" style="color:var(--w);margin-top:6px">${esc(ai.progressText)}</p>` : ""}
  </div>`;
}

function renderWidget() {
  if (!rootEl) return;
  document.body.classList.toggle("chat-open", isOpen);
  const ai = getAIState();

  rootEl.innerHTML = `
    <div class="chat-panel${isOpen ? " open" : ""}" id="chat-panel" role="dialog" aria-label="OpenShelf AI Study Advisor" aria-hidden="${!isOpen}">
      <div class="ch-head">
        <div>
          <strong>Study Advisor</strong>
          <span class="mono ch-status">${ai.isReady ? `Local AI · ${esc(ai.modelShort)}` : "Free · Catalog-grounded"}</span>
        </div>
        <div class="ch-head-acts">
          ${messages.length ? `<button type="button" class="ch-icon-btn mono" id="ch-clear" title="Clear conversation">Clear</button>` : ""}
          <button type="button" class="ch-icon-btn" id="ch-close" aria-label="Close Study Advisor">✕</button>
        </div>
      </div>

      ${renderModelBar()}

      <div class="ch-body" id="ch-body" aria-live="polite">
        ${renderMessagesHtml()}
      </div>

      <form class="ch-form" id="ch-form">
        <input id="ch-input" type="text" autocomplete="off" placeholder="Ask e.g. What courses should I do for frontend?" aria-label="Ask Study Advisor" ${isSending ? "disabled" : ""}>
        <button type="submit" class="btn btn-sm" id="ch-send"${isSending ? " disabled" : ""}>${isSending ? "…" : "Send"}</button>
      </form>
    </div>

    <button type="button" class="chat-fab${isOpen ? " active" : ""}" id="chat-fab" aria-expanded="${isOpen}" aria-controls="chat-panel">
      <span class="chat-fab-ic" aria-hidden="true">${isOpen ? "✕" : "✦"}</span>
      <span>${isOpen ? "Close Advisor" : "Ask AI Advisor"}</span>
    </button>
  `;

  scrollChatToBottom();
}

function scrollChatToBottom() {
  const body = document.getElementById("ch-body");
  if (body) body.scrollTop = body.scrollHeight;
}

function updateMessagesOnly() {
  const body = document.getElementById("ch-body");
  if (body) {
    body.innerHTML = renderMessagesHtml();
    scrollChatToBottom();
  }
}

async function sendPrompt(text) {
  const clean = (text || "").trim();
  if (!clean || isSending) return;

  isSending = true;
  messages.push({ role: "user", content: clean });
  // Placeholder assistant bubble for live streaming
  const assistantMsg = { role: "assistant", content: "Thinking…", courses: [], mode: getAIState().isReady ? "webllm" : "instant" };
  messages.push(assistantMsg);
  saveHistory();
  renderWidget();

  try {
    const reply = await askAdvisor(
      messages.slice(0, -1),
      getDoneMapFn(),
      (partial) => {
        assistantMsg.content = partial;
        updateMessagesOnly();
      }
    );
    assistantMsg.content = reply.text;
    assistantMsg.courses = reply.courses || [];
    assistantMsg.mode = reply.mode;
  } catch (_) {
    assistantMsg.content = "Sorry, I hit a snag generating that response. Please try asking again!";
  } finally {
    isSending = false;
    saveHistory();
    renderWidget();
    const input = document.getElementById("ch-input");
    if (isOpen && input) input.focus({ preventScroll: true });
  }
}

export function openAdvisorWithPrompt(promptText) {
  isOpen = true;
  renderWidget();
  if (promptText) {
    sendPrompt(promptText);
  } else {
    const input = document.getElementById("ch-input");
    if (input) input.focus({ preventScroll: true });
  }
}

export function initChatWidget({ getDoneMap } = {}) {
  rootEl = document.getElementById("ai-widget");
  if (!rootEl) return;
  if (typeof getDoneMap === "function") getDoneMapFn = getDoneMap;

  loadHistory();
  renderWidget();

  subscribeAI(() => {
    // Re-render only the panel/model strip cleanly without wiping input text
    const inputEl = document.getElementById("ch-input");
    const draft = inputEl ? inputEl.value : "";
    const hadFocus = document.activeElement === inputEl;
    renderWidget();
    const nextInput = document.getElementById("ch-input");
    if (nextInput && draft) nextInput.value = draft;
    if (hadFocus && nextInput) nextInput.focus({ preventScroll: true });
  });

  rootEl.addEventListener("click", (e) => {
    const starter = e.target.closest(".ch-starter");
    const closeMobile = e.target.closest("[data-close-mobile]");
    const t = e.target.closest("button") || e.target;

    if (t.id === "chat-fab") {
      isOpen = !isOpen;
      renderWidget();
      if (isOpen) {
        const input = document.getElementById("ch-input");
        if (input) setTimeout(() => input.focus({ preventScroll: true }), 80);
      }
    } else if (t.id === "ch-close") {
      isOpen = false;
      renderWidget();
    } else if (t.id === "ch-clear") {
      messages = [];
      saveHistory();
      renderWidget();
    } else if (t.id === "ch-toggle-ai") {
      showModelSettings = !showModelSettings;
      renderWidget();
    } else if (t.id === "ch-load-ai") {
      const sel = document.getElementById("ch-model");
      loadLocalAI(sel ? sel.value : undefined);
    } else if (t.id === "ch-unload-ai") {
      unloadLocalAI();
    } else if (starter) {
      sendPrompt(starter.dataset.q);
    } else if (closeMobile && window.innerWidth <= 640) {
      isOpen = false;
      renderWidget();
    }
  });

  rootEl.addEventListener("change", (e) => {
    if (e.target.id === "ch-model") {
      setSelectedModel(e.target.value);
    }
  });

  rootEl.addEventListener("submit", (e) => {
    if (e.target.id === "ch-form") {
      e.preventDefault();
      const input = document.getElementById("ch-input");
      if (input && input.value.trim()) {
        const val = input.value;
        input.value = "";
        sendPrompt(val);
      }
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen) {
      isOpen = false;
      renderWidget();
      const fab = document.getElementById("chat-fab");
      if (fab) fab.focus({ preventScroll: true });
    }
  });
}

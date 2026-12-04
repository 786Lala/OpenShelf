// Shared in-browser WebLLM (WebGPU) engine + instant offline fallback for Study Advisor & Quiz Generator
import {
  RESOURCES,
  TOPICS,
  ROADMAPS,
  QUIZ_BANK,
  getLevelName,
  getTopicName,
  getResourceById,
  getResourceByName,
} from "./data.js";

export const AI_MODELS = [
  {
    id: "Qwen2.5-1.5B-Instruct-q4f16_1-MLC",
    label: "Qwen2.5 1.5B (Recommended · ~1.0 GB)",
    short: "Qwen2.5 1.5B",
  },
  {
    id: "Llama-3.2-1B-Instruct-q4f16_1-MLC",
    label: "Llama 3.2 1B (Fast · ~700 MB)",
    short: "Llama 3.2 1B",
  },
  {
    id: "Qwen2.5-0.5B-Instruct-q4f16_1-MLC",
    label: "Qwen2.5 0.5B (Ultra-Lite · ~380 MB)",
    short: "Qwen2.5 0.5B",
  },
];

const listeners = new Set();

const state = {
  status: "idle", // idle | loading | ready | error | unsupported
  modelId: AI_MODELS[0].id,
  progress: 0,
  progressText: "",
  error: "",
  engine: null,
};

function notify() {
  const snapshot = getAIState();
  listeners.forEach((fn) => {
    try {
      fn(snapshot);
    } catch (_) {
      // ignore subscriber UI errors
    }
  });
}

export function subscribeAI(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getAIState() {
  const model = AI_MODELS.find((m) => m.id === state.modelId) || AI_MODELS[0];
  return {
    status: state.status,
    modelId: state.modelId,
    modelShort: model.short,
    progress: state.progress,
    progressText: state.progressText,
    error: state.error,
    isReady: state.status === "ready" && !!state.engine,
    webGPU: hasWebGPU(),
  };
}

export function hasWebGPU() {
  return typeof navigator !== "undefined" && "gpu" in navigator;
}

export function setSelectedModel(modelId) {
  if (AI_MODELS.some((m) => m.id === modelId)) {
    state.modelId = modelId;
    notify();
  }
}

export async function loadLocalAI(requestedModelId) {
  const targetModel = requestedModelId || state.modelId;
  if (state.status === "loading") return false;
  if (state.status === "ready" && state.engine && state.modelId === targetModel) {
    return true;
  }

  state.modelId = targetModel;
  state.error = "";

  if (!hasWebGPU()) {
    state.status = "unsupported";
    state.progress = 0;
    state.progressText =
      "WebGPU is not available in this browser. Using Instant Built-in Mode instead.";
    notify();
    return false;
  }

  try {
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) {
      state.status = "unsupported";
      state.progressText =
        "No WebGPU graphics adapter detected. Using Instant Built-in Mode instead.";
      notify();
      return false;
    }
  } catch (err) {
    state.status = "unsupported";
    state.progressText =
      "WebGPU could not be initialized on this device. Using Instant Built-in Mode instead.";
    notify();
    return false;
  }

  state.status = "loading";
  state.progress = 0.02;
  state.progressText = "Loading WebLLM runtime from CDN…";
  notify();

  try {
    if (state.engine && typeof state.engine.unload === "function") {
      try {
        await state.engine.unload();
      } catch (_) {}
      state.engine = null;
    }

    const webllm = await import("https://esm.run/@mlc-ai/web-llm");
    const engine = await webllm.CreateMLCEngine(targetModel, {
      initProgressCallback: (report) => {
        state.progress = typeof report.progress === "number" ? report.progress : state.progress;
        state.progressText = report.text || "Downloading & compiling local AI model…";
        notify();
      },
    });

    state.engine = engine;
    state.status = "ready";
    state.progress = 1;
    state.progressText = "Local AI ready (running privately on your device).";
    notify();
    return true;
  } catch (err) {
    state.engine = null;
    state.status = "error";
    state.progress = 0;
    state.error = (err && err.message) || "Could not initialize WebLLM model.";
    state.progressText = "Could not load Local AI. Instant Built-in Mode remains active.";
    notify();
    return false;
  }
}

export async function unloadLocalAI() {
  if (state.engine && typeof state.engine.unload === "function") {
    try {
      await state.engine.unload();
    } catch (_) {}
  }
  state.engine = null;
  state.status = "idle";
  state.progress = 0;
  state.progressText = "";
  state.error = "";
  notify();
}

// ---------- Helpers ----------

function tokenize(text) {
  return (text || "")
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));
}

const STOPWORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "what", "which", "should",
  "could", "would", "how", "about", "into", "your", "want", "need", "learn",
  "learning", "course", "courses", "study", "start", "scratch", "please", "give",
  "make", "quiz", "test", "questions", "cover", "topics", "topic", "can", "you",
  "are", "the", "best", "good", "help", "me", "to", "do", "in", "on", "of", "is",
  "be", "it", "my", "an", "or", "by", "as", "at", "all",
]);

function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function shuffleQuestionOptions(q) {
  const indexed = q.opts.map((text, idx) => ({ text, correct: idx === q.a }));
  const mixed = shuffle(indexed);
  return {
    q: q.q,
    opts: mixed.map((x) => x.text),
    a: mixed.findIndex((x) => x.correct),
    exp: q.exp,
    sub: q.sub || "Core Concepts",
    courseName: q.c || q.courseName || "",
  };
}

function catalogSummaryForPrompt(doneMap) {
  const lines = RESOURCES.map((r) => {
    const doneTag = doneMap && doneMap[r.id] ? " [DONE]" : "";
    const levels = r.l.join("/");
    const mods = (r.modules || []).slice(0, 4).join(", ");
    return `- ${r.n} (${r.t}; ${levels})${doneTag}: ${r.d} Modules: ${mods}`;
  });
  return lines.join("\n");
}

function extractMentionedCourses(text) {
  const lower = (text || "").toLowerCase();
  const found = [];
  const seen = new Set();
  for (const r of RESOURCES) {
    if (lower.includes(r.n.toLowerCase()) && !seen.has(r.id)) {
      seen.add(r.id);
      found.push(r);
    }
  }
  return found.slice(0, 6);
}

// ---------- Study Advisor (Chatbot) ----------

export function instantAdvisorReply(question, doneMap = {}) {
  const raw = (question || "").trim();
  const lower = raw.toLowerCase();
  const tokens = tokenize(raw);

  // 1. Progress-aware "what next" request
  if (
    lower.includes("progress") ||
    lower.includes("what should i study next") ||
    lower.includes("next course") ||
    lower.includes("recommend next")
  ) {
    const completed = RESOURCES.filter((r) => doneMap[r.id]);
    const remaining = RESOURCES.filter((r) => !doneMap[r.id]);

    if (completed.length === 0) {
      const starters = [
        getResourceByName("freeCodeCamp"),
        getResourceByName("CS50"),
        getResourceByName("Khan Academy"),
        getResourceByName("Elements of AI"),
        getResourceByName("Introduction to Cybersecurity (Cisco)"),
      ].filter(Boolean);

      const lines = [
        "You haven’t checked off any courses yet—here are 5 great beginner starting points on OpenShelf depending on your goal:",
        "",
        ...starters.map(
          (r, i) => `${i + 1}. **${r.n}** (${getTopicName(r.t)}) — ${r.d}`
        ),
        "",
        'Tell me your goal (for example: *"frontend"*, *"AI"*, *"cybersecurity"*, *"math"*, or *"physics"*) and I’ll give you a full step-by-step roadmap from scratch!',
      ];
      return { text: lines.join("\n"), courses: starters, mode: "instant" };
    }

    const topicCounts = {};
    completed.forEach((r) => {
      topicCounts[r.t] = (topicCounts[r.t] || 0) + 1;
    });
    const topTopics = Object.keys(topicCounts).sort((a, b) => topicCounts[b] - topicCounts[a]);
    const nextPicks = [];
    for (const t of topTopics) {
      remaining
        .filter((r) => r.t === t)
        .slice(0, 3)
        .forEach((r) => {
          if (nextPicks.length < 5) nextPicks.push(r);
        });
    }
    if (nextPicks.length < 4) {
      remaining.slice(0, 4 - nextPicks.length).forEach((r) => nextPicks.push(r));
    }

    const lines = [
      `You’ve completed **${completed.length} of ${RESOURCES.length}** OpenShelf resources! Based on your focus in **${topTopics.slice(0, 2).map(getTopicName).join(" & ")}**, here’s what to tackle next:`,
      "",
      ...nextPicks.map(
        (r, i) =>
          `${i + 1}. **${r.n}** (${r.l.map(getLevelName).join(", ")}) — ${r.d}`
      ),
      "",
      "You can also click **Quiz** on any course you’ve finished to check your retention.",
    ];
    return { text: lines.join("\n"), courses: nextPicks, mode: "instant" };
  }

  // 2. Direct single-course lookup (e.g. "what does CS50 teach?")
  const directCourse = RESOURCES.find(
    (r) => r.n.length >= 4 && lower.includes(r.n.toLowerCase())
  );
  if (directCourse && (lower.includes("what") || lower.includes("about") || lower.includes("cover") || lower.includes("syllabus") || lower.includes("how"))) {
    const related = RESOURCES.filter(
      (r) => r.t === directCourse.t && r.id !== directCourse.id
    ).slice(0, 3);
    const lines = [
      `**${directCourse.n}** (${getTopicName(directCourse.t)} · ${directCourse.l.map(getLevelName).join(", ")})`,
      "",
      directCourse.d,
      "",
      "**Key topics & modules covered:**",
      ...directCourse.modules.map((m) => `- ${m}`),
      "",
      related.length
        ? `**Good follow-up courses on OpenShelf:** ${related.map((r) => `**${r.n}**`).join(", ")}.`
        : "",
      "Tip: Click **Quiz** below to generate a practice quiz on any module from this course.",
    ];
    return { text: lines.filter(Boolean).join("\n"), courses: [directCourse, ...related], mode: "instant" };
  }

  // 3. Match curated scratch-to-advanced Roadmaps (Frontend, Backend, AI, Cybersecurity, Math, Physics, Chem, Money, Media)
  let bestRoadmap = null;
  let bestRoadmapScore = 0;
  for (const rm of ROADMAPS) {
    let score = 0;
    for (const kw of rm.keywords) {
      if (lower.includes(kw)) score += kw.includes(" ") ? 6 : 4;
    }
    if (score > bestRoadmapScore) {
      bestRoadmapScore = score;
      bestRoadmap = rm;
    }
  }

  if (bestRoadmap && bestRoadmapScore >= 4) {
    const resolvedCourses = [];
    const lines = [`**${bestRoadmap.title}**`, "", bestRoadmap.intro, ""];
    bestRoadmap.steps.forEach((step) => {
      const course = getResourceByName(step.courseName);
      if (course) resolvedCourses.push(course);
      const statusTag = course && doneMap[course.id] ? " ✓ *(Completed)*" : "";
      lines.push(`**${step.phase}: ${step.courseName}**${statusTag}`);
      lines.push(step.why);
      lines.push("");
    });
    lines.push(bestRoadmap.tip);
    return { text: lines.join("\n"), courses: resolvedCourses, mode: "instant" };
  }

  // 4. General keyword search across all 50 courses, modules, and concepts
  const scored = RESOURCES.map((r) => {
    const hay = [
      r.n,
      r.d,
      getTopicName(r.t),
      ...(r.modules || []),
      ...(r.concepts || []),
      ...(r.tracks || []),
    ]
      .join(" ")
      .toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (r.n.toLowerCase().includes(tok)) score += 6;
      else if (hay.includes(tok)) score += 3;
    }
    return { r, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length > 0) {
    const levelRank = { jh: 0, hs: 1, ug: 2, ms: 3, phd: 4 };
    const picks = scored
      .slice(0, 5)
      .map((x) => x.r)
      .sort((a, b) => levelRank[a.l[0]] - levelRank[b.l[0]]);

    const lines = [
      `Here is a recommended path on OpenShelf matching **"${raw}"** (ordered from foundational to advanced):`,
      "",
      ...picks.map((r, i) => {
        const status = doneMap[r.id] ? " ✓" : "";
        return `${i + 1}. **${r.n}**${status} (${r.l.map(getLevelName).join(", ")}) — ${r.d}`;
      }),
      "",
      "Want deeper open-ended guidance or a custom weekly schedule? Click **Enable Local AI** above to run WebGPU AI privately in your browser.",
    ];
    return { text: lines.join("\n"), courses: picks, mode: "instant" };
  }

  // 5. Friendly guide when query is very general (e.g., "hello")
  const overview = [
    getResourceByName("freeCodeCamp"),
    getResourceByName("CS50"),
    getResourceByName("Khan Academy"),
    getResourceByName("Elements of AI"),
  ].filter(Boolean);

  return {
    text: [
      "Hi! I’m your **OpenShelf Study Advisor**.",
      "",
      "Ask me what courses to take from scratch for any goal—for example:",
      '- *"What courses should I do to learn frontend?"*',
      '- *"Give me a cybersecurity roadmap from zero"*',
      '- *"How do I start learning AI & machine learning?"*',
      '- *"What should I study next based on my progress?"*',
      "",
      "You can also enable **Local WebGPU AI** in the header for full conversational mentoring right inside your browser.",
    ].join("\n"),
    courses: overview,
    mode: "instant",
  };
}

export async function askAdvisor(history, doneMap = {}, onChunk) {
  const lastUser = [...history].reverse().find((m) => m.role === "user");
  const userText = lastUser ? lastUser.content : "";

  if (!state.engine || state.status !== "ready") {
    const reply = instantAdvisorReply(userText, doneMap);
    if (onChunk) onChunk(reply.text);
    return reply;
  }

  const systemPrompt = [
    "You are the OpenShelf Study Advisor—a friendly, practical mentor for a free open learning library.",
    "Always give clear, step-by-step learning paths starting from scratch when asked what to study.",
    "Prioritize recommending exact courses from the OpenShelf catalog below using **Exact Course Name** in bold, ordered from beginner to advanced.",
    "Respect courses already marked [DONE] by acknowledging them and suggesting next steps.",
    "Be concise, encouraging, and concrete (include what to practice/build at each step).",
    "",
    "OPENSHELF CATALOG:",
    catalogSummaryForPrompt(doneMap),
  ].join("\n");

  const recent = history.slice(-6).map((m) => ({
    role: m.role === "assistant" ? "assistant" : "user",
    content: m.content,
  }));

  try {
    const stream = await state.engine.chat.completions.create({
      messages: [{ role: "system", content: systemPrompt }, ...recent],
      temperature: 0.55,
      max_tokens: 720,
      stream: true,
    });

    let full = "";
    for await (const chunk of stream) {
      const delta = chunk.choices?.[0]?.delta?.content || "";
      if (delta) {
        full += delta;
        if (onChunk) onChunk(full);
      }
    }

    const finalText = full.trim() || instantAdvisorReply(userText, doneMap).text;
    const courses = extractMentionedCourses(finalText);
    return { text: finalText, courses, mode: "webllm" };
  } catch (err) {
    const fallback = instantAdvisorReply(userText, doneMap);
    if (onChunk) onChunk(fallback.text);
    return fallback;
  }
}

// ---------- Course Quiz Generator ----------

function buildProceduralQuestions(course, topicPrompt, difficulty) {
  const hay = `${course ? course.n + " " + course.t + " " + course.modules.join(" ") : ""} ${topicPrompt || ""}`.toLowerCase();
  const out = [];

  // Procedural Math / Algebra / Calculus questions when math-related
  if (hay.includes("math") || hay.includes("algebra") || hay.includes("calculus") || hay.includes("khan") || hay.includes("mit")) {
    const a = 2 + Math.floor(Math.random() * 5);
    const b = 3 + Math.floor(Math.random() * 7);
    const x = 2 + Math.floor(Math.random() * 4);
    const rhs = a * x + b;
    out.push({
      t: "math",
      c: course ? course.n : "Khan Academy",
      sub: "Linear Equations & Algebra",
      diff: "foundations",
      q: `Solve for x: ${a}x + ${b} = ${rhs}`,
      opts: [String(x), String(x + 2), String(x - 1), String(a + x)],
      a: 0,
      exp: `Subtract ${b} from both sides to get ${a}x = ${rhs - b}, then divide by ${a} to find x = ${x}.`,
    });

    const coeff = 2 + Math.floor(Math.random() * 5);
    const power = 2 + Math.floor(Math.random() * 3);
    out.push({
      t: "math",
      c: course ? course.n : "Calculus with Python (freeCodeCamp)",
      sub: "Derivatives & Power Rule",
      diff: "intermediate",
      q: `Using the power rule, what is the derivative of f(x) = ${coeff}x^${power}?`,
      opts: [
        `${coeff * power}x^${power - 1}`,
        `${coeff}x^${power - 1}`,
        `${coeff * power}x^${power}`,
        `${coeff + power}x^${power - 1}`,
      ],
      a: 0,
      exp: `Multiply the coefficient (${coeff}) by the exponent (${power}) and decrease the exponent by 1: ${coeff * power}x^${power - 1}.`,
    });
  }

  // Procedural Physics F=ma / KE question when physics-related
  if (hay.includes("physics") || hay.includes("force") || hay.includes("energy") || hay.includes("motion")) {
    const m = 2 + Math.floor(Math.random() * 6);
    const acc = 3 + Math.floor(Math.random() * 5);
    const F = m * acc;
    out.push({
      t: "physics",
      c: course ? course.n : "PhysicsHub",
      sub: "Newton’s Second Law",
      diff: difficulty || "foundations",
      q: `What net force is required to accelerate a ${m} kg mass at ${acc} m/s²?`,
      opts: [`${F} N`, `${m + acc} N`, `${(F / 2).toFixed(1)} N`, `${F * 2} N`],
      a: 0,
      exp: `Using F = m × a = ${m} kg × ${acc} m/s² = ${F} N.`,
    });
  }

  return out;
}

function buildNotesQuestions(customNotes, courseName) {
  const text = (customNotes || "").trim();
  if (text.length < 40) return [];
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 30 && s.length <= 220);

  const questions = [];
  for (let i = 0; i < Math.min(sentences.length, 3); i++) {
    const s = sentences[i];
    const words = s.split(/\s+/);
    const keyWord = words.find(
      (w) => w.replace(/[^a-zA-Z0-9-]/g, "").length >= 6 && !STOPWORDS.has(w.toLowerCase())
    );
    if (!keyWord) continue;
    const clean = keyWord.replace(/[^a-zA-Z0-9-]/g, "");
    const blanked = s.replace(keyWord, "_____");
    const distractors = [
      "overhead",
      "redundancy",
      "approximation",
      "depreciation",
      "latency",
      "variance",
    ].filter((d) => d.toLowerCase() !== clean.toLowerCase());

    questions.push({
      t: "custom",
      c: courseName || "Course Notes",
      sub: "From Your Course Notes",
      diff: "intermediate",
      q: `Complete this key concept from your notes: "${blanked}"`,
      opts: [clean, distractors[0], distractors[1], distractors[2]],
      a: 0,
      exp: `From your pasted notes: "${s}"`,
    });
  }
  return questions;
}

function buildSyllabusFallbackQuestions(course, topicPrompt) {
  if (!course || !course.modules || course.modules.length === 0) return [];
  const otherCourses = shuffle(RESOURCES.filter((r) => r.t !== course.t));
  const tokens = tokenize(topicPrompt);
  const sortedModules = course.modules.slice().sort((a, b) => {
    const aHit = tokens.some((t) => a.toLowerCase().includes(t)) ? 1 : 0;
    const bHit = tokens.some((t) => b.toLowerCase().includes(t)) ? 1 : 0;
    return bHit - aHit;
  });

  return sortedModules.slice(0, 3).map((mod, idx) => {
    const wrongMods = otherCourses
      .slice(idx * 3, idx * 3 + 3)
      .map((oc) => (oc.modules && oc.modules[0]) || getTopicName(oc.t));
    return {
      t: course.t,
      c: course.n,
      sub: mod,
      diff: "foundations",
      q: `Which of the following is a core topic studied in "${course.n}" (${getTopicName(course.t)})?`,
      opts: [mod, ...wrongMods.slice(0, 3)],
      a: 0,
      exp: `"${mod}" is part of the ${course.n} curriculum. ${course.d}`,
    };
  });
}

export function instantGenerateQuiz({
  courseId = "all",
  topicPrompt = "",
  count = 5,
  difficulty = "intermediate",
  customNotes = "",
}) {
  const course = courseId && courseId !== "all" ? getResourceById(courseId) : null;
  const promptTokens = tokenize(topicPrompt);
  const courseConceptTokens = course
    ? tokenize([...course.modules, ...course.concepts, course.n].join(" "))
    : [];

  // Score all questions in QUIZ_BANK
  const scored = QUIZ_BANK.map((q) => {
    let score = 0;
    if (course && q.c === course.n) score += 16;
    if (course && q.t === course.t) score += 6;
    if (q.diff === difficulty) score += 2;

    const hay = `${q.c || ""} ${q.sub || ""} ${q.q} ${q.exp}`.toLowerCase();
    for (const tok of promptTokens) {
      if (hay.includes(tok)) score += 9;
    }
    for (const tok of courseConceptTokens) {
      if (hay.includes(tok)) score += 1.5;
    }
    return { q, score };
  });

  // Add procedural & custom notes items
  const extra = [
    ...buildNotesQuestions(customNotes, course ? course.n : "Your Notes").map((q) => ({
      q,
      score: 25,
    })),
    ...buildProceduralQuestions(course, topicPrompt, difficulty).map((q) => ({
      q,
      score: course && course.t === q.t ? 14 : 7,
    })),
  ];

  let pool = [...extra, ...scored]
    .filter((item) => item.score > 0 || !course)
    .sort((a, b) => b.score - a.score || Math.random() - 0.5);

  const selected = [];
  const usedQuestions = new Set();

  for (const item of pool) {
    if (selected.length >= count) break;
    if (usedQuestions.has(item.q.q)) continue;
    // If specific course is selected and prompt is empty, strongly prefer same topic
    if (course && promptTokens.length === 0 && item.q.t !== course.t && item.q.t !== "custom" && selected.length < count) {
      continue;
    }
    usedQuestions.add(item.q.q);
    selected.push(item.q);
  }

  // Top up with course syllabus items if a narrower topic has fewer bank entries
  if (selected.length < count && course) {
    const sylQs = buildSyllabusFallbackQuestions(course, topicPrompt);
    for (const q of sylQs) {
      if (selected.length >= count) break;
      if (!usedQuestions.has(q.q)) {
        usedQuestions.add(q.q);
        selected.push(q);
      }
    }
  }

  // Final top-up from same topic or full bank so requested count is always satisfied
  if (selected.length < count) {
    const remaining = shuffle(QUIZ_BANK).sort((a, b) => {
      const aMatch = course && a.t === course.t ? 1 : 0;
      const bMatch = course && b.t === course.t ? 1 : 0;
      return bMatch - aMatch;
    });
    for (const q of remaining) {
      if (selected.length >= count) break;
      if (!usedQuestions.has(q.q)) {
        usedQuestions.add(q.q);
        selected.push(q);
      }
    }
  }

  const focusLabel = topicPrompt.trim()
    ? topicPrompt.trim()
    : course
    ? "Full course overview"
    : "Catalog-wide practice";

  return {
    title: course ? `${course.n} — ${focusLabel}` : `OpenShelf Quiz — ${focusLabel}`,
    courseId: course ? course.id : "all",
    courseName: course ? course.n : "All OpenShelf Courses",
    topicId: course ? course.t : null,
    difficulty,
    mode: "instant",
    questions: selected.slice(0, count).map(shuffleQuestionOptions),
  };
}

function parseQuizJSON(rawText) {
  let cleaned = (rawText || "").trim();
  // Strip ```json ... ``` fences if present
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "").trim();
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1) return null;
  try {
    const parsed = JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
    if (!parsed || !Array.isArray(parsed.questions)) return null;
    const valid = [];
    for (const item of parsed.questions) {
      if (
        item &&
        typeof item.q === "string" &&
        Array.isArray(item.opts) &&
        item.opts.length === 4 &&
        item.opts.every((o) => typeof o === "string" && o.trim()) &&
        Number.isInteger(item.a) &&
        item.a >= 0 &&
        item.a <= 3
      ) {
        valid.push({
          q: item.q.trim(),
          opts: item.opts.map((o) => o.trim()),
          a: item.a,
          exp: typeof item.exp === "string" && item.exp.trim()
            ? item.exp.trim()
            : "Review the course module for full details.",
          sub: typeof item.sub === "string" && item.sub.trim() ? item.sub.trim() : "Course Topic",
        });
      }
    }
    return valid.length ? { title: parsed.title || "", questions: valid } : null;
  } catch (_) {
    return null;
  }
}

export async function generateQuiz(options) {
  const {
    courseId = "all",
    topicPrompt = "",
    count = 5,
    difficulty = "intermediate",
    customNotes = "",
  } = options;

  const course = courseId && courseId !== "all" ? getResourceById(courseId) : null;

  if (!state.engine || state.status !== "ready") {
    return instantGenerateQuiz(options);
  }

  const courseContext = course
    ? [
        `Course: ${course.n}`,
        `Subject: ${getTopicName(course.t)} (${course.l.map(getLevelName).join(", ")})`,
        `Description: ${course.d}`,
        `Course Syllabus Modules: ${course.modules.join("; ")}`,
        `Key Concepts: ${course.concepts.join(", ")}`,
      ].join("\n")
    : `Scope: Across OpenShelf free courses covering ${TOPICS.map((t) => t[1]).join(", ")}.`;

  const notesBlock = customNotes.trim()
    ? `\nLearner's Pasted Course Notes (prioritize testing these):\n${customNotes.trim().slice(0, 1800)}`
    : "";

  const systemPrompt = [
    "You are an expert educator generating accurate multiple-choice quiz questions.",
    "Return ONLY valid JSON with no markdown or extra commentary.",
    'JSON schema: {"title":"string","questions":[{"q":"question text","opts":["option A","option B","option C","option D"],"a":0,"exp":"brief clear explanation","sub":"subtopic name"}]}',
    "Rules: Exactly 4 concise, plausible options per question; exactly one correct answer index `a` (0-3); factually accurate; no trick formatting.",
  ].join("\n");

  const userPrompt = [
    courseContext,
    notesBlock,
    `Requested topics/focus: ${topicPrompt.trim() || "Comprehensive review across the course modules"}`,
    `Difficulty: ${difficulty}`,
    `Generate exactly ${count} multiple-choice questions in valid JSON.`,
  ].join("\n\n");

  try {
    const resp = await state.engine.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.4,
      max_tokens: 1500,
    });

    const content = resp.choices?.[0]?.message?.content || "";
    const parsed = parseQuizJSON(content);
    if (parsed && parsed.questions.length > 0) {
      let questions = parsed.questions.map((q) =>
        shuffleQuestionOptions({ ...q, courseName: course ? course.n : "OpenShelf" })
      );
      // Top up with instant fallback if the small local model produced fewer items than requested
      if (questions.length < count) {
        const extra = instantGenerateQuiz(options).questions;
        for (const eq of extra) {
          if (questions.length >= count) break;
          if (!questions.some((x) => x.q === eq.q)) questions.push(eq);
        }
      }
      return {
        title:
          parsed.title ||
          (course
            ? `${course.n} — ${topicPrompt.trim() || "AI Quiz"}`
            : `OpenShelf AI Quiz — ${topicPrompt.trim() || "Mixed Topics"}`),
        courseId: course ? course.id : "all",
        courseName: course ? course.n : "All OpenShelf Courses",
        topicId: course ? course.t : null,
        difficulty,
        mode: "webllm",
        questions: questions.slice(0, count),
      };
    }
  } catch (_) {
    // Fall back gracefully
  }

  return instantGenerateQuiz(options);
}

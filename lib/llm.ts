import { EXPLAIN_SCHEMA, MISSION_SCHEMA, REPLY_SCHEMA, buildMissionPrompt } from "./prompts";
import type { Mission, MissionStep } from "@/data/missions";
import type { Register } from "./settings";
import type { Expression, HistoryItem, Level, TutorReplyRaw } from "./types";
import { same } from "./phrases";

const NO_CORRECTION = { original: "", corrected: "", explanation: "" };

/**
 * Learners may write in romaji, kana or kanji; all are fine. Models still "correct" sumimasen → すみません or
 * すみません → 済みません, so drop corrections that only change the script, punctuation or spacing.
 */
async function realCorrection(c: TutorReplyRaw["correction"], learnerText?: string): Promise<TutorReplyRaw["correction"]> {
  if (!c.corrected) return NO_CORRECTION;
  const bare = (s: string) => s.replace(/[\s。、．，,.!！?？「」]/g, "");
  if (bare(c.corrected) === bare(c.original)) return NO_CORRECTION;
  for (const said of [c.original, learnerText]) {
    if (said && (await same(said, c.corrected).catch(() => false))) return NO_CORRECTION;
  }
  return c;
}

/**
 * LLM access for Sakura. Two providers, chosen with LLM_PROVIDER:
 *   • "ollama" (default): local model through Ollama (OLLAMA_URL, QWEN_MODEL)
 *   • "openai-compatible": any OpenAI-style /chat/completions endpoint — a LiteLLM gateway, Alibaba Qwen,
 *     OpenAI, DeepSeek, OpenRouter… (LLM_BASE_URL, LLM_API_KEY, LLM_MODEL)
 * Both return JSON that matches a schema; replies are normalised either way.
 */
export const LLM_PROVIDER: "ollama" | "openai-compatible" = process.env.LLM_PROVIDER === "openai-compatible" ? "openai-compatible" : "ollama";
export const OLLAMA_URL = process.env.OLLAMA_URL || "http://localhost:11434";
export const QWEN_MODEL = process.env.QWEN_MODEL || "qwen3:8b";
// Trailing slashes and doubled slashes ("…:8000//v1") make servers such as llama.cpp answer 404
const LLM_BASE_URL = (process.env.LLM_BASE_URL || "").trim().replace(/\/+$/, "").replace(/([^:/])\/{2,}/g, "$1/");
const LLM_API_KEY = process.env.LLM_API_KEY || "";
const LLM_MODEL = process.env.LLM_MODEL || "";
/**
 * Optional JSON merged into every openai-compatible request, for server-specific options. For example, turning off
 * "thinking" on a llama.cpp DeepSeek/Qwen server: LLM_EXTRA_BODY={"chat_template_kwargs":{"enable_thinking":false}}
 */
const LLM_EXTRA_BODY: Record<string, unknown> = (() => {
  const raw = process.env.LLM_EXTRA_BODY?.trim();
  if (!raw) return {};
  try {
    const v = JSON.parse(raw);
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    console.warn("[llm] LLM_EXTRA_BODY is not valid JSON; ignoring it");
    return {};
  }
})();
export const MODEL_NAME = LLM_PROVIDER === "ollama" ? QWEN_MODEL : LLM_MODEL;

const EXPRESSIONS: Expression[] = ["neutral", "happy", "relaxed", "surprised", "sad"];
type Msg = { role: "system" | "user" | "assistant"; content: string };
type JsonRequest = { messages: Msg[]; schema: object; schemaName: string; temperature: number; maxTokens: number };

// ---------------------------------------------------------------- providers

async function ollamaJSON(r: JsonRequest): Promise<string> {
  const res = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: QWEN_MODEL,
      stream: false,
      think: false, // qwen3: skip <think> for snappy conversation
      format: r.schema,
      keep_alive: "30m",
      options: { temperature: r.temperature, num_ctx: 8192, num_predict: r.maxTokens },
      messages: r.messages,
    }),
  });
  if (!res.ok) throw new Error(`Ollama error ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data?.message?.content ?? "";
}

/**
 * Structured-output support differs between models behind a gateway, so try json_schema, then json_object
 * (with the schema described in the prompt), then plain text — and remember what worked per model.
 */
type JsonMode = "json_schema" | "json_object" | "none";
const workingMode = new Map<string, JsonMode>();

async function openaiJSON(r: JsonRequest): Promise<string> {
  if (!LLM_BASE_URL || !LLM_API_KEY || !LLM_MODEL) throw new Error("Set LLM_BASE_URL, LLM_API_KEY and LLM_MODEL in .env for the openai-compatible provider");
  const modes: JsonMode[] = workingMode.has(LLM_MODEL) ? [workingMode.get(LLM_MODEL)!] : ["json_schema", "json_object", "none"];
  let lastError: unknown;
  for (const mode of modes) {
    const messages =
      mode === "json_schema"
        ? r.messages
        : [
            { ...r.messages[0], content: `${r.messages[0].content}\n\nReply with ONE JSON object only (no markdown), matching this JSON schema:\n${JSON.stringify(r.schema)}` },
            ...r.messages.slice(1),
          ];
    const body: Record<string, unknown> = { ...LLM_EXTRA_BODY, model: LLM_MODEL, messages, temperature: r.temperature, max_tokens: r.maxTokens };
    if (mode === "json_schema") body.response_format = { type: "json_schema", json_schema: { name: r.schemaName, schema: r.schema, strict: false } };
    if (mode === "json_object") body.response_format = { type: "json_object" };
    try {
      const res = await fetch(`${LLM_BASE_URL}/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${LLM_API_KEY}` },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(60_000),
      });
      if (!res.ok) {
        const text = await res.text();
        // 400/422 usually means "this response_format isn't supported" → try the next mode
        if ((res.status === 400 || res.status === 422) && mode !== "none") {
          lastError = new Error(`LLM ${res.status}: ${text.slice(0, 300)}`);
          continue;
        }
        throw new Error(`LLM ${res.status}: ${text.slice(0, 300)}`);
      }
      const data = await res.json();
      workingMode.set(LLM_MODEL, mode);
      return data?.choices?.[0]?.message?.content ?? "";
    } catch (err) {
      lastError = err;
      if (!(err instanceof Error && /^LLM 4(00|22)/.test(err.message))) throw err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("LLM request failed");
}

function chatJSON(r: JsonRequest) {
  return LLM_PROVIDER === "ollama" ? ollamaJSON(r) : openaiJSON(r);
}

// ---------------------------------------------------------------- Sakura

export async function askTutor(system: string, history: HistoryItem[]): Promise<TutorReplyRaw> {
  const content = await chatJSON({
    messages: [{ role: "system", content: system }, ...history],
    schema: REPLY_SCHEMA,
    schemaName: "tutor_reply",
    temperature: 0.7,
    maxTokens: 1200, // 700 cut long replies (Japanese + correction + vocab) mid-JSON, 12 Dec 2026
  });
  const reply = normalizeReply(content);
  const lastLearner = [...history].reverse().find((h) => h.role === "user")?.content;
  return { ...reply, correction: await realCorrection(reply.correction, typeof lastLearner === "string" ? lastLearner : undefined) };
}

/** Pull the first JSON object out of a reply (models sometimes wrap it in ```json fences or add text). A reply cut off
 * by the token limit is repaired: everything up to the last complete field is kept and the open strings, objects and
 * arrays are closed (a learner once saw the raw, truncated JSON in Ask Sakura). */
function parseJSON<T>(raw: string): Partial<T> | null {
  try {
    return JSON.parse(raw);
  } catch {
    const m = raw.match(/\{[\s\S]*\}/);
    if (m) {
      try {
        return JSON.parse(m[0]);
      } catch {
        /* fall through */
      }
    }
    return repairTruncatedJSON(raw) as Partial<T> | null;
  }
}

/** Close a JSON object that stops mid-way. Tries the whole text first, then cuts back to each earlier comma. */
export function repairTruncatedJSON(raw: string): unknown | null {
  const start = raw.indexOf("{");
  if (start < 0) return null;
  const text = raw.slice(start);
  const stack: string[] = [];
  const cuts: { at: number; closers: string }[] = [];
  let inString = false;
  let escaped = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === "{") stack.push("}");
    else if (ch === "[") stack.push("]");
    else if (ch === "}" || ch === "]") stack.pop();
    else if (ch === ",") cuts.push({ at: i, closers: [...stack].reverse().join("") });
    if (stack.length === 0) break;
  }
  const attempts: string[] = [];
  // The text as it is, with the open string and brackets closed (works when it stopped inside a finished value)
  attempts.push(text.replace(/[\s,:]+$/, "") + (inString ? '"' : "") + [...stack].reverse().join(""));
  // Otherwise drop the unfinished last field: cut at each earlier comma, newest first
  for (const c of cuts.reverse()) attempts.push(text.slice(0, c.at) + c.closers);
  for (const a of attempts) {
    try {
      const v = JSON.parse(a);
      if (v && typeof v === "object") return v;
    } catch {
      /* next */
    }
  }
  return null;
}

/** Accept whatever the model produced and coerce it into a safe TutorReplyRaw */
function normalizeReply(raw: string): TutorReplyRaw {
  // Unreadable output that looks like JSON is never shown as speech (the fallback line below is used instead)
  const obj: Partial<TutorReplyRaw> = parseJSON<TutorReplyRaw>(raw) ?? (raw.trim().startsWith("{") ? {} : { japanese: raw.trim() });
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const c = (obj.correction ?? {}) as Partial<TutorReplyRaw["correction"]>;
  return {
    expression: EXPRESSIONS.includes(obj.expression as Expression) ? (obj.expression as Expression) : "neutral",
    japanese: str(obj.japanese) || "すみません、もう一度お願いします。",
    english: str(obj.english),
    tip: str(obj.tip),
    correction: { original: str(c.original), corrected: str(c.corrected), explanation: str(c.explanation) },
    vocab: (Array.isArray(obj.vocab) ? obj.vocab : [])
      .map((v) => ({ word: str(v?.word), reading: str(v?.reading), meaning: str(v?.meaning) }))
      .filter((v) => v.word)
      .slice(0, 3),
  };
}

export type MissionJudgement = Pick<TutorReplyRaw, "expression" | "tip" | "correction" | "vocab"> & {
  met: boolean;
  alsoAnswered: string[];
  reaction: string;
  reactionEnglish: string;
};

/** Judge one answer in a guided mission and write Sakura's short reaction */
export async function judgeMissionAnswer(input: {
  mission: Mission;
  step: MissionStep;
  later: MissionStep[];
  nextLine: string;
  transcript: string;
  answer: string;
  level: string;
  register: Register;
  pattern: { title: string; meaning: string } | null;
}): Promise<MissionJudgement> {
  const system = buildMissionPrompt({
    role: input.mission.sakuraRole,
    scene: input.mission.scene,
    goal: input.step.goal,
    ask: input.step.ask.ja,
    example: input.step.example.ja,
    later: input.later.map((s) => ({ slot: s.slot, goal: s.goal })),
    nextLine: input.nextLine,
    level: (["N5", "N4", "N3"].includes(input.level) ? input.level : "N5") as Level,
    register: input.register,
    pattern: input.pattern,
  });
  const content = await chatJSON({
    messages: [
      { role: "system", content: system },
      { role: "user", content: `Conversation so far:\n${input.transcript}\n\nThe learner's LATEST answer: ${input.answer}` },
    ],
    schema: MISSION_SCHEMA,
    schemaName: "mission_judgement",
    temperature: 0.4,
    maxTokens: 900,
  });
  const obj = (parseJSON<MissionJudgement>(content) ?? {}) as Partial<MissionJudgement>;
  const base = normalizeReply(JSON.stringify({ ...obj, japanese: obj.reaction ?? "" }));
  const reaction = typeof obj.reaction === "string" ? obj.reaction.trim() : "";
  const correction = await realCorrection(base.correction, input.answer);
  return {
    met: obj.met === true,
    alsoAnswered: Array.isArray(obj.alsoAnswered) ? obj.alsoAnswered.filter((s): s is string => typeof s === "string") : [],
    reaction: reaction || (obj.met ? "" : "すみません、もう一度お願いします。"),
    reactionEnglish: typeof obj.reactionEnglish === "string" ? obj.reactionEnglish.trim() : "",
    expression: base.expression,
    tip: base.tip,
    correction,
    vocab: base.vocab.slice(0, 2),
  };
}

/** Short English feedback on a wrong drill answer */
export async function explainMistake(prompt: string): Promise<string> {
  const content = await chatJSON({
    schema: EXPLAIN_SCHEMA,
    schemaName: "explanation",
    temperature: 0.3,
    maxTokens: 300,
    messages: [
      {
        role: "system",
        content:
          "You are Sakura, a kind Japanese tutor for foreigners living in Japan. In 1–3 short English sentences, explain what is different between the student's answer and the correct answer and how to remember it. Be encouraging. You may quote Japanese.\n" +
          "Rules: answers written in romaji, hiragana, katakana or kanji are ALL accepted — never comment on the writing system or ask for kana. " +
          "Compare the student's words with the romaji of the correct answers. Long vowels may be typed as doubled letters (reshiito = reshīto). " +
          "Both the polite and the casual answer are accepted. Point out only real differences in words, particles, verb form or word order. " +
          'Your text is read aloud to the learner: talk to them directly as "you" / "your answer" — never "the student".',
      },
      { role: "user", content: prompt },
    ],
  });
  const obj = parseJSON<{ explanation: string }>(content);
  return String(obj?.explanation ?? content).trim();
}

// ---------------------------------------------------------------- health

export type LlmStatus = { provider: typeof LLM_PROVIDER; ollama: boolean; model: boolean; modelName: string };

/** Is the provider reachable and the model available? (`ollama` = provider reachable, kept for the UI) */
export async function llmStatus(): Promise<LlmStatus> {
  const base: Pick<LlmStatus, "provider" | "modelName"> = { provider: LLM_PROVIDER, modelName: MODEL_NAME };
  try {
    if (LLM_PROVIDER === "ollama") {
      const res = await fetch(`${OLLAMA_URL}/api/tags`, { signal: AbortSignal.timeout(2500) });
      if (!res.ok) return { ...base, ollama: false, model: false };
      const data = (await res.json()) as { models?: { name: string }[] };
      const model = (data.models ?? []).some((m) => m.name === QWEN_MODEL || m.name === `${QWEN_MODEL}:latest`);
      return { ...base, ollama: true, model };
    }
    if (!LLM_BASE_URL || !LLM_API_KEY) return { ...base, ollama: false, model: false };
    const res = await fetch(`${LLM_BASE_URL}/models`, { headers: { Authorization: `Bearer ${LLM_API_KEY}` }, signal: AbortSignal.timeout(5000) });
    if (!res.ok) return { ...base, ollama: false, model: false };
    const data = (await res.json()) as { data?: { id: string }[] };
    const ids = (data.data ?? []).map((m) => m.id);
    // Some gateways don't list every routable model; treat an empty list as "unknown but probably fine"
    return { ...base, ollama: true, model: !!LLM_MODEL && (ids.length === 0 || ids.includes(LLM_MODEL)) };
  } catch {
    return { ...base, ollama: false, model: false };
  }
}

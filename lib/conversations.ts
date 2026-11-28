import type { Conversation, Message, Pattern } from "@prisma/client";
import type { ChatMessage, TutorReply } from "./types";

export type ConversationDTO = {
  id: string;
  mode: "SCENARIO" | "PATTERN";
  scenario: string;
  level: string;
  pattern: { slug: string; title: string; meaning: string } | null;
};

export function toConversationDTO(c: Conversation & { pattern: Pattern | null }): ConversationDTO {
  return {
    id: c.id,
    mode: c.mode,
    scenario: c.scenario,
    level: c.level,
    pattern: c.pattern ? { slug: c.pattern.slug, title: c.pattern.title, meaning: c.pattern.meaning } : null,
  };
}

export function toMessageDTO(m: Message): ChatMessage {
  return m.role === "USER"
    ? { id: m.id, role: "user", text: m.text }
    : { id: m.id, role: "tutor", reply: m.reply as unknown as TutorReply };
}

/** Compact history for the LLM: tutor turns are sent back as the JSON they were produced as */
export function toHistory(messages: Message[]) {
  return messages.map((m) => {
    if (m.role === "USER") return { role: "user" as const, content: m.text };
    const r = m.reply as unknown as TutorReply;
    return {
      role: "assistant" as const,
      content: JSON.stringify({ expression: r.expression, japanese: r.japanese, english: r.english, tip: r.tip, correction: r.correction, vocab: r.vocab }),
    };
  });
}

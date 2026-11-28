import type { Conversation, Pattern, Prisma } from "@prisma/client";
import { prisma } from "./db";
import { askTutor } from "./llm";
import { replyExtras } from "./mixedText";
import { buildSystemPrompt, kickoffMessage } from "./prompts";
import { toHiragana, toRomaji, toRuby } from "./japanese";
import { toHistory } from "./conversations";
import type { Settings } from "./settings";
import type { Level, ScenarioId, TutorReply } from "./types";

const MAX_HISTORY = 16;

/** Ask Sakura for the next turn of a conversation and store her reply */
export async function nextTutorTurn(conversation: Conversation & { pattern: Pattern | null }, settings: Settings) {
  const recent = await prisma.message.findMany({
    where: { conversationId: conversation.id },
    orderBy: { createdAt: "desc" },
    take: MAX_HISTORY,
  });
  const history = toHistory(recent.reverse());
  // The conversation always opens with the hidden kickoff instruction
  if (history[0]?.role !== "user") {
    history.unshift({ role: "user", content: kickoffMessage(conversation.scenario as ScenarioId, conversation.pattern?.title) });
  }

  // The polite/casual toggle belongs to Yasashii Phrase: only pattern practice follows it, open conversation stays polite
  const register = conversation.pattern ? settings.register : "polite";
  const system = buildSystemPrompt(conversation.level as Level, conversation.scenario as ScenarioId, register, conversation.pattern);
  const raw = await askTutor(system, history);
  const [ruby, romaji, vocab] = await Promise.all([toRuby(raw.japanese), toRomaji(raw.japanese), fixVocabReadings(raw.vocab)]);
  const reply: TutorReply = { ...raw, vocab, ruby, romaji, ...(await replyExtras({ ...raw, vocab })) };

  return prisma.$transaction(async (tx) => {
    const msg = await tx.message.create({
      data: { conversationId: conversation.id, role: "TUTOR", text: reply.japanese, reply: reply as unknown as Prisma.InputJsonValue },
    });
    await tx.conversation.update({ where: { id: conversation.id }, data: { updatedAt: new Date() } });
    return msg;
  });
}

/** The model's readings are unreliable (katakana, wrong words): derive them from the word itself */
async function fixVocabReadings(vocab: TutorReply["vocab"]): Promise<TutorReply["vocab"]> {
  return Promise.all(
    vocab.map(async (v) => {
      // Katakana loanwords (テスター) keep their own spelling as the reading
      if (/^[\u30a0-\u30ffー・]+$/.test(v.word)) return { ...v, reading: v.word };
      const reading = await toHiragana(v.word).catch(() => v.reading);
      return { ...v, reading };
    }),
  );
}

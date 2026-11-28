/**
 * Demo account with every badge unlocked (all 12 wardrobe items ready to claim) — for trying the wardrobe and
 * for demos. Re-running resets it. Usage: npm run seed:demo
 *   email: demo@nihongo.quest   password: sakura1234
 */
import bcrypt from "bcryptjs";
import { PrismaClient, type Prisma } from "@prisma/client";
import { dayKey } from "../lib/activity";

const prisma = new PrismaClient();
const EMAIL = "demo@nihongo.quest";
const PASSWORD = "sakura1234";

const TOPICS = ["self-intro", "restaurant", "konbini", "directions", "weekend"];
const LINES: [string, string, string][] = [
  ["はじめまして。インドネシアから来ました。", "はじめまして！よろしくおねがいします。", "Nice to meet you!"],
  ["ラーメンをください。", "はい、ラーメンですね。", "Sure, one ramen."],
  ["ふくろはいりません。", "かしこまりました。", "Certainly."],
  ["えきはどこですか。", "まっすぐ行って、右です。", "Go straight, then right."],
  ["しゅうまつ、かいものに行きます。", "いいですね！", "Sounds nice!"],
];
const WORDS: [string, string, string][] = [
  ["水", "みず", "water"], ["駅", "えき", "station"], ["袋", "ふくろ", "bag"], ["病院", "びょういん", "hospital"],
  ["週末", "しゅうまつ", "weekend"], ["勉強", "べんきょう", "study"], ["電車", "でんしゃ", "train"],
  ["予約", "よやく", "reservation"], ["趣味", "しゅみ", "hobby"], ["友達", "ともだち", "friend"],
];

function reply(japanese: string, english: string) {
  return {
    expression: "happy",
    japanese,
    english,
    tip: "",
    correction: { original: "", corrected: "", explanation: "" },
    vocab: [],
    ruby: [{ text: japanese }],
    romaji: "",
  };
}

async function main() {
  await prisma.user.deleteMany({ where: { email: EMAIL } }); // cascades to progress, words, conversations, activity
  const user = await prisma.user.create({
    data: { name: "Demo", email: EMAIL, password: await bcrypt.hash(PASSWORD, 10), gender: "female", avatar: "f-01" },
  });

  // Every pattern learned (5 correct of 6) → First correct, First pattern, Starter clear, Phrase bloom, Hard worker, Yasashii master
  const patterns = await prisma.pattern.findMany({ select: { id: true } });
  await prisma.patternProgress.createMany({
    data: patterns.map((p) => ({ userId: user.id, patternId: p.id, attempts: 6, correct: 5, lastPracticed: new Date() })),
  });

  // 5 topics × 10 learner messages → First hello, Chatterbox (50), Explorer (5 topics)
  for (const [i, topic] of TOPICS.entries()) {
    const conv = await prisma.conversation.create({ data: { userId: user.id, mode: "SCENARIO", scenario: topic, level: "N5" } });
    const [learner, tutor, en] = LINES[i];
    for (let n = 0; n < 10; n++) {
      await prisma.message.create({ data: { conversationId: conv.id, role: "USER", text: learner } });
      await prisma.message.create({ data: { conversationId: conv.id, role: "TUTOR", text: tutor, reply: reply(tutor, en) as unknown as Prisma.InputJsonValue } });
    }
  }

  // 10 saved words → Word collector
  await prisma.savedWord.createMany({ data: WORDS.map(([word, reading, meaning]) => ({ userId: user.id, word, reading, meaning })) });

  // Practice on the last 7 days → 3-day and 7-day streaks
  const today = new Date();
  await prisma.activityDay.createMany({
    data: Array.from({ length: 7 }, (_, i) => ({
      userId: user.id,
      day: dayKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() - i)),
      drills: 30 + i * 3,
      messages: 7,
    })),
  });

  console.log(`Demo account ready: ${EMAIL} / ${PASSWORD} (all badges unlocked, wardrobe items unclaimed)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

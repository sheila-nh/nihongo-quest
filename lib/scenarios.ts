import type { Level, ScenarioId } from "./types";

export const LEVELS: { id: Level; label: string; hint: string }[] = [
  { id: "N5", label: "N5", hint: "Beginner: kana, basic kanji, です/ます" },
  { id: "N4", label: "N4", hint: "Elementary: て-form, plain form, more kanji" },
  { id: "N3", label: "N3", hint: "Intermediate: natural everyday Japanese" },
];

export const SCENARIOS: { id: ScenarioId; label: string; emoji: string; brief: string }[] = [
  { id: "free", label: "Free talk", emoji: "💬", brief: "Casual conversation about the student's day, hobbies and interests." },
  { id: "self-intro", label: "Self-introduction", emoji: "🙇", brief: "Help the student practise 自己紹介: name, country, job/school, hobbies, よろしくお願いします." },
  { id: "restaurant", label: "Ramen shop", emoji: "🍜", brief: "Roleplay: you are the staff at a ramen shop. The student is the customer ordering food and paying." },
  { id: "konbini", label: "Convenience store", emoji: "🏪", brief: "Roleplay: you are a konbini clerk. Practise buying items, bags, heating food, paying." },
  { id: "directions", label: "Asking directions", emoji: "🗺️", brief: "Roleplay: you are a passer-by near a train station. The student asks how to get somewhere." },
  { id: "weekend", label: "Weekend plans", emoji: "🎌", brief: "Talk about weekend plans and invitations (〜ませんか, 〜ましょう)." },
  { id: "grammar", label: "Ask Sakura", emoji: "📘", brief: "The student asks grammar, vocabulary or culture questions. Explain clearly in the tip, with Japanese example sentences in the japanese field." },
];

export function scenarioById(id: ScenarioId) {
  return SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0];
}

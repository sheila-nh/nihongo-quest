/**
 * Study questionnaires (docx chapter 20). The API-R is used in full and unchanged: 25 items, 5-point scale, items from
 * Ryu & Baylor (2005, Appendix A) with the seven revisions of Schroeder et al. (2018, Table 1); cite both papers.
 */

export type Question =
  | { id: string; type: "scale"; text: string; labels: string[] }
  | { id: string; type: "choice"; text: string; options: string[] }
  | { id: string; type: "number"; text: string; min: number; max: number }
  | { id: string; type: "open"; text: string };

export type Questionnaire = { kind: "background" | "apir" | "survey" | "check"; title: string; intro: string; questions: Question[] };

const AGREE5 = ["Strongly disagree", "Disagree", "Neither agree nor disagree", "Agree", "Strongly agree"];
const SATISFIED5 = ["Very dissatisfied", "Dissatisfied", "Neutral", "Satisfied", "Very satisfied"];

export const BACKGROUND: Questionnaire = {
  kind: "background",
  title: "About you",
  intro: "Three quick questions before we start.",
  questions: [
    { id: "age", type: "number", text: "How old are you?", min: 18, max: 99 },
    { id: "inJapan", type: "choice", text: "How long have you lived in Japan?", options: ["I don't live in Japan", "Less than 6 months", "6–12 months", "1–3 years", "More than 3 years"] },
    { id: "studied", type: "choice", text: "How long have you studied Japanese?", options: ["Never", "Less than 3 months", "3–12 months", "More than a year"] },
  ],
};

/** Agent Persona Instrument-Revised: factor and item number in the id (FL 10, C 5, H 5, E 5) */
const APIR_ITEMS: [string, string][] = [
  ["FL1", "The agent led me to think more deeply about the presentation."],
  ["FL2", "The agent made the instruction interesting."],
  ["FL3", "The agent encouraged me to reflect what I was learning."],
  ["FL4", "The agent kept my attention."],
  ["FL5", "The agent communicated the main ideas clearly."],
  ["FL6", "The agent helped me to concentrate on the presentation."],
  ["FL7", "The agent focused me on the relevant information."],
  ["FL8", "The agent helped me learn the material."],
  ["FL9", "The agent was good at teaching."],
  ["FL10", "The agent was easy to learn from."],
  ["C1", "The agent was knowledgeable."],
  ["C2", "The agent was intelligent."],
  ["C3", "The agent was useful."],
  ["C4", "The agent was helpful."],
  ["C5", "The agent was an effective teacher."],
  ["H1", "The agent has a personality."],
  ["H2", "The agent’s emotion was natural."],
  ["H3", "The agent was human-like."],
  ["H4", "The agent’s movement was natural."],
  ["H5", "The agent showed emotion."],
  ["E1", "The agent was engaging."],
  ["E2", "The agent was enthusiastic."],
  ["E3", "The agent was entertaining."],
  ["E4", "The agent was motivating."],
  ["E5", "The agent was easy to connect with."],
];

/** Attention check shown among the API-R items (not part of any factor score; the right answer is 4 = Agree) */
export const ATTENTION_ID = "ATTN";
export const ATTENTION_ANSWER = 4;

export const APIR: Questionnaire = {
  kind: "apir",
  title: "A few questions about Sakura",
  intro: "Think about Sakura in today's and recent lessons. In these sentences, “the agent” means Sakura and “the presentation” means the lesson. There are no right or wrong answers.",
  questions: [
    ...APIR_ITEMS.slice(0, 13).map(([id, text]) => ({ id, type: "scale" as const, text, labels: AGREE5 })),
    { id: ATTENTION_ID, type: "scale", text: "To check that you're reading each line, please choose “Agree” for this one.", labels: AGREE5 },
    ...APIR_ITEMS.slice(13).map(([id, text]) => ({ id, type: "scale" as const, text, labels: AGREE5 })),
  ],
};

/** Manipulation check after each practice day (days 1–4): did the participant notice which version of Sakura they had? */
export const CHECK: Questionnaire = {
  kind: "check",
  title: "One quick question",
  intro: "About today's lesson.",
  questions: [{ id: "look", type: "choice", text: "In today's lesson, how did Sakura look?", options: ["She moved and showed expressions", "She was a still picture", "I didn't notice"] }],
};

export const SURVEY: Questionnaire = {
  kind: "survey",
  title: "A few questions about the app",
  intro: "How did you like these parts of Nihongo Quest?",
  questions: [
    { id: "badges", type: "scale", text: "How satisfied were you with the badges and the badge pop-ups?", labels: SATISFIED5 },
    { id: "wardrobe", type: "scale", text: "How satisfied were you with Sakura's wardrobe (12 outfits, hairstyles, backgrounds and accessories you can unlock with badges)?", labels: SATISFIED5 },
    { id: "streak", type: "scale", text: "How satisfied were you with the day streak and the activity calendar?", labels: SATISFIED5 },
    { id: "roadmap", type: "scale", text: "How satisfied were you with your study plan and the Learn steps?", labels: SATISFIED5 },
    { id: "celebrations", type: "scale", text: "How satisfied were you with the celebrations (confetti, Sakura cheering)?", labels: SATISFIED5 },
    { id: "tapping", type: "scale", text: "How satisfied were you with tapping Sakura and her reactions?", labels: SATISFIED5 },
    { id: "motivating", type: "scale", text: "Overall, the game elements made me want to keep practising.", labels: AGREE5 },
    { id: "distracting", type: "scale", text: "Overall, the game elements distracted me from learning.", labels: AGREE5 },
    { id: "liked", type: "open", text: "Which feature did you like most, and why?" },
    { id: "change", type: "open", text: "What would you add or change?" },
  ],
};

export const QUESTIONNAIRES = { background: BACKGROUND, apir: APIR, survey: SURVEY, check: CHECK } as const;

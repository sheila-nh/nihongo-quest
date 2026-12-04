/**
 * Participant information and consent shown in the app (study mode, day 1). Kept short on purpose to avoid adding
 * load or worry. Source text: ~/Documents/Projects/Nihongo Quest/Participant-Information-and-Consent.md.
 * Fill in the bracketed parts before the study starts.
 */
export const STUDY_GIFT = "A thank-you of ¥1,000 (Japan, e.g. PayPay) or Rp 100,000 (Indonesia, e-wallet) after the last session. We'll ask by email how you'd like to receive it.";
export const STUDY_CONTACT = "Sheila Nurul Huda, Ibaraki University, 26nd303l@vc.ibaraki.ac.jp";

export const STUDY_INFO: { title: string; lines: string[] }[] = [
  { title: "What is this?", lines: ["We are testing two versions of a Japanese speaking app, Nihongo Quest. You will practise everyday Japanese with Sakura, a virtual tutor."] },
  {
    title: "What will I do?",
    lines: [
      "5 short online sessions, one a day for 5 days, about 15–25 minutes each (depending on how fast you answer), on your phone or computer.",
      "Practise a few Japanese phrases, answer some short questions, and say some sentences out loud.",
      "On the last day, a short chat with the researcher about your experience (about 10 minutes).",
      "The study closes on 15 December 2026: please join by 11 December and finish all 5 sessions by 15 December.",
    ],
  },
  {
    title: "Good to know",
    lines: [
      "You don't need to be good at Japanese. Mistakes are part of learning, and Sakura will help you.",
      "The tests are not marks for you. They show us how well the app teaches.",
      "If you miss a day, just continue the next day.",
      "We may send you a short email reminder if you haven't continued for a while.",
    ],
  },
  {
    title: "What do you collect?",
    lines: [
      "Your answers, short voice recordings of your test answers, how you use the app, and the final chat (audio). Sakura's voice and the recognition of your speech use ElevenLabs, and her replies use an AI language model; data are stored in a secure database (Neon).",
    ],
  },
  {
    title: "Your privacy",
    lines: [
      "You are identified only by a code, never by name, in our analysis.",
      "Voice recordings are deleted after scoring; the chat is deleted after it is written down.",
      "We only publish group results that cannot identify you.",
    ],
  },
  { title: "Your choice", lines: ["Taking part is voluntary.", "You can stop at any time, without giving a reason and without any problem."] },
  { title: "Thank you", lines: [STUDY_GIFT] },
  { title: "Questions?", lines: [STUDY_CONTACT] },
];

export const STUDY_CONSENT_ITEMS = [
  "I have read the information above and could ask questions.",
  "I agree that my answers, test recordings and the final chat are recorded and used as described.",
  "I understand that I can stop at any time.",
  "I am 18 or older.",
];

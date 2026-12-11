import type { TestItem } from "./studyTests";

/**
 * Learning test items for study plan 2 (from 11 Dec 2026: one starter pattern a day, for complete beginners).
 * One test per pattern: 5 speaking items (English situation + the noun → say the Japanese sentence, recorded) and
 * 3 listening items (hear a sentence, choose its meaning; the wrong options are the other study patterns with the same
 * noun, so the pattern itself has to be understood). Nouns avoid the lesson's own examples. Used for the pre-test,
 * the immediate post-test and the delayed test, shuffled, without feedback.
 */
export const STUDY_TESTS_V2: Record<number, TestItem[]> = {
  1: [
    { id: "v2s1-1", kind: "speak", pattern: "〜をください", situation: "At a café, ask for a coffee.", pieces: [{ ja: "コーヒー", romaji: "koohii" }], expected: "コーヒーをください。" },
    { id: "v2s1-2", kind: "speak", pattern: "〜をください", situation: "In a shop, point at an item and ask for this one.", pieces: [{ ja: "これ", romaji: "kore" }], expected: "これをください。" },
    { id: "v2s1-3", kind: "speak", pattern: "〜をください", situation: "At a restaurant, ask for the menu.", pieces: [{ ja: "メニュー", romaji: "menyuu" }], expected: "メニューをください。" },
    { id: "v2s1-4", kind: "speak", pattern: "〜をください", situation: "At the konbini, ask for a receipt.", pieces: [{ ja: "レシート", romaji: "reshiito" }], expected: "レシートをください。" },
    { id: "v2s1-5", kind: "speak", pattern: "〜をください", situation: "At a ramen shop, ask for chopsticks.", pieces: [{ ja: "お箸", romaji: "ohashi" }], expected: "お箸をください。" },
    { id: "v2s1-6", kind: "listen", pattern: "〜をください", audio: "お茶をください。", options: ["Tea, please.", "Do you have tea?", "Where is the tea?", "Is this tea?"], answer: 0 },
    { id: "v2s1-7", kind: "listen", pattern: "〜をください", audio: "地図をください。", options: ["Where is the map?", "A map, please.", "Is this a map?", "Do you have a map?"], answer: 1 },
    { id: "v2s1-8", kind: "listen", pattern: "〜をください", audio: "スプーンをください。", options: ["Do you have spoons?", "Is this a spoon?", "A spoon, please.", "Where are the spoons?"], answer: 2 },
  ],
  2: [
    { id: "v2s2-1", kind: "speak", pattern: "〜はありますか", situation: "In a clothes shop, ask if they have a smaller size.", pieces: [{ ja: "小さいサイズ", romaji: "chiisai saizu" }], expected: "小さいサイズはありますか。" },
    { id: "v2s2-2", kind: "speak", pattern: "〜はありますか", situation: "At the konbini, ask if they have umbrellas.", pieces: [{ ja: "傘", romaji: "kasa" }], expected: "傘はありますか。" },
    { id: "v2s2-3", kind: "speak", pattern: "〜はありますか", situation: "At a hotel, ask if they have Wi-Fi.", pieces: [{ ja: "ワイファイ", romaji: "waifai" }], expected: "ワイファイはありますか。" },
    { id: "v2s2-4", kind: "speak", pattern: "〜はありますか", situation: "At a pharmacy, ask if they have cold medicine.", pieces: [{ ja: "風邪薬", romaji: "kazegusuri" }], expected: "風邪薬はありますか。" },
    { id: "v2s2-5", kind: "speak", pattern: "〜はありますか", situation: "At an electronics shop, ask if they have phone chargers.", pieces: [{ ja: "充電器", romaji: "juudenki" }], expected: "充電器はありますか。" },
    { id: "v2s2-6", kind: "listen", pattern: "〜はありますか", audio: "電池はありますか。", options: ["Batteries, please.", "Do you have batteries?", "Where are the batteries?", "Are these batteries?"], answer: 1 },
    { id: "v2s2-7", kind: "listen", pattern: "〜はありますか", audio: "牛乳はありますか。", options: ["Where is the milk?", "Is this milk?", "Do you have milk?", "Milk, please."], answer: 2 },
    { id: "v2s2-8", kind: "listen", pattern: "〜はありますか", audio: "席はありますか。", options: ["Do you have a free seat?", "A seat, please.", "Where is my seat?", "Is this a seat?"], answer: 0 },
  ],
  3: [
    { id: "v2s3-1", kind: "speak", pattern: "〜はどこですか", situation: "Ask a passer-by where the station is.", pieces: [{ ja: "駅", romaji: "eki" }], expected: "駅はどこですか。" },
    { id: "v2s3-2", kind: "speak", pattern: "〜はどこですか", situation: "In a big station, ask where the exit is.", pieces: [{ ja: "出口", romaji: "deguchi" }], expected: "出口はどこですか。" },
    { id: "v2s3-3", kind: "speak", pattern: "〜はどこですか", situation: "At the station, ask where the ticket gate is.", pieces: [{ ja: "改札", romaji: "kaisatsu" }], expected: "改札はどこですか。" },
    { id: "v2s3-4", kind: "speak", pattern: "〜はどこですか", situation: "At a hospital, ask where reception is.", pieces: [{ ja: "受付", romaji: "uketsuke" }], expected: "受付はどこですか。" },
    { id: "v2s3-5", kind: "speak", pattern: "〜はどこですか", situation: "Ask where the nearest konbini is.", pieces: [{ ja: "コンビニ", romaji: "konbini" }], expected: "コンビニはどこですか。" },
    { id: "v2s3-6", kind: "listen", pattern: "〜はどこですか", audio: "バス停はどこですか。", options: ["Where is the bus stop?", "Is this the bus stop?", "Is there a bus stop?", "The bus stop, please."], answer: 0 },
    { id: "v2s3-7", kind: "listen", pattern: "〜はどこですか", audio: "郵便局はどこですか。", options: ["Is this the post office?", "Where is the post office?", "The post office, please.", "Is there a post office?"], answer: 1 },
    { id: "v2s3-8", kind: "listen", pattern: "〜はどこですか", audio: "エレベーターはどこですか。", options: ["Is there an elevator?", "The elevator, please.", "Where is the elevator?", "Is this the elevator?"], answer: 2 },
  ],
  4: [
    { id: "v2s4-1", kind: "speak", pattern: "〜でお願いします", situation: "At the till, say you'll pay in cash.", pieces: [{ ja: "現金", romaji: "genkin" }], expected: "現金でお願いします。" },
    { id: "v2s4-2", kind: "speak", pattern: "〜でお願いします", situation: "At a burger shop, say you want it to take away.", pieces: [{ ja: "持ち帰り", romaji: "mochikaeri" }], expected: "持ち帰りでお願いします。" },
    { id: "v2s4-3", kind: "speak", pattern: "〜でお願いします", situation: "At a café, choose the large size.", pieces: [{ ja: "Lサイズ", romaji: "eru saizu" }], expected: "Lサイズでお願いします。" },
    { id: "v2s4-4", kind: "speak", pattern: "〜でお願いします", situation: "At the station shop, say you'll pay with your Suica card.", pieces: [{ ja: "スイカ", romaji: "suika" }], expected: "スイカでお願いします。" },
    { id: "v2s4-5", kind: "speak", pattern: "〜でお願いします", situation: "Booking a train ticket, choose a window seat.", pieces: [{ ja: "窓側", romaji: "madogawa" }], expected: "窓側でお願いします。" },
    { id: "v2s4-6", kind: "listen", pattern: "〜でお願いします", audio: "ホットでお願いします。", options: ["Do you have hot drinks?", "Hot, please.", "Where are the hot drinks?", "Is this hot?"], answer: 1 },
    { id: "v2s4-7", kind: "listen", pattern: "〜でお願いします", audio: "Mサイズでお願いします。", options: ["Where is the M size?", "Is this an M size?", "M size, please.", "Do you have an M size?"], answer: 2 },
    { id: "v2s4-8", kind: "listen", pattern: "〜でお願いします", audio: "ペイペイでお願いします。", options: ["With PayPay, please.", "Do you take PayPay?", "Where is PayPay?", "Is this PayPay?"], answer: 0 },
  ],
};

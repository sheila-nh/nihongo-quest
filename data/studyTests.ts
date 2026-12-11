import { STUDY_TESTS_V2 } from "./studyTestsV2";

/**
 * Learning test items (docx 20.7 / 20.13), generated from docgen/test-items.json. One test per set: 6 speaking items
 * (English situation + given pieces → say the Japanese sentence, recorded) and 4 listening items (hear a sentence once,
 * choose its meaning). The same items are used for the pre-test, immediate post-test and delayed test, shuffled, without feedback.
 */
export type SpeakItem = { id: string; kind: "speak"; pattern: string; situation: string; pieces: { ja: string; romaji: string }[]; expected: string };
export type ListenItem = { id: string; kind: "listen"; pattern: string; audio: string; options: string[]; answer: number };
export type TestItem = SpeakItem | ListenItem;

export const STUDY_TESTS: Record<number, TestItem[]> = {
  1: [
    { id: "s1-1", kind: "speak", pattern: "〜てください", situation: "Ask a friend to read this.", pieces: [{"ja":"これ","romaji":"kore"},{"ja":"読んで","romaji":"yonde"}], expected: "これを読んでください。" },
    { id: "s1-2", kind: "speak", pattern: "〜てください", situation: "Ask the tour guide to speak slowly.", pieces: [{"ja":"ゆっくり","romaji":"yukkuri"},{"ja":"話して","romaji":"hanashite"}], expected: "ゆっくり話してください。" },
    { id: "s1-3", kind: "speak", pattern: "〜てください", situation: "Ask the staff to close the door.", pieces: [{"ja":"ドア","romaji":"doa"},{"ja":"閉めて","romaji":"shimete"}], expected: "ドアを閉めてください。" },
    { id: "s1-4", kind: "speak", pattern: "〜ないでください", situation: "Ask your friend not to be late.", pieces: [{"ja":"遅れない","romaji":"okurenai"}], expected: "遅れないでください。" },
    { id: "s1-5", kind: "speak", pattern: "〜ないでください", situation: "Ask your friend not to tell anyone.", pieces: [{"ja":"だれにも","romaji":"dare ni mo"},{"ja":"言わない","romaji":"iwanai"}], expected: "だれにも言わないでください。" },
    { id: "s1-6", kind: "speak", pattern: "〜ないでください", situation: "Tell a child not to swim here.", pieces: [{"ja":"ここで","romaji":"koko de"},{"ja":"泳がない","romaji":"oyoganai"}], expected: "ここで泳がないでください。" },
    { id: "s1-7", kind: "listen", pattern: "〜てください", audio: "駅まで歩いてください。", options: ["Please walk to the station.","Please don't walk to the station.","May I walk to the station?","I'll try walking to the station."], answer: 0 },
    { id: "s1-8", kind: "listen", pattern: "〜てください", audio: "次の電車に乗ってください。", options: ["May I take the next train?","Please take the next train.","Please don't take the next train.","I'll try taking the next train."], answer: 1 },
    { id: "s1-9", kind: "listen", pattern: "〜ないでください", audio: "ここで寝ないでください。", options: ["Please sleep here.","May I sleep here?","Please don't sleep here.","You don't have to sleep here."], answer: 2 },
    { id: "s1-10", kind: "listen", pattern: "〜ないでください", audio: "その本を買わないでください。", options: ["You don't have to buy that book.","May I buy that book?","Please buy that book.","Please don't buy that book."], answer: 3 },
  ],
  2: [
    { id: "s2-1", kind: "speak", pattern: "〜てもいいですか", situation: "Ask if you may read this book.", pieces: [{"ja":"この本","romaji":"kono hon"},{"ja":"読んで","romaji":"yonde"}], expected: "この本を読んでもいいですか。" },
    { id: "s2-2", kind: "speak", pattern: "〜てもいいですか", situation: "Ask your teacher if you may be absent tomorrow.", pieces: [{"ja":"明日","romaji":"ashita"},{"ja":"休んで","romaji":"yasunde"}], expected: "明日休んでもいいですか。" },
    { id: "s2-3", kind: "speak", pattern: "〜てもいいですか", situation: "Ask if you may speak in English.", pieces: [{"ja":"英語で","romaji":"eigo de"},{"ja":"話して","romaji":"hanashite"}], expected: "英語で話してもいいですか。" },
    { id: "s2-4", kind: "speak", pattern: "〜なくてもいいです", situation: "Tell a guest they don't have to buy a ticket.", pieces: [{"ja":"チケット","romaji":"chiketto"},{"ja":"買わない","romaji":"kawanai"}], expected: "チケットを買わなくてもいいです。" },
    { id: "s2-5", kind: "speak", pattern: "〜なくてもいいです", situation: "Tell your coworker they don't have to close the window.", pieces: [{"ja":"窓","romaji":"mado"},{"ja":"閉めない","romaji":"shimenai"}], expected: "窓を閉めなくてもいいです。" },
    { id: "s2-6", kind: "speak", pattern: "〜なくてもいいです", situation: "Tell a friend they don't have to say anything.", pieces: [{"ja":"何も","romaji":"nani mo"},{"ja":"言わない","romaji":"iwanai"}], expected: "何も言わなくてもいいです。" },
    { id: "s2-7", kind: "listen", pattern: "〜てもいいですか", audio: "ここで泳いでもいいですか。", options: ["May I swim here?","Please swim here.","You don't have to swim here.","You'd better not swim here."], answer: 0 },
    { id: "s2-8", kind: "listen", pattern: "〜てもいいですか", audio: "自転車に乗ってもいいですか。", options: ["Please ride the bicycle.","May I ride the bicycle?","You don't have to ride the bicycle.","I'll try riding the bicycle."], answer: 1 },
    { id: "s2-9", kind: "listen", pattern: "〜なくてもいいです", audio: "明日は働かなくてもいいです。", options: ["I have to work tomorrow.","Please don't work tomorrow.","You don't have to work tomorrow.","May I work tomorrow?"], answer: 2 },
    { id: "s2-10", kind: "listen", pattern: "〜なくてもいいです", audio: "そんなに歩かなくてもいいです。", options: ["Please don't walk that far.","You'd better not walk that far.","I have to walk that far.","You don't have to walk that far."], answer: 3 },
  ],
  3: [
    { id: "s3-1", kind: "speak", pattern: "〜てみます", situation: "Say you'll try reading a Japanese newspaper.", pieces: [{"ja":"日本語の新聞","romaji":"nihongo no shinbun"},{"ja":"読んで","romaji":"yonde"}], expected: "日本語の新聞を読んでみます。" },
    { id: "s3-2", kind: "speak", pattern: "〜てみます", situation: "Say you'll try speaking in Japanese.", pieces: [{"ja":"日本語で","romaji":"nihongo de"},{"ja":"話して","romaji":"hanashite"}], expected: "日本語で話してみます。" },
    { id: "s3-3", kind: "speak", pattern: "〜てみます", situation: "Say you'll try riding a bicycle.", pieces: [{"ja":"自転車","romaji":"jitensha"},{"ja":"乗って","romaji":"notte"}], expected: "自転車に乗ってみます。" },
    { id: "s3-4", kind: "speak", pattern: "〜ないほうがいいです", situation: "Advise a friend not to go to bed late.", pieces: [{"ja":"遅く","romaji":"osoku"},{"ja":"寝ない","romaji":"nenai"}], expected: "遅く寝ないほうがいいです。" },
    { id: "s3-5", kind: "speak", pattern: "〜ないほうがいいです", situation: "Advise a friend not to walk alone at night.", pieces: [{"ja":"夜","romaji":"yoru"},{"ja":"一人で","romaji":"hitori de"},{"ja":"歩かない","romaji":"arukanai"}], expected: "夜、一人で歩かないほうがいいです。" },
    { id: "s3-6", kind: "speak", pattern: "〜ないほうがいいです", situation: "Advise a friend not to swim in the sea today.", pieces: [{"ja":"今日","romaji":"kyou"},{"ja":"海で","romaji":"umi de"},{"ja":"泳がない","romaji":"oyoganai"}], expected: "今日は海で泳がないほうがいいです。" },
    { id: "s3-7", kind: "listen", pattern: "〜てみます", audio: "ここで働いてみます。", options: ["I'll try working here.","Please work here.","May I work here?","You'd better not work here."], answer: 0 },
    { id: "s3-8", kind: "listen", pattern: "〜てみます", audio: "一度会ってみます。", options: ["Please meet them once.","I'll try meeting them once.","I have to meet them once.","You'd better not meet them."], answer: 1 },
    { id: "s3-9", kind: "listen", pattern: "〜ないほうがいいです", audio: "その店で買わないほうがいいです。", options: ["Please don't buy at that shop.","You don't have to buy at that shop.","You'd better not buy at that shop.","I'll try buying at that shop."], answer: 2 },
    { id: "s3-10", kind: "listen", pattern: "〜ないほうがいいです", audio: "明日は休まないほうがいいです。", options: ["You don't have to take tomorrow off.","I'll try taking tomorrow off.","I have to take tomorrow off.","You'd better not take tomorrow off."], answer: 3 },
  ],
  4: [
    { id: "s4-1", kind: "speak", pattern: "〜てから", situation: "Say you'll go to bed after reading a book.", pieces: [{"ja":"本","romaji":"hon"},{"ja":"読んで","romaji":"yonde"},{"ja":"寝ます","romaji":"nemasu"}], expected: "本を読んでから、寝ます。" },
    { id: "s4-2", kind: "speak", pattern: "〜てから", situation: "Say you'll go home after meeting your friend.", pieces: [{"ja":"友達","romaji":"tomodachi"},{"ja":"会って","romaji":"atte"},{"ja":"帰ります","romaji":"kaerimasu"}], expected: "友達に会ってから、帰ります。" },
    { id: "s4-3", kind: "speak", pattern: "〜てから", situation: "Say you'll buy a bicycle after moving.", pieces: [{"ja":"引っ越して","romaji":"hikkoshite"},{"ja":"自転車","romaji":"jitensha"},{"ja":"買います","romaji":"kaimasu"}], expected: "引っ越してから、自転車を買います。" },
    { id: "s4-4", kind: "speak", pattern: "〜ないといけない", situation: "Say you have to work tomorrow.", pieces: [{"ja":"明日","romaji":"ashita"},{"ja":"働かない","romaji":"hatarakanai"}], expected: "明日は働かないといけません。" },
    { id: "s4-5", kind: "speak", pattern: "〜ないといけない", situation: "Say you have to buy a present by Friday.", pieces: [{"ja":"金曜日までに","romaji":"kin'youbi made ni"},{"ja":"プレゼント","romaji":"purezento"},{"ja":"買わない","romaji":"kawanai"}], expected: "金曜日までにプレゼントを買わないといけません。" },
    { id: "s4-6", kind: "speak", pattern: "〜ないといけない", situation: "Say you have to give a presentation next week.", pieces: [{"ja":"来週","romaji":"raishuu"},{"ja":"発表しない","romaji":"happyou shinai"}], expected: "来週、発表しないといけません。" },
    { id: "s4-7", kind: "listen", pattern: "〜てから", audio: "泳いでから、休みます。", options: ["After swimming, I'll rest.","Before swimming, I'll rest.","I have to rest after swimming.","I'll try swimming, then rest."], answer: 0 },
    { id: "s4-8", kind: "listen", pattern: "〜てから", audio: "駅まで歩いてから、電車に乗ります。", options: ["Please walk to the station, then take the train.","After walking to the station, I'll take the train.","I have to walk to the station before the train.","I'll try walking to the station."], answer: 1 },
    { id: "s4-9", kind: "listen", pattern: "〜ないといけない", audio: "明日は早く寝ないといけません。", options: ["I don't have to go to bed early tomorrow.","Please don't go to bed early tomorrow.","I have to go to bed early tomorrow.","You'd better not go to bed early tomorrow."], answer: 2 },
    { id: "s4-10", kind: "listen", pattern: "〜ないといけない", audio: "先生と話さないといけません。", options: ["I don't have to talk to the teacher.","Please don't talk to the teacher.","You'd better not talk to the teacher.","I have to talk to the teacher."], answer: 3 },
  ],
};

/** A set's items in a plan (1 = the original 10-item tests, 2 = the 8-item starter-pattern tests, 3 = plan 1 cut to the set's first pattern) */
export const testsFor = (protocol: number, set: number): TestItem[] => {
  if (protocol === 2) return STUDY_TESTS_V2[set] ?? [];
  const items = STUDY_TESTS[set] ?? [];
  return protocol === 3 ? items.filter((i) => i.pattern === items[0]?.pattern) : items;
};

/**
 * The items of a set in the final check: plan-1 sets (10 items, two patterns) use 6 — for each pattern its first two
 * speaking items and first listening item — so the final check stays short for people with several old-plan days;
 * plan-2 and plan-3 sets use all their items
 */
export const finalCheckItems = (protocol: number, set: number): TestItem[] => {
  const items = testsFor(protocol, set);
  if (protocol !== 1) return items;
  const patterns = [...new Set(items.map((i) => i.pattern))];
  return patterns.flatMap((p) => [...items.filter((i) => i.pattern === p && i.kind === "speak").slice(0, 2), ...items.filter((i) => i.pattern === p && i.kind === "listen").slice(0, 1)]);
};

/** Every item of both plans (ids are unique: s1-1… and v2s1-1…) */
export const ALL_TEST_ITEMS: TestItem[] = [...Object.values(STUDY_TESTS).flat(), ...Object.values(STUDY_TESTS_V2).flat()];

export const testItem = (id: string): TestItem | undefined => ALL_TEST_ITEMS.find((i) => i.id === id);

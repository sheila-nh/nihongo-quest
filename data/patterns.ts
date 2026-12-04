/**
 * Yasashii Phrase — seed content.
 *
 * Template placeholders (filled from data/verbs.ts):
 *   {noun} {dict} {masu} {te} {nai} {naiStem} {ta} {pot} {potStem} {vol} {ba} {cha} {chau}
 *   {ta2} = た-form of a second verb (for 〜たり〜たり)
 * `cue`: English drill prompt; "~" is replaced by the verb/noun meaning.
 */
export type PatternSeed = {
  slug: string;
  level: number;
  form: "noun" | "masu" | "te" | "nai" | "ta" | "dict" | "pot" | "vol" | "ba";
  title: string;
  /** Short friendly name shown in the pattern picker, e.g. "Asking for things" */
  alias: string;
  meaning: string;
  cue: string;
  note: string;
  polite: string;
  casual: string;
  items: string[];
  examples: { polite: string; casual: string; english: string }[];
};

export const PATTERNS: PatternSeed[] = [
  // ───────── Level 0 · Starter ─────────
  {
    slug: "wo-kudasai", level: 0, form: "noun", title: "〜をください",
    alias: "Asking for things",
    meaning: "~, please (asking for something)", cue: "~, please.",
    note: "Point at it and say it — works in shops, restaurants and stations.",
    polite: "{noun}をください", casual: "{noun}、お願い",
    items: ["水", "お茶", "袋", "レシート", "メニュー", "お箸"],
    examples: [
      { polite: "水をください。", casual: "水、お願い。", english: "Water, please." },
      { polite: "袋をください。", casual: "袋、お願い。", english: "A bag, please." },
    ],
  },
  {
    slug: "wa-arimasu-ka", level: 0, form: "noun", title: "〜はありますか",
    alias: "Do you have…?",
    meaning: "Do you have ~? / Is there ~?", cue: "Do you have ~?",
    note: "Ask for anything you need, with a rising tone at the end.",
    polite: "{noun}はありますか", casual: "{noun}ある？",
    items: ["英語のメニュー", "充電器", "傘", "薬", "ATM"],
    examples: [
      { polite: "英語のメニューはありますか。", casual: "英語のメニューある？", english: "Do you have an English menu?" },
      { polite: "この近くにATMはありますか。", casual: "この近くにATMある？", english: "Is there an ATM near here?" },
    ],
  },
  {
    slug: "wa-doko", level: 0, form: "noun", title: "〜はどこですか",
    alias: "Where is…?",
    meaning: "Where is ~?", cue: "Where is ~?",
    note: "Start with すみません (excuse me) to get someone's attention.",
    polite: "{noun}はどこですか", casual: "{noun}どこ？",
    items: ["トイレ", "駅", "出口", "市役所", "郵便局", "交番", "病院"],
    examples: [
      { polite: "すみません、トイレはどこですか。", casual: "ねえ、トイレどこ？", english: "Excuse me, where is the toilet?" },
      { polite: "市役所はどこですか。", casual: "市役所どこ？", english: "Where is the city hall?" },
    ],
  },
  {
    slug: "de-onegai", level: 0, form: "noun", title: "〜でお願いします",
    alias: "Choosing an option",
    meaning: "~, please (choosing how you want it)", cue: "(I'd like it) ~, please.",
    note: "Use it to choose payment, language or options: カードで (by card), 英語で (in English).",
    polite: "{noun}でお願いします", casual: "{noun}でお願い",
    items: ["カード", "現金", "英語", "袋なし", "持ち帰り"],
    examples: [
      { polite: "カードでお願いします。", casual: "カードでお願い。", english: "By card, please." },
      { polite: "英語でお願いします。", casual: "英語でお願い。", english: "In English, please." },
    ],
  },
  {
    slug: "ga-wakarimasen", level: 0, form: "noun", title: "〜がわかりません",
    alias: "I don't understand",
    meaning: "I don't understand ~ / I don't know ~", cue: "I don't understand ~.",
    note: "A life-saver. すみません、日本語がわかりません — people will usually switch to simple words or gestures.",
    polite: "{noun}がわかりません", casual: "{noun}がわからない",
    items: ["日本語", "漢字", "意味", "住所", "道"],
    examples: [
      { polite: "すみません、日本語がわかりません。", casual: "ごめん、日本語がわからない。", english: "Sorry, I don't understand Japanese." },
      { polite: "この漢字の意味がわかりません。", casual: "この漢字の意味がわからない。", english: "I don't understand what this kanji means." },
    ],
  },

  // ───────── Level 1 · ます-stem ─────────
  {
    slug: "masu", level: 1, form: "masu", title: "〜ます / 〜ません",
    alias: "Everyday verbs (do / don't)",
    meaning: "I ~ / I will ~ (and the negative: I don't ~)", cue: "I will ~.",
    note: "Say what you do every day, or with the negative what you don't do.",
    polite: "{masu}ます", casual: "{dict}",
    items: ["行く", "食べる", "飲む", "帰る", "勉強する", "払う"],
    examples: [
      { polite: "明日、大学に行きます。", casual: "明日、大学に行く。", english: "I'll go to the university tomorrow." },
      { polite: "お酒は飲みません。", casual: "お酒は飲まない。", english: "I don't drink alcohol." },
    ],
  },
  {
    slug: "mashita", level: 1, form: "masu", title: "〜ました",
    alias: "Saying what you did",
    meaning: "I ~ (past: I did it)", cue: "I did it already: ~.",
    note: "Past tense: say what you did, or with the negative past what you didn't do.",
    polite: "{masu}ました", casual: "{ta}",
    items: ["食べる", "行く", "見る", "買う", "払う", "予約する"],
    examples: [
      { polite: "昨日、ラーメンを食べました。", casual: "昨日、ラーメン食べた。", english: "I ate ramen yesterday." },
      { polite: "もう払いました。", casual: "もう払った。", english: "I've already paid." },
    ],
  },
  {
    slug: "tai", level: 1, form: "masu", title: "〜たいです",
    alias: "I want to…",
    meaning: "I want to ~", cue: "I want to ~.",
    note: "Stem + たい = want to. Negative: 〜たくない (I don't want to).",
    polite: "{masu}たいです", casual: "{masu}たい",
    items: ["行く", "食べる", "買う", "休む", "話す", "予約する"],
    examples: [
      { polite: "富士山に行きたいです。", casual: "富士山に行きたい。", english: "I want to go to Mt. Fuji." },
      { polite: "日本語をもっと話したいです。", casual: "日本語をもっと話したい。", english: "I want to speak more Japanese." },
    ],
  },
  {
    slug: "masen-ka", level: 1, form: "masu", title: "〜ませんか",
    alias: "Inviting someone",
    meaning: "Would you like to ~ (with me)? — invitation", cue: "Would you like to ~ together?",
    note: "A soft, friendly invitation, with a rising tone: Shall we…? / Wanna…?",
    polite: "{masu}ませんか", casual: "{nai}？",
    items: ["行く", "食べる", "飲む", "見る", "勉強する"],
    examples: [
      { polite: "一緒に昼ご飯を食べませんか。", casual: "一緒に昼ご飯食べない？", english: "Would you like to have lunch together?" },
      { polite: "週末、映画を見ませんか。", casual: "週末、映画見ない？", english: "Shall we watch a movie this weekend?" },
    ],
  },
  {
    slug: "mashou", level: 1, form: "masu", title: "〜ましょう",
    alias: "Let's…",
    meaning: "Let's ~", cue: "Let's ~!",
    note: "Suggest doing something together: Let's…!",
    polite: "{masu}ましょう", casual: "{vol}",
    items: ["行く", "食べる", "帰る", "始める", "休む", "撮る"],
    examples: [
      { polite: "そろそろ帰りましょう。", casual: "そろそろ帰ろう。", english: "Let's head home soon." },
      { polite: "一緒に写真を撮りましょう。", casual: "一緒に写真撮ろう。", english: "Let's take a photo together." },
    ],
  },
  {
    slug: "kata", level: 1, form: "masu", title: "〜方（かた）",
    alias: "How to…",
    meaning: "how to ~", cue: "Please tell me how to ~.",
    note: "Stem + 方 turns a verb into 'the way of doing it': 使い方 = how to use, 行き方 = how to get there.",
    polite: "{masu}方を教えてください", casual: "{masu}方、教えて",
    items: ["使う", "行く", "払う", "読む", "書く", "捨てる"],
    examples: [
      { polite: "この機械の使い方を教えてください。", casual: "この機械の使い方、教えて。", english: "Please show me how to use this machine." },
      { polite: "駅までの行き方を教えてください。", casual: "駅までの行き方、教えて。", english: "Please tell me how to get to the station." },
    ],
  },
  {
    slug: "ni-iku", level: 1, form: "masu", title: "〜に行きます",
    alias: "Going out to do something",
    meaning: "go (somewhere) to ~", cue: "I'm going out to ~.",
    note: "Stem + に行く = go in order to do something.",
    polite: "{masu}に行きます", casual: "{masu}に行く",
    items: ["買う", "食べる", "飲む", "見る", "泳ぐ"],
    examples: [
      { polite: "コンビニに飲み物を買いに行きます。", casual: "コンビニに飲み物買いに行く。", english: "I'm going to the konbini to buy a drink." },
      { polite: "友達と飲みに行きます。", casual: "友達と飲みに行く。", english: "I'm going out drinking with friends." },
    ],
  },
  {
    slug: "sugiru", level: 1, form: "masu", title: "〜すぎました",
    alias: "Too much!",
    meaning: "I ~ too much (I overdid it)", cue: "I overdid it — ~ too much.",
    note: "Stem + すぎる = too much. Very common after a party or a big dinner.",
    polite: "{masu}すぎました", casual: "{masu}すぎた",
    items: ["食べる", "飲む", "寝る", "歩く", "買う", "働く"],
    examples: [
      { polite: "昨日は飲みすぎました。", casual: "昨日は飲みすぎた。", english: "I drank too much yesterday." },
      { polite: "食べすぎました。お腹がいっぱいです。", casual: "食べすぎた。お腹いっぱい。", english: "I ate too much. I'm full." },
    ],
  },
  {
    slug: "sou", level: 1, form: "masu", title: "〜そうです",
    alias: "Looks like it will…",
    meaning: "It looks like it's going to ~", cue: "It looks like it's going to ~.",
    note: "Stem + そう = looks like it's about to happen. With adjectives: おいしそう！(looks delicious!)",
    polite: "{masu}そうです", casual: "{masu}そう",
    items: ["降る", "始まる", "遅れる", "落ちる"],
    examples: [
      { polite: "雨が降りそうです。", casual: "雨、降りそう。", english: "It looks like it's going to rain." },
      { polite: "電車が遅れそうです。", casual: "電車、遅れそう。", english: "It looks like the train will be late." },
    ],
  },

  // ───────── Level 2 · て-form ─────────
  {
    slug: "te-kudasai", level: 2, form: "te", title: "〜てください",
    alias: "Please do…",
    meaning: "Please ~", cue: "Please ~.",
    note: "The basic way to ask someone to do something.",
    polite: "{te}ください", casual: "{te}",
    items: ["書く", "待つ", "見る", "教える", "送る", "手伝う"],
    examples: [
      { polite: "ここに名前を書いてください。", casual: "ここに名前書いて。", english: "Please write your name here." },
      { polite: "ちょっと待ってください。", casual: "ちょっと待って。", english: "Please wait a moment." },
    ],
  },
  {
    slug: "te-mo-ii", level: 2, form: "te", title: "〜てもいいですか",
    alias: "Asking permission",
    meaning: "May I ~?", cue: "May I ~?",
    note: "Ask for permission. Answer: いいですよ (sure) or ちょっと… (that's a bit… = no).",
    polite: "{te}もいいですか", casual: "{te}もいい？",
    items: ["座る", "使う", "撮る", "入る", "見る", "帰る"],
    examples: [
      { polite: "ここに座ってもいいですか。", casual: "ここ座ってもいい？", english: "May I sit here?" },
      { polite: "写真を撮ってもいいですか。", casual: "写真撮ってもいい？", english: "May I take a photo?" },
    ],
  },
  {
    slug: "te-itadakemasen-ka", level: 2, form: "te", title: "〜ていただけませんか",
    alias: "Polite request",
    meaning: "Could you please ~?", cue: "Could you please ~?",
    note: "A soft way to ask: could you…? The polite one is great at city hall, the clinic or the lab office.",
    polite: "{te}いただけませんか", casual: "{te}くれる？",
    items: ["教える", "手伝う", "書く", "待つ", "送る", "話す"],
    examples: [
      { polite: "もう少しゆっくり話していただけませんか。", casual: "もうちょっとゆっくり話してくれる？", english: "Could you please speak a little more slowly?" },
      { polite: "この書類の書き方を教えていただけませんか。", casual: "この書類の書き方、教えてくれる？", english: "Could you please show me how to fill in this form?" },
    ],
  },
  {
    slug: "te-imasu", level: 2, form: "te", title: "〜ています",
    alias: "Doing it now",
    meaning: "I'm ~ing / I (currently) ~", cue: "I'm currently doing it: ~.",
    note: "An action in progress (I'm eating) or an ongoing state (I live in…).",
    polite: "{te}います", casual: "{te}る",
    items: ["住む", "勉強する", "働く", "待つ", "使う"],
    examples: [
      { polite: "京都に住んでいます。", casual: "京都に住んでる。", english: "I live in Kyoto." },
      { polite: "大学で研究をしています。", casual: "大学で研究してる。", english: "I'm doing research at the university." },
    ],
  },
  {
    slug: "te-wa-ikemasen", level: 2, form: "te", title: "〜てはいけません",
    alias: "Not allowed",
    meaning: "You must not ~", cue: "You must not ~.",
    note: "You'll hear it about rules — garbage, smoking, photos.",
    polite: "{te}はいけません", casual: "{cha}だめ",
    items: ["捨てる", "撮る", "触る", "入る", "使う", "吸う"],
    examples: [
      { polite: "ここでタバコを吸ってはいけません。", casual: "ここでタバコ吸っちゃだめ。", english: "You must not smoke here." },
      { polite: "ここにゴミを捨ててはいけません。", casual: "ここにゴミ捨てちゃだめ。", english: "You must not throw garbage here." },
    ],
  },
  {
    slug: "te-kara", level: 2, form: "te", title: "〜てから",
    alias: "After doing…",
    meaning: "After ~ing, … (then the next action)", cue: "After I ~, …",
    note: "て-form + から = after doing. Then say what comes next.",
    polite: "{te}から", casual: "{te}から",
    items: ["食べる", "帰る", "終わる", "見る", "払う", "着く"],
    examples: [
      { polite: "授業が終わってから、図書館に行きます。", casual: "授業終わってから、図書館行く。", english: "After class, I'll go to the library." },
      { polite: "家に帰ってから、電話します。", casual: "家に帰ってから、電話する。", english: "I'll call you after I get home." },
    ],
  },
  {
    slug: "te-miru", level: 2, form: "te", title: "〜てみます",
    alias: "Giving it a try",
    meaning: "I'll try ~ing (and see)", cue: "I'll give it a try — ~.",
    note: "て-form + みる = try doing something to see how it is.",
    polite: "{te}みます", casual: "{te}みる",
    items: ["食べる", "飲む", "使う", "行く", "作る", "聞く"],
    examples: [
      { polite: "納豆を食べてみます。", casual: "納豆食べてみる。", english: "I'll try natto." },
      { polite: "駅員さんに聞いてみます。", casual: "駅員さんに聞いてみる。", english: "I'll try asking the station staff." },
    ],
  },
  {
    slug: "chau", level: 2, form: "te", title: "〜ちゃった",
    alias: "Oops! (by accident)",
    meaning: "Oops, I ~ (by accident / with regret)", cue: "Oops — I ~ (by accident).",
    note: "Shows it happened by accident, or that you regret it.",
    polite: "{te}しまいました", casual: "{chau}",
    items: ["忘れる", "寝る", "落とす", "食べる", "間違える"],
    examples: [
      { polite: "傘を忘れてしまいました。", casual: "傘、忘れちゃった。", english: "Oops, I forgot my umbrella." },
      { polite: "財布を落としてしまいました。", casual: "財布落としちゃった。", english: "I lost my wallet." },
    ],
  },

  // ───────── Level 3 · ない-form ─────────
  {
    slug: "naide-kudasai", level: 3, form: "nai", title: "〜ないでください",
    alias: "Please don't…",
    meaning: "Please don't ~", cue: "Please don't ~.",
    note: "ない-form + で… = please don't.",
    polite: "{nai}でください", casual: "{nai}で",
    items: ["触る", "撮る", "忘れる", "捨てる", "入る", "心配する"],
    examples: [
      { polite: "心配しないでください。", casual: "心配しないで。", english: "Please don't worry." },
      { polite: "ここに自転車を止めないでください。", casual: "ここに自転車止めないで。", english: "Please don't park your bike here." },
    ],
  },
  {
    slug: "nai-to-ikenai", level: 3, form: "nai", title: "〜ないといけない",
    alias: "I have to…",
    meaning: "I have to ~", cue: "I have to ~.",
    note: "Something you have to do. Formal writing uses 〜なければなりません.",
    polite: "{naiStem}ないといけません", casual: "{naiStem}なきゃ",
    items: ["行く", "帰る", "払う", "出す", "予約する", "勉強する", "起きる"],
    examples: [
      { polite: "明日までにレポートを出さないといけません。", casual: "明日までにレポート出さなきゃ。", english: "I have to submit my report by tomorrow." },
      { polite: "もう帰らないといけません。", casual: "もう帰らなきゃ。", english: "I have to go home now." },
    ],
  },
  {
    slug: "nakute-mo-ii", level: 3, form: "nai", title: "〜なくてもいいです",
    alias: "No need to…",
    meaning: "You don't have to ~", cue: "You don't have to ~.",
    note: "ない → なくてもいい = it's OK not to. As a question: Is it OK if I don't…?",
    polite: "{naiStem}なくてもいいです", casual: "{naiStem}なくてもいい",
    items: ["払う", "行く", "予約する", "待つ", "書く", "持つ"],
    examples: [
      { polite: "予約しなくてもいいです。", casual: "予約しなくてもいい。", english: "You don't need a reservation." },
      { polite: "今日は払わなくてもいいです。", casual: "今日は払わなくてもいい。", english: "You don't have to pay today." },
    ],
  },

  {
    slug: "nai-hou-ga-ii", level: 3, form: "nai", title: "〜ないほうがいいです",
    alias: "Better not to…",
    meaning: "You'd better not ~", cue: "You'd better not ~.",
    note: "Advice about what not to do. It pairs with 〜たほうがいい (you'd better do it).",
    polite: "{nai}ほうがいいです", casual: "{nai}ほうがいいよ",
    items: ["食べる", "飲む", "吸う", "出かける", "触る", "運転する"],
    examples: [
      { polite: "夜遅く食べないほうがいいです。", casual: "夜遅く食べないほうがいいよ。", english: "You'd better not eat late at night." },
      { polite: "今日は運転しないほうがいいです。", casual: "今日は運転しないほうがいいよ。", english: "You'd better not drive today." },
    ],
  },
  {
    slug: "naide-kita", level: 3, form: "nai", title: "〜ないで来ました",
    alias: "Without doing…",
    meaning: "I came without ~ing", cue: "I came without ~ing.",
    note: "ない-form + で = without doing. Here with 来ました (came), but any verb can follow: 食べないで寝た (went to bed without eating).",
    polite: "{nai}で来ました", casual: "{nai}で来た",
    items: ["食べる", "持つ", "予約する", "使う", "寝る", "言う"],
    examples: [
      { polite: "朝ご飯を食べないで来ました。", casual: "朝ご飯、食べないで来た。", english: "I came without eating breakfast." },
      { polite: "傘を持たないで来ました。", casual: "傘、持たないで来た。", english: "I came without an umbrella." },
    ],
  },

  // ───────── Level 4 · た-form ─────────
  {
    slug: "ta-koto-ga-aru", level: 4, form: "ta", title: "〜たことがあります",
    alias: "Have you ever…? (experience)",
    meaning: "I have ~ before (experience)", cue: "I have done it before — ~.",
    note: "Talk about experiences. As a question: Have you ever…?",
    polite: "{ta}ことがあります", casual: "{ta}ことある",
    items: ["行く", "食べる", "見る", "乗る", "飲む", "泳ぐ"],
    examples: [
      { polite: "北海道に行ったことがあります。", casual: "北海道行ったことある。", english: "I've been to Hokkaido." },
      { polite: "すしを食べたことがありますか。", casual: "すし食べたことある？", english: "Have you ever eaten sushi?" },
    ],
  },
  {
    slug: "ta-hou-ga-ii", level: 4, form: "ta", title: "〜たほうがいいです",
    alias: "Giving advice",
    meaning: "You should ~ / You'd better ~", cue: "You should ~.",
    note: "Give advice. Add よ at the end to sound friendly.",
    polite: "{ta}ほうがいいです", casual: "{ta}ほうがいいよ",
    items: ["休む", "行く", "予約する", "寝る", "持つ", "聞く"],
    examples: [
      { polite: "病院に行ったほうがいいですよ。", casual: "病院行ったほうがいいよ。", english: "You should go to the hospital." },
      { polite: "早めに予約したほうがいいです。", casual: "早めに予約したほうがいいよ。", english: "You'd better book early." },
    ],
  },
  {
    slug: "tara", level: 4, form: "ta", title: "〜たら",
    alias: "When / if…",
    meaning: "When / If ~, … (then)", cue: "When I ~, …",
    note: "た-form + ら = when/if. Then say what will happen.",
    polite: "{ta}ら", casual: "{ta}ら",
    items: ["着く", "終わる", "帰る", "降る", "行く"],
    examples: [
      { polite: "駅に着いたら、電話します。", casual: "駅着いたら、電話する。", english: "When I get to the station, I'll call you." },
      { polite: "雨が降ったら、家にいます。", casual: "雨降ったら、家にいる。", english: "If it rains, I'll stay home." },
    ],
  },
  {
    slug: "tari", level: 4, form: "ta", title: "〜たり〜たりします",
    alias: "Listing activities",
    meaning: "I do things like ~ and … (examples of activities)", cue: "I do things like ~ and ~.",
    note: "Give a couple of examples of what you do, without listing everything.",
    polite: "{ta}り、{ta2}りします", casual: "{ta}り、{ta2}りする",
    items: ["見る", "読む", "寝る", "買う", "歩く", "作る", "勉強する"],
    examples: [
      { polite: "週末は映画を見たり、料理を作ったりします。", casual: "週末は映画見たり、料理作ったりする。", english: "On weekends I watch movies, cook, and so on." },
      { polite: "休みの日は寝たり、散歩したりします。", casual: "休みの日は寝たり、散歩したりする。", english: "On my day off I sleep, take walks, that kind of thing." },
    ],
  },
  {
    slug: "ta-bakari", level: 4, form: "ta", title: "〜たばかりです",
    alias: "Just did it",
    meaning: "I just ~ (very recently)", cue: "I just ~ (very recently).",
    note: "Perfect for newcomers: I just came to Japan.",
    polite: "{ta}ばかりです", casual: "{ta}ばかり",
    items: ["着く", "引っ越す", "始める", "食べる", "起きる"],
    examples: [
      { polite: "先月、日本に来たばかりです。", casual: "先月、日本に来たばかり。", english: "I just came to Japan last month." },
      { polite: "さっき起きたばかりです。", casual: "さっき起きたばかり。", english: "I just woke up." },
    ],
  },
  {
    slug: "takke", level: 4, form: "ta", title: "〜たっけ？",
    alias: "Did I…? (memory check)",
    meaning: "Did I ~? / What was it again? (checking your memory)", cue: "Did I ~? (I can't remember)",
    note: "Use it when you're trying to remember something.",
    polite: "{masu}ましたっけ", casual: "{ta}っけ",
    items: ["閉める", "払う", "言う", "送る", "予約する", "出す"],
    examples: [
      { polite: "鍵を閉めましたっけ。", casual: "鍵、閉めたっけ？", english: "Did I lock the door?" },
      { polite: "会議は何時でしたっけ。", casual: "会議って何時だったっけ？", english: "What time was the meeting again?" },
    ],
  },

  // ───────── Level 5 · Dictionary form ─────────
  {
    slug: "koto-ga-dekiru", level: 5, form: "dict", title: "〜ことができます",
    alias: "I can…",
    meaning: "I can ~ / It's possible to ~", cue: "I can ~.",
    note: "Dictionary form + ことができる = can. (The shorter can-form is in Level 6.)",
    polite: "{dict}ことができます", casual: "{dict}ことができる",
    items: ["話す", "泳ぐ", "運転する", "読む", "使う", "払う"],
    examples: [
      { polite: "カードで払うことができますか。", casual: "カードで払うことできる？", english: "Can I pay by card?" },
      { polite: "少し日本語を話すことができます。", casual: "ちょっと日本語話すことができる。", english: "I can speak a little Japanese." },
    ],
  },
  {
    slug: "tsumori", level: 5, form: "dict", title: "〜つもりです",
    alias: "My intention",
    meaning: "I intend to ~ (my plan)", cue: "I intend to ~.",
    note: "Your personal intention. Not going to: 〜ないつもり.",
    polite: "{dict}つもりです", casual: "{dict}つもり",
    items: ["帰る", "勉強する", "引っ越す", "買う", "行く", "働く"],
    examples: [
      { polite: "来年、国に帰るつもりです。", casual: "来年、国に帰るつもり。", english: "I intend to go back to my country next year." },
      { polite: "日本で働くつもりです。", casual: "日本で働くつもり。", english: "I intend to work in Japan." },
    ],
  },
  {
    slug: "yotei", level: 5, form: "dict", title: "〜予定です",
    alias: "My schedule",
    meaning: "I'm planning / scheduled to ~", cue: "I'm scheduled to ~.",
    note: "予定 sounds like a fixed plan on your calendar; つもり is more your personal intention.",
    polite: "{dict}予定です", casual: "{dict}予定",
    items: ["行く", "帰る", "引っ越す", "発表する", "会う", "始める"],
    examples: [
      { polite: "来週、京都に行く予定です。", casual: "来週、京都に行く予定。", english: "I'm planning to go to Kyoto next week." },
      { polite: "金曜日にゼミで発表する予定です。", casual: "金曜日にゼミで発表する予定。", english: "I'm scheduled to present at the seminar on Friday." },
    ],
  },
  {
    slug: "mae-ni", level: 5, form: "dict", title: "〜前に",
    alias: "Before doing…",
    meaning: "Before ~ing, …", cue: "Before I ~, …",
    note: "Always the dictionary form before 前に, even when talking about the past.",
    polite: "{dict}前に", casual: "{dict}前に",
    items: ["寝る", "食べる", "帰る", "出かける", "払う", "乗る"],
    examples: [
      { polite: "寝る前に、シャワーを浴びます。", casual: "寝る前に、シャワー浴びる。", english: "I take a shower before bed." },
      { polite: "出かける前に、天気を確認します。", casual: "出かける前に、天気確認する。", english: "I check the weather before going out." },
    ],
  },
  {
    slug: "no-ga-suki", level: 5, form: "dict", title: "〜のが好きです",
    alias: "Things I like doing",
    meaning: "I like ~ing", cue: "I like to ~.",
    note: "Dictionary form + のが好き = I like doing. Great for self-introductions and small talk.",
    polite: "{dict}のが好きです", casual: "{dict}のが好き",
    items: ["歩く", "作る", "読む", "泳ぐ", "見る", "寝る"],
    examples: [
      { polite: "料理を作るのが好きです。", casual: "料理作るのが好き。", english: "I like cooking." },
      { polite: "散歩するのが好きです。", casual: "散歩するのが好き。", english: "I like taking walks." },
    ],
  },
  {
    slug: "koto-ni-shita", level: 5, form: "dict", title: "〜ことにしました",
    alias: "I decided…",
    meaning: "I decided to ~", cue: "I decided to ~.",
    note: "Your own decision. Compare 〜ことになりました (it was decided for you).",
    polite: "{dict}ことにしました", casual: "{dict}ことにした",
    items: ["勉強する", "引っ越す", "買う", "帰る", "休む", "始める"],
    examples: [
      { polite: "毎日日本語を勉強することにしました。", casual: "毎日日本語勉強することにした。", english: "I decided to study Japanese every day." },
      { polite: "自転車を買うことにしました。", casual: "自転車買うことにした。", english: "I decided to buy a bicycle." },
    ],
  },
  {
    slug: "koto-ni-natta", level: 5, form: "dict", title: "〜ことになりました",
    alias: "It's been decided…",
    meaning: "It's been decided that I'll ~", cue: "It's been decided that I'll ~.",
    note: "A decision made by circumstances or others (your lab, your company…).",
    polite: "{dict}ことになりました", casual: "{dict}ことになった",
    items: ["引っ越す", "発表する", "帰る", "働く", "行く"],
    examples: [
      { polite: "来月、東京に引っ越すことになりました。", casual: "来月、東京に引っ越すことになった。", english: "It's been decided that I'm moving to Tokyo next month." },
      { polite: "学会で発表することになりました。", casual: "学会で発表することになった。", english: "I'm going to present at a conference." },
    ],
  },
  {
    slug: "kamo", level: 5, form: "dict", title: "〜かもしれません",
    alias: "Maybe…",
    meaning: "It might ~ / Maybe I'll ~", cue: "It might ~ / maybe I'll ~.",
    note: "Not sure? Add it at the end to say maybe.",
    polite: "{dict}かもしれません", casual: "{dict}かも",
    items: ["降る", "遅れる", "行く", "間違える", "休む", "忘れる"],
    examples: [
      { polite: "明日は雨が降るかもしれません。", casual: "明日、雨降るかも。", english: "It might rain tomorrow." },
      { polite: "少し遅れるかもしれません。", casual: "ちょっと遅れるかも。", english: "I might be a little late." },
    ],
  },

  // ───────── Level 6 · Can-form ─────────
  {
    slug: "you-ni-natta", level: 6, form: "pot", title: "〜ようになりました",
    alias: "Now I can!",
    meaning: "Now I can ~ (I've become able to)", cue: "Now I can ~!",
    note: "Can-form + ようになった = you've become able to do it. Celebrate your progress!",
    polite: "{pot}ようになりました", casual: "{pot}ようになった",
    items: ["話す", "読む", "泳ぐ", "食べる", "書く", "使う"],
    examples: [
      { polite: "日本語が少し話せるようになりました。", casual: "日本語がちょっと話せるようになった。", english: "I can speak a little Japanese now." },
      { polite: "ひらがなが読めるようになりました。", casual: "ひらがな読めるようになった。", english: "I can read hiragana now." },
    ],
  },
  {
    slug: "pot-masu-ka", level: 6, form: "pot", title: "〜(ら)れますか",
    alias: "Can I…?",
    meaning: "Can I ~? / Is it possible to ~?", cue: "Can I ~?",
    note: "The can-form: 使える (can use), 食べられる (can eat), できる (can do).",
    polite: "{potStem}ますか", casual: "{pot}？",
    items: ["払う", "使う", "食べる", "買う", "乗る", "予約する"],
    examples: [
      { polite: "ここでカードは使えますか。", casual: "ここ、カード使える？", english: "Can I use a card here?" },
      { polite: "今日、予約できますか。", casual: "今日、予約できる？", english: "Can I book for today?" },
    ],
  },

  {
    slug: "pot-masen", level: 6, form: "pot", title: "〜(ら)れません",
    alias: "I can't…",
    meaning: "I can't ~", cue: "I can't ~.",
    note: "Explain what you can't do — food you can't eat, signs you can't read. Very useful for allergies.",
    polite: "{potStem}ません", casual: "{potStem}ない",
    items: ["食べる", "読む", "話す", "泳ぐ", "運転する", "飲む"],
    examples: [
      { polite: "卵が食べられません。", casual: "卵、食べられない。", english: "I can't eat eggs." },
      { polite: "漢字がまだ読めません。", casual: "漢字、まだ読めない。", english: "I can't read kanji yet." },
    ],
  },
  {
    slug: "pot-nakatta", level: 6, form: "pot", title: "〜(ら)れなかった",
    alias: "I couldn't…",
    meaning: "I couldn't ~", cue: "I couldn't ~.",
    note: "Tell what you weren't able to do, and then usually why.",
    polite: "{potStem}ませんでした", casual: "{potStem}なかった",
    items: ["寝る", "買う", "行く", "乗る", "会う", "話す"],
    examples: [
      { polite: "昨日はよく寝られませんでした。", casual: "昨日、よく寝られなかった。", english: "I couldn't sleep well last night." },
      { polite: "終電に乗れませんでした。", casual: "終電に乗れなかった。", english: "I couldn't catch the last train." },
    ],
  },
  {
    slug: "pot-you-ni-naritai", level: 6, form: "pot", title: "〜(ら)れるようになりたい",
    alias: "I want to be able to…",
    meaning: "I want to be able to ~", cue: "I want to be able to ~.",
    note: "Your goals. Compare 〜ようになりました (you can do it now).",
    polite: "{pot}ようになりたいです", casual: "{pot}ようになりたい",
    items: ["話す", "読む", "泳ぐ", "書く", "運転する", "作る"],
    examples: [
      { polite: "日本語が話せるようになりたいです。", casual: "日本語、話せるようになりたい。", english: "I want to be able to speak Japanese." },
      { polite: "漢字が読めるようになりたいです。", casual: "漢字、読めるようになりたい。", english: "I want to be able to read kanji." },
    ],
  },

  // ───────── Level 7 · Let's-form ─────────
  {
    slug: "you-to-omou", level: 7, form: "vol", title: "〜ようと思っています",
    alias: "I'm thinking of…",
    meaning: "I'm thinking of ~ing", cue: "I'm thinking I'll ~.",
    note: "Let's-form + と思っている = something you're considering doing.",
    polite: "{vol}と思っています", casual: "{vol}と思ってる",
    items: ["買う", "引っ越す", "帰る", "行く", "始める", "休む"],
    examples: [
      { polite: "自転車を買おうと思っています。", casual: "自転車買おうと思ってる。", english: "I'm thinking of buying a bicycle." },
      { polite: "週末、温泉に行こうと思っています。", casual: "週末、温泉行こうと思ってる。", english: "I'm thinking of going to a hot spring this weekend." },
    ],
  },

  {
    slug: "you-ka", level: 7, form: "vol", title: "〜(よ)うか？",
    alias: "Shall I…?",
    meaning: "Shall I ~? (offering help)", cue: "Shall I ~ (for you)?",
    note: "Offer to do something for someone. Answers: お願いします (yes, please) or 大丈夫です (I'm fine).",
    polite: "{masu}ましょうか", casual: "{vol}か？",
    items: ["手伝う", "持つ", "撮る", "閉める", "送る", "待つ"],
    examples: [
      { polite: "手伝いましょうか。", casual: "手伝おうか？", english: "Shall I help?" },
      { polite: "写真を撮りましょうか。", casual: "写真、撮ろうか？", english: "Shall I take a photo for you?" },
    ],
  },
  {
    slug: "you-kana", level: 7, form: "vol", title: "〜(よ)うかな",
    alias: "I think I'll…",
    meaning: "I think I'll ~ (thinking aloud)", cue: "Hmm, I think I'll ~.",
    note: "Thinking aloud about a decision, often to yourself.",
    polite: "{vol}かなと思います", casual: "{vol}かな",
    items: ["帰る", "寝る", "休む", "行く", "買う", "始める"],
    examples: [
      { polite: "そろそろ帰ろうかなと思います。", casual: "そろそろ帰ろうかな。", english: "I think I'll head home soon." },
      { polite: "今日は早く寝ようかなと思います。", casual: "今日は早く寝ようかな。", english: "I think I'll go to bed early today." },
    ],
  },
  {
    slug: "you-to-omotta-kedo", level: 7, form: "vol", title: "〜(よ)うと思ったけど",
    alias: "I was going to…, but",
    meaning: "I was going to ~, but…", cue: "I was going to ~, but…",
    note: "Explain a plan that changed, then say what got in the way.",
    polite: "{vol}と思ったんですが", casual: "{vol}と思ったけど",
    items: ["行く", "買う", "作る", "帰る", "予約する", "勉強する"],
    examples: [
      { polite: "行こうと思ったんですが、雨が降ってきました。", casual: "行こうと思ったけど、雨が降ってきた。", english: "I was going to go, but it started raining." },
      { polite: "買おうと思ったんですが、売り切れでした。", casual: "買おうと思ったけど、売り切れだった。", english: "I was going to buy it, but it was sold out." },
    ],
  },

  // ───────── Level 8 · ば-form ─────────
  {
    slug: "ba-yokatta", level: 8, form: "ba", title: "〜ばよかった",
    alias: "Regret: I should have…",
    meaning: "I should have ~ (regret)", cue: "I regret not doing it — ~.",
    note: "ば-form + よかった = it would have been good if I had… = I should have.",
    polite: "{ba}よかったです", casual: "{ba}よかった",
    items: ["予約する", "聞く", "買う", "行く", "起きる", "勉強する"],
    examples: [
      { polite: "もっと早く予約すればよかったです。", casual: "もっと早く予約すればよかった。", english: "I should have booked earlier." },
      { polite: "傘を持ってくればよかったです。", casual: "傘、持ってくればよかった。", english: "I should have brought an umbrella." },
    ],
  },
  {
    slug: "ba-ii-desu-ka", level: 8, form: "ba", title: "〜ばいいですか",
    alias: "What should I do?",
    meaning: "Should I ~? / How should I ~?", cue: "Should I ~?",
    note: "The newcomer's best friend: どうすればいいですか = What should I do? Add a question word: どこで (where), いつ (when), 何を (what).",
    polite: "{ba}いいですか", casual: "{ba}いい？",
    items: ["払う", "書く", "待つ", "行く", "乗る", "予約する"],
    examples: [
      { polite: "どうすればいいですか。", casual: "どうすればいい？", english: "What should I do?" },
      { polite: "どこで払えばいいですか。", casual: "どこで払えばいい？", english: "Where should I pay?" },
    ],
  },
  {
    slug: "ba-daijoubu", level: 8, form: "ba", title: "〜ば大丈夫です",
    alias: "If you…, it's fine",
    meaning: "If you ~, it's fine", cue: "If you ~, it's fine.",
    note: "Reassure someone: this one condition is enough.",
    polite: "{ba}大丈夫です", casual: "{ba}大丈夫",
    items: ["予約する", "払う", "行く", "聞く", "待つ", "持つ"],
    examples: [
      { polite: "予約すれば大丈夫です。", casual: "予約すれば大丈夫。", english: "It's fine if you book." },
      { polite: "早く行けば大丈夫です。", casual: "早く行けば大丈夫。", english: "It's fine if you go early." },
    ],
  },
  {
    slug: "ba-ii-yo", level: 8, form: "ba", title: "〜ばいいですよ",
    alias: "You just need to…",
    meaning: "You just need to ~", cue: "You just need to ~.",
    note: "Simple advice: that's all it takes.",
    polite: "{ba}いいですよ", casual: "{ba}いいよ",
    items: ["使う", "待つ", "聞く", "払う", "書く", "乗る"],
    examples: [
      { polite: "ここに書けばいいですよ。", casual: "ここに書けばいいよ。", english: "You just need to write it here." },
      { polite: "駅員さんに聞けばいいですよ。", casual: "駅員さんに聞けばいいよ。", english: "You can just ask the station staff." },
    ],
  },
];

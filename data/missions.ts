/**
 * Conversation missions: each roleplay topic has 5 scenarios, and one is picked at random per play.
 * A scenario is ~5 learner turns. Sakura's lines are the base wording; the tutor may adapt them to what
 * the learner said (e.g. "おにぎりふたつですね"). A step is skipped when its `slot` was already answered
 * earlier (e.g. the learner said "no bag" before being asked).
 *
 * DRAFT for review (27 Nov 2026): not wired into the app yet.
 */

export type MissionStep = {
  /** What information this step collects; a step is skipped if the learner already gave it */
  slot: string;
  /** Sakura's line (base wording) */
  ask: { ja: string; en: string };
  /** The learner's task for this step, shown right away */
  goal: string;
  /** Word chips, shown after ~10 s without an answer */
  hints: string[];
  /** A complete model answer, shown after ~25 s (or after 2 missed tries) */
  example: { ja: string; en: string };
};

export type Mission = {
  id: string;
  title: string;
  /** Shown on the start card: who Sakura is and what the learner has to get done */
  scene: string;
  sakuraRole: string;
  steps: MissionStep[];
  closing: { ja: string; en: string };
};

export type MissionTopic = { id: "konbini" | "restaurant" | "directions" | "self-intro" | "weekend"; missions: Mission[] };

export const s = (slot: string, ask: [string, string], goal: string, hints: string[], example: [string, string]): MissionStep => ({
  slot,
  ask: { ja: ask[0], en: ask[1] },
  goal,
  hints,
  example: { ja: example[0], en: example[1] },
});

// Steps that recur across scenarios
const PAY = s("payment", ["お支払いはどうなさいますか？", "How would you like to pay?"], "Say how you'll pay.", ["現金で", "カードで", "PayPayで", "Suicaで", "お願いします"], ["Suicaでお願いします。", "By Suica, please."]);
const BAG = s("bag", ["袋はご利用ですか？", "Would you like a bag?"], "Say whether you need a bag.", ["袋をください", "袋はいりません", "大丈夫です"], ["袋はいりません。", "I don't need a bag."]);
const POINT_CARD = s("pointCard", ["ポイントカードはお持ちですか？", "Do you have a points card?"], "Say whether you have a points card.", ["はい、あります", "いいえ、ありません", "持っていません"], ["いいえ、持っていません。", "No, I don't have one."]);
const THANKS = (ask: [string, string]) =>
  s("thanks", ask, "Thank Sakura for her help.", ["ありがとうございます", "助かりました", "どうも"], ["どうもありがとうございました。助かりました。", "Thank you very much. That really helped."]);

export const MISSION_TOPICS: MissionTopic[] = [
  // ───────────────────────── 🏪 Convenience store ─────────────────────────
  {
    id: "konbini",
    missions: [
      {
        id: "konbini-lunch",
        title: "Lunch to go",
        scene: "Buy a bento and a drink for lunch, get it heated, and pay.",
        sakuraRole: "Konbini clerk",
        steps: [
          s("items", ["いらっしゃいませ。何をお探しですか？", "Welcome. What are you looking for?"], "Say what you want to buy (a bento and a drink).", ["お弁当", "おにぎり", "お茶", "水", "〜と〜をください"], ["お弁当とお茶をください。", "A bento and a green tea, please."]),
          s("heat", ["こちら、温めますか？", "Shall I heat this up?"], "Say whether you want it heated.", ["はい、お願いします", "温めてください", "いいえ、大丈夫です"], ["はい、温めてください。", "Yes, please heat it up."]),
          s("chopsticks", ["お箸はおつけしますか？", "Would you like chopsticks?"], "Say whether you need chopsticks (and how many pairs).", ["一膳", "二膳", "お願いします", "いりません"], ["一膳お願いします。", "One pair, please."]),
          BAG,
          PAY,
        ],
        closing: { ja: "ありがとうございました。またお越しくださいませ。", en: "Thank you very much. Please come again." },
      },
      {
        id: "konbini-find",
        title: "Where is it?",
        scene: "You can't find what you need. Ask the clerk, choose one, and pay.",
        sakuraRole: "Konbini clerk",
        steps: [
          s("item", ["いらっしゃいませ。何かお探しですか？", "Welcome. Are you looking for something?"], "Ask whether they sell the thing you need.", ["傘", "電池", "歯ブラシ", "〜はありますか"], ["すみません、傘はありますか？", "Excuse me, do you have umbrellas?"]),
          s("choice", ["はい、こちらです。大きいのと小さいのがありますが、どちらにしますか？", "Yes, over here. There's a big one and a small one. Which would you like?"], "Choose the big one or the small one.", ["大きいの", "小さいの", "〜をお願いします", "〜にします"], ["小さいのにします。", "I'll take the small one."]),
          s("quantity", ["おいくつですか？", "How many?"], "Say how many you want.", ["ひとつ", "ふたつ", "みっつ", "〜ください"], ["ひとつください。", "One, please."]),
          POINT_CARD,
          PAY,
        ],
        closing: { ja: "ありがとうございました。", en: "Thank you very much." },
      },
      {
        id: "konbini-coffee",
        title: "Coffee break",
        scene: "Order a coffee at the counter, maybe add a snack, and pay.",
        sakuraRole: "Konbini clerk",
        steps: [
          s("drink", ["いらっしゃいませ。ご注文はお決まりですか？", "Welcome. Are you ready to order?"], "Order a coffee (hot or iced).", ["ホットコーヒー", "アイスコーヒー", "カフェラテ", "〜をひとつ"], ["アイスコーヒーをひとつください。", "One iced coffee, please."]),
          s("size", ["サイズはいかがなさいますか？", "What size would you like?"], "Choose a size.", ["Sサイズ", "Mサイズ", "Lサイズ", "〜でお願いします"], ["Mでお願いします。", "Medium, please."]),
          s("more", ["ほかにご注文はございますか？", "Anything else?"], "Add a snack, or say that's all.", ["からあげ", "ドーナツ", "〜もください", "以上です"], ["ドーナツもください。", "A doughnut too, please."]),
          s("receipt", ["レシートはご利用ですか？", "Would you like the receipt?"], "Say whether you want the receipt.", ["お願いします", "いりません", "大丈夫です"], ["レシートは大丈夫です。", "I'm fine without the receipt."]),
          PAY,
        ],
        closing: { ja: "コーヒーはあちらのマシンでどうぞ。ありがとうございました。", en: "Please use the machine over there for your coffee. Thank you." },
      },
      {
        id: "konbini-soldout",
        title: "Sold out!",
        scene: "The hot snack you want is sold out. Pick something else and pay.",
        sakuraRole: "Konbini clerk",
        steps: [
          s("item", ["いらっしゃいませ。何にしますか？", "Welcome. What would you like?"], "Ask for a hot snack from the counter.", ["からあげ", "肉まん", "フランクフルト", "〜をください"], ["肉まんをください。", "A meat bun, please."]),
          s("alternative", ["申し訳ございません。今、売り切れです。ほかのものはいかがですか？", "I'm very sorry, it's sold out right now. Would you like something else?"], "Choose something else instead.", ["じゃあ", "あんまん", "ピザまん", "〜にします"], ["じゃあ、ピザまんにします。", "Then I'll have a pizza bun."]),
          s("quantity", ["おいくつにしますか？", "How many would you like?"], "Say how many you want.", ["ひとつ", "ふたつ", "〜ください"], ["ふたつください。", "Two, please."]),
          s("drink", ["お飲み物はいかがですか？", "Would you like a drink too?"], "Add a drink, or say you're fine.", ["お茶", "コーラ", "〜もください", "大丈夫です"], ["お茶もください。", "A tea as well, please."]),
          PAY,
        ],
        closing: { ja: "お待たせしました。ありがとうございました。", en: "Sorry to keep you waiting. Thank you very much." },
      },
      {
        id: "konbini-icecream",
        title: "Ice cream run",
        scene: "Buy an ice cream and one more thing, sort out the spoon and bags, and pay.",
        sakuraRole: "Konbini clerk",
        steps: [
          s("items", ["いらっしゃいませ。", "Welcome."], "Say you'd like an ice cream and one more thing.", ["アイス", "ジュース", "お菓子", "〜と〜をください"], ["アイスとジュースをください。", "An ice cream and a juice, please."]),
          s("spoon", ["スプーンはおつけしますか？", "Would you like a spoon?"], "Say whether you need a spoon.", ["お願いします", "いりません", "大丈夫です"], ["はい、お願いします。", "Yes, please."]),
          s("bag", ["袋は分けますか？", "Shall I bag the ice cream separately?"], "Say whether to bag the ice cream separately (or that you don't need a bag).", ["分けてください", "一緒でいいです", "袋はいりません"], ["一緒でいいです。", "Together is fine."]),
          POINT_CARD,
          PAY,
        ],
        closing: { ja: "ありがとうございました。アイス、溶けないうちにどうぞ。", en: "Thank you very much. Enjoy the ice cream before it melts." },
      },
    ],
  },

  // ───────────────────────── 🍜 Ramen shop ─────────────────────────
  {
    id: "restaurant",
    missions: [
      {
        id: "ramen-counter",
        title: "Your first bowl",
        scene: "Get a seat, order a ramen just the way you like it, and add a drink.",
        sakuraRole: "Ramen shop staff",
        steps: [
          s("people", ["いらっしゃいませ！何名様ですか？", "Welcome! How many people?"], "Say how many people are in your group.", ["一人", "二人", "〜です"], ["一人です。", "Just one."]),
          s("ramen", ["こちらへどうぞ。ご注文はお決まりですか？", "This way, please. Have you decided?"], "Order a ramen.", ["しょうゆラーメン", "みそラーメン", "とんこつラーメン", "〜をお願いします"], ["みそラーメンをお願いします。", "Miso ramen, please."]),
          s("firmness", ["麺のかたさはどうしますか？", "How firm would you like the noodles?"], "Choose how firm you want the noodles.", ["かため", "ふつう", "やわらかめ", "〜でお願いします"], ["かためでお願いします。", "Firm, please."]),
          s("topping", ["トッピングはいかがですか？", "Would you like a topping?"], "Add a topping, or say no thanks.", ["たまご", "チャーシュー", "ネギ", "なしで"], ["たまごをお願いします。", "An egg, please."]),
          s("drink", ["お飲み物はいかがですか？", "Anything to drink?"], "Order a drink, or say water is fine.", ["ビール", "ウーロン茶", "水で大丈夫です"], ["ウーロン茶をください。", "An oolong tea, please."]),
        ],
        closing: { ja: "かしこまりました。少々お待ちください。", en: "Certainly. Please wait a moment." },
      },
      {
        id: "ramen-ticket",
        title: "The ticket machine",
        scene: "This shop uses a ticket machine and you don't know how. Ask for help and order.",
        sakuraRole: "Ramen shop staff",
        steps: [
          s("help", ["いらっしゃいませ！先に食券をお願いします。", "Welcome! Please buy a meal ticket first."], "Say you don't know how to use the machine and ask for help.", ["すみません", "使い方がわかりません", "教えてください"], ["すみません、使い方がわかりません。", "Excuse me, I don't know how to use it."]),
          s("ramen", ["大丈夫ですよ。どのラーメンにしますか？", "No problem. Which ramen would you like?"], "Choose a ramen.", ["しょうゆ", "みそ", "しお", "〜にします"], ["しょうゆラーメンにします。", "I'll have the soy-sauce ramen."]),
          s("size", ["大盛りにしますか？", "Would you like a large portion?"], "Say regular or large.", ["大盛り", "並で", "ふつうで"], ["並でお願いします。", "Regular, please."]),
          s("rice", ["ご飯もつけますか？", "Would you like rice with it?"], "Say whether you want rice.", ["はい、お願いします", "いいえ、けっこうです"], ["いいえ、けっこうです。", "No, thank you."]),
          s("seat", ["カウンターとテーブル、どちらがいいですか？", "Counter or table, which do you prefer?"], "Choose where to sit.", ["カウンター", "テーブル", "どちらでもいいです"], ["カウンターでお願いします。", "The counter, please."]),
        ],
        closing: { ja: "では、こちらのカウンターへどうぞ。", en: "Then please take a seat at the counter here." },
      },
      {
        id: "ramen-preferences",
        title: "Just how you like it",
        scene: "Order a ramen, tell the staff what you can't eat and how spicy you like it, then pay.",
        sakuraRole: "Ramen shop staff",
        steps: [
          s("ramen", ["いらっしゃいませ。ご注文はお決まりですか？", "Welcome. Are you ready to order?"], "Order a ramen.", ["みそラーメン", "とんこつラーメン", "〜をください"], ["とんこつラーメンをください。", "Tonkotsu ramen, please."]),
          s("dislike", ["何か苦手なものはありますか？", "Is there anything you can't eat?"], "Say something you can't eat, or that there's nothing.", ["ネギが苦手です", "〜抜きで", "特にありません"], ["ネギ抜きでお願いします。", "Without green onion, please."]),
          s("spice", ["辛さはどうしますか？", "How spicy would you like it?"], "Choose how spicy you want it.", ["辛くしないで", "ふつう", "ちょっと辛め"], ["ちょっと辛めでお願いします。", "A little spicy, please."]),
          s("more", ["ほかにご注文はありますか？", "Anything else?"], "Add a side dish, or say that's all.", ["餃子", "チャーハン", "〜もください", "以上です"], ["餃子もください。", "Gyoza too, please."]),
          PAY,
        ],
        closing: { ja: "ありがとうございました！またどうぞ。", en: "Thank you very much! Come again." },
      },
      {
        id: "ramen-takeout",
        title: "To go, please",
        scene: "Order food to take home: what, how many, chopsticks, and the wait time.",
        sakuraRole: "Ramen shop staff",
        steps: [
          s("takeout", ["いらっしゃいませ。店内でお召し上がりですか？", "Welcome. Will you be eating in?"], "Say you want it to take away.", ["持ち帰りで", "テイクアウト", "お願いします"], ["持ち帰りでお願いします。", "To take away, please."]),
          s("order", ["かしこまりました。ご注文は？", "Certainly. What would you like?"], "Order something to take home.", ["餃子", "チャーハン", "〜をください"], ["餃子とチャーハンをください。", "Gyoza and fried rice, please."]),
          s("quantity", ["おいくつですか？", "How many would you like?"], "Say how many.", ["ひとつ", "ふたつ", "〜人前"], ["二人前お願いします。", "Two portions, please."]),
          s("chopsticks", ["お箸は何膳おつけしますか？", "How many pairs of chopsticks?"], "Say how many pairs of chopsticks you need.", ["一膳", "二膳", "いりません"], ["二膳お願いします。", "Two pairs, please."]),
          s("wait", ["十分ほどかかりますが、大丈夫ですか？", "It'll take about ten minutes. Is that OK?"], "Say that's fine, or ask how long exactly.", ["大丈夫です", "待ちます", "どのくらいですか"], ["大丈夫です。待ちます。", "That's fine. I'll wait."]),
        ],
        closing: { ja: "では、お掛けになってお待ちください。", en: "Then please have a seat and wait." },
      },
      {
        id: "ramen-wait",
        title: "Busy night",
        scene: "The shop is full. Wait for a seat, ask what's recommended, and order.",
        sakuraRole: "Ramen shop staff",
        steps: [
          s("wait", ["いらっしゃいませ。今、満席です。少しお待ちいただけますか？", "Welcome. We're full right now. Could you wait a little?"], "Say you'll wait (or ask how long).", ["はい、待ちます", "どのくらい待ちますか", "大丈夫です"], ["はい、待ちます。", "Yes, I'll wait."]),
          s("firstTime", ["お待たせしました。この店は初めてですか？", "Thanks for waiting. Is this your first time here?"], "Say whether it's your first time.", ["はい、初めてです", "二回目です", "前にも来ました"], ["はい、初めてです。", "Yes, it's my first time."]),
          s("askRecommend", ["こちらがメニューです。", "Here's the menu."], "Ask what she recommends.", ["おすすめ", "人気", "何ですか"], ["おすすめは何ですか？", "What do you recommend?"]),
          s("ramen", ["一番人気は、とんこつラーメンです。いかがですか？", "Our most popular is the tonkotsu ramen. How about it?"], "Order it, or choose something else.", ["それにします", "じゃあ", "〜をください"], ["じゃあ、それにします。", "Then I'll have that."]),
          s("drink", ["お飲み物はいかがですか？", "Anything to drink?"], "Order a drink, or say you're fine.", ["ビール", "ウーロン茶", "大丈夫です"], ["ビールをひとつお願いします。", "One beer, please."]),
        ],
        closing: { ja: "かしこまりました。すぐお持ちします。", en: "Certainly. I'll bring it right away." },
      },
    ],
  },

  // ───────────────────────── 🗺️ Asking directions ─────────────────────────
  {
    id: "directions",
    missions: [
      {
        id: "directions-station",
        title: "To the station",
        scene: "Ask a passer-by the way to the station and which platform you need.",
        sakuraRole: "Passer-by on the street",
        steps: [
          s("place", ["はい、どうしましたか？", "Yes, can I help you?"], "Politely ask where the station is.", ["すみません", "駅", "〜はどこですか"], ["すみません、駅はどこですか？", "Excuse me, where is the station?"]),
          s("check", ["駅ですね。まっすぐ行って、二つ目の信号を右です。", "The station? Go straight and turn right at the second traffic light."], "Repeat the directions to check, or ask her to say it again.", ["まっすぐ", "二つ目の信号", "右", "もう一度お願いします"], ["まっすぐ行って、二つ目の信号を右ですね。", "Go straight and right at the second light, right?"]),
          s("time", ["はい、そうです。", "Yes, that's right."], "Ask how long it takes on foot.", ["歩いて", "何分", "どのくらいかかりますか"], ["歩いて何分くらいですか？", "About how many minutes on foot?"]),
          s("line", ["十分くらいです。どこまで行きますか？", "About ten minutes. Where are you going?"], "Say where you're going by train.", ["新宿", "東京駅", "〜に行きます", "〜までです"], ["新宿に行きます。", "I'm going to Shinjuku."]),
          THANKS(["それなら、三番線ですよ。", "Then it's platform 3."]),
        ],
        closing: { ja: "いいえ、気をつけて。", en: "Not at all. Take care." },
      },
      {
        id: "directions-atm",
        title: "Need cash",
        scene: "Find an ATM nearby: which way, how far, and which shop it's in.",
        sakuraRole: "Passer-by on the street",
        steps: [
          s("place", ["はい？", "Yes?"], "Ask if there's an ATM nearby.", ["この近くに", "ATM", "ありますか"], ["すみません、この近くにATMはありますか？", "Excuse me, is there an ATM near here?"]),
          s("check", ["コンビニの中にありますよ。あそこの角を左に曲がってください。", "There's one inside a convenience store. Turn left at that corner."], "Check the direction (left at the corner).", ["あの角", "左", "曲がる", "〜ですね"], ["あの角を左ですね。", "Left at that corner, right?"]),
          s("distance", ["はい。それから、まっすぐ百メートルくらいです。", "Yes. Then about a hundred metres straight on."], "Ask whether it's far.", ["遠いですか", "近いですか", "すぐですか"], ["遠いですか？", "Is it far?"]),
          s("landmark", ["いいえ、すぐですよ。", "No, it's very close."], "Ask which convenience store it is.", ["どのコンビニ", "何という店", "ですか"], ["どのコンビニですか？", "Which convenience store is it?"]),
          THANKS(["あの青いローソンです。", "It's that blue Lawson."]),
        ],
        closing: { ja: "どういたしまして。", en: "You're welcome." },
      },
      {
        id: "directions-pharmacy",
        title: "Feeling unwell",
        scene: "Find a pharmacy and check that it's open now.",
        sakuraRole: "Passer-by on the street",
        steps: [
          s("place", ["どうしましたか？大丈夫ですか？", "What's wrong? Are you OK?"], "Say you're looking for a pharmacy.", ["薬局", "探しています", "〜を探しています"], ["薬局を探しています。", "I'm looking for a pharmacy."]),
          s("knowStation", ["薬局なら、駅の前にありますよ。駅はわかりますか？", "There's one in front of the station. Do you know the station?"], "Say whether you know where the station is.", ["はい、わかります", "いいえ、わかりません"], ["いいえ、わかりません。", "No, I don't."]),
          s("check", ["この道をまっすぐ行くと駅です。駅の前の白いビルの一階です。", "Go straight down this road to the station. It's on the first floor of the white building in front."], "Repeat where the pharmacy is to check.", ["白いビル", "一階", "〜ですね"], ["白いビルの一階ですね。", "The first floor of the white building, right?"]),
          s("open", ["そうです。", "That's right."], "Ask whether it's open now (or until what time).", ["今", "開いていますか", "何時まで"], ["今、開いていますか？", "Is it open now?"]),
          THANKS(["夜九時まで開いていますよ。", "It's open until nine at night."]),
        ],
        closing: { ja: "お大事に。", en: "Take care of yourself." },
      },
      {
        id: "directions-bus",
        title: "Catching the bus",
        scene: "Find the bus to the city hall: where it leaves, which number, how long, and the fare.",
        sakuraRole: "Passer-by at the station",
        steps: [
          s("place", ["はい、何でしょう？", "Yes, what is it?"], "Ask where the bus to the city hall leaves from.", ["市役所", "バス停", "〜行きのバス", "どこですか"], ["市役所行きのバスはどこですか？", "Where's the bus to the city hall?"]),
          s("number", ["バス停は駅の東口ですよ。", "The bus stop is at the station's east exit."], "Ask which number bus to take.", ["何番", "バス", "乗ればいいですか"], ["何番のバスですか？", "Which number bus is it?"]),
          s("time", ["5番のバスです。", "It's the number 5."], "Ask how long the ride takes.", ["何分", "かかりますか", "どのくらい"], ["何分くらいかかりますか？", "About how long does it take?"]),
          s("fare", ["二十分くらいです。", "About twenty minutes."], "Ask how much it costs.", ["いくら", "ですか"], ["いくらですか？", "How much is it?"]),
          THANKS(["二百十円です。ICカードも使えますよ。", "It's 210 yen. You can use an IC card too."]),
        ],
        closing: { ja: "いってらっしゃい。", en: "Have a good trip." },
      },
      {
        id: "directions-lost",
        title: "Lost!",
        scene: "You're lost. Say where you want to go, use your phone map, and check the way.",
        sakuraRole: "Kind passer-by",
        steps: [
          s("lost", ["大丈夫ですか？", "Are you all right?"], "Say you're lost.", ["道に迷いました", "ここはどこですか"], ["すみません、道に迷いました。", "Excuse me, I'm lost."]),
          s("place", ["どこに行きたいですか？", "Where do you want to go?"], "Name the place you want to go.", ["ホテル", "美術館", "〜に行きたいです"], ["さくらホテルに行きたいです。", "I want to go to the Sakura Hotel."]),
          s("map", ["地図はありますか？", "Do you have a map?"], "Say you have a map on your phone (or that you don't).", ["スマホ", "地図", "これです", "ありません"], ["はい、これです。", "Yes, here it is."]),
          s("check", ["ああ、ここですね。あの橋を渡って、すぐ右です。", "Ah, it's here. Cross that bridge and it's right there on the right."], "Repeat the directions to check.", ["橋", "渡って", "右", "〜ですね"], ["橋を渡って、右ですね。", "Cross the bridge, then right, yes?"]),
          THANKS(["はい、そうです。五分くらいですよ。", "Yes, that's it. About five minutes."]),
        ],
        closing: { ja: "よかったです。気をつけて。", en: "I'm glad. Take care." },
      },
    ],
  },

  // ───────────────────────── 🙇 Self-introduction ─────────────────────────
  {
    id: "self-intro",
    missions: [
      {
        id: "intro-work",
        title: "First day at work",
        scene: "Introduce yourself to a new colleague on your first day.",
        sakuraRole: "New colleague",
        steps: [
          s("name", ["はじめまして。今日から一緒に働く佐藤です。お名前は？", "Nice to meet you. I'm Sato, we'll be working together from today. Your name?"], "Greet her and say your name.", ["はじめまして", "〜と申します", "〜です"], ["はじめまして、マリアと申します。", "Nice to meet you, I'm Maria."]),
          s("country", ["どちらから来ましたか？", "Where are you from?"], "Say which country you're from.", ["インドネシア", "アメリカ", "〜から来ました"], ["インドネシアから来ました。", "I'm from Indonesia."]),
          s("stay", ["日本に来て、どのくらいですか？", "How long have you been in Japan?"], "Say how long you've been in Japan.", ["〜か月", "〜年", "来たばかりです"], ["三か月です。", "Three months."]),
          s("hobby", ["休みの日は何をしていますか？", "What do you do on your days off?"], "Talk about a hobby.", ["料理", "映画", "〜が好きです", "〜をしています"], ["料理が好きです。", "I like cooking."]),
          s("close", ["いいですね！これからよろしくお願いします。", "Nice! I look forward to working with you."], "Reply politely to close the introduction.", ["こちらこそ", "よろしくお願いします"], ["こちらこそ、よろしくお願いします。", "Likewise, I look forward to working with you."]),
        ],
        closing: { ja: "わからないことがあったら、何でも聞いてくださいね。", en: "If anything's unclear, just ask me anything." },
      },
      {
        id: "intro-class",
        title: "New classmate",
        scene: "Meet a classmate at Japanese school and make plans for lunch.",
        sakuraRole: "Classmate",
        steps: [
          s("name", ["こんにちは！新しいクラスメートですね。名前は何ですか？", "Hi! You're a new classmate, aren't you? What's your name?"], "Say your name.", ["〜です", "はじめまして"], ["はじめまして、アリです。", "Nice to meet you, I'm Ali."]),
          s("job", ["お仕事は？それとも学生ですか？", "Do you work? Or are you a student?"], "Say your job or that you're a student.", ["会社員", "学生", "エンジニア", "〜で働いています"], ["エンジニアです。", "I'm an engineer."]),
          s("reason", ["どうして日本語を勉強していますか？", "Why are you studying Japanese?"], "Give a reason you're learning Japanese.", ["仕事のため", "アニメが好き", "〜からです"], ["仕事のためです。", "It's for work."]),
          s("food", ["日本の食べ物で何が好きですか？", "What's your favourite Japanese food?"], "Say a Japanese food you like.", ["すし", "ラーメン", "〜が好きです"], ["ラーメンが好きです。", "I like ramen."]),
          s("lunch", ["私も！今度一緒にランチしませんか？", "Me too! Shall we have lunch together sometime?"], "Accept the invitation.", ["いいですね", "ぜひ", "〜ましょう"], ["いいですね。ぜひ行きましょう。", "Sounds good. Let's go."]),
        ],
        closing: { ja: "やった！じゃあ、また明日。", en: "Yay! See you tomorrow, then." },
      },
      {
        id: "intro-neighbour",
        title: "Next-door neighbour",
        scene: "Your neighbour says hello. Introduce yourself and ask about rubbish days.",
        sakuraRole: "Neighbour",
        steps: [
          s("name", ["こんにちは。隣の田中です。最近引っ越してきましたか？", "Hello. I'm Tanaka from next door. Did you just move in?"], "Say yes and introduce yourself.", ["はい", "先週", "引っ越してきました", "〜です"], ["はい、先週引っ越してきました。ジョンです。", "Yes, I moved in last week. I'm John."]),
          s("country", ["どちらのご出身ですか？", "Where are you originally from?"], "Say where you're from.", ["〜出身です", "〜から来ました"], ["フィリピン出身です。", "I'm from the Philippines."]),
          s("family", ["ご家族と住んでいますか？", "Do you live with your family?"], "Say who you live with.", ["一人で", "家族と", "友達と", "住んでいます"], ["いいえ、一人で住んでいます。", "No, I live alone."]),
          s("garbage", ["ゴミの日はわかりますか？", "Do you know the rubbish collection days?"], "Say whether you know; if not, ask her to tell you.", ["わかります", "わかりません", "教えてください"], ["いいえ、教えてください。", "No, please tell me."]),
          THANKS(["燃えるゴミは月曜日と木曜日ですよ。何かあったら言ってくださいね。", "Burnable rubbish is Monday and Thursday. Let me know if you need anything."]),
        ],
        closing: { ja: "これからよろしくお願いしますね。", en: "Nice to have you as a neighbour." },
      },
      {
        id: "intro-party",
        title: "Meetup party",
        scene: "Chat with someone new at a party and swap contacts.",
        sakuraRole: "Guest at a party",
        steps: [
          s("name", ["こんばんは！初めて見る顔ですね。", "Good evening! I haven't seen you before."], "Greet her and say your name.", ["こんばんは", "はじめまして", "〜です"], ["こんばんは。はじめまして、リナです。", "Good evening. Nice to meet you, I'm Rina."]),
          s("company", ["今日はだれと来ましたか？", "Who did you come with today?"], "Say who you came with.", ["一人で", "友達と", "会社の人と", "来ました"], ["友達と来ました。", "I came with a friend."]),
          s("job", ["お仕事は何をしていますか？", "What do you do for work?"], "Say what you do.", ["会社員", "学生", "〜をしています"], ["IT会社で働いています。", "I work at an IT company."]),
          s("travel", ["日本でどこか旅行しましたか？", "Have you travelled anywhere in Japan?"], "Name a place you've been, or want to go.", ["京都", "北海道", "〜に行きました", "〜に行きたいです"], ["京都に行きました。", "I went to Kyoto."]),
          s("contact", ["いいですね！LINE、交換しませんか？", "Nice! Shall we swap LINE contacts?"], "Accept, or politely decline.", ["いいですよ", "ぜひ", "すみません、ちょっと…"], ["いいですよ。", "Sure."]),
        ],
        closing: { ja: "今度また会いましょう！", en: "Let's meet again sometime!" },
      },
      {
        id: "intro-interview",
        title: "Part-time job interview",
        scene: "A short, polite interview for a part-time job.",
        sakuraRole: "Interviewer",
        steps: [
          s("name", ["はじめまして。店長の山本です。自己紹介をお願いします。", "Nice to meet you. I'm Yamamoto, the manager. Please introduce yourself."], "Give your name politely.", ["〜と申します", "よろしくお願いいたします"], ["マリアと申します。よろしくお願いいたします。", "My name is Maria. Thank you for seeing me."]),
          s("country", ["ご出身はどちらですか？", "Where are you from?"], "Say where you're from.", ["〜出身です", "〜から来ました"], ["ベトナム出身です。", "I'm from Vietnam."]),
          s("study", ["日本語はどのくらい勉強しましたか？", "How long have you studied Japanese?"], "Say how long you've studied Japanese.", ["〜年", "〜か月", "勉強しました"], ["一年勉強しました。", "I've studied for one year."]),
          s("reason", ["どうしてこの仕事に興味がありますか？", "Why are you interested in this job?"], "Give a reason you want the job.", ["人と話すのが好き", "日本語を使いたい", "〜からです"], ["日本語を使いたいからです。", "Because I want to use my Japanese."]),
          s("question", ["最後に、何か質問はありますか？", "Lastly, do you have any questions?"], "Ask one question, or say you have none.", ["仕事", "何時から", "特にありません"], ["仕事は何時からですか？", "What time does work start?"]),
        ],
        closing: { ja: "今日はありがとうございました。結果は来週ご連絡します。", en: "Thank you for today. We'll contact you with the result next week." },
      },
    ],
  },

  // ───────────────────────── 🎌 Weekend plans ─────────────────────────
  {
    id: "weekend",
    missions: [
      {
        id: "weekend-movie",
        title: "Movie night",
        scene: "Your friend invites you to a movie. Agree on the film, time and meeting place.",
        sakuraRole: "Friend",
        steps: [
          s("plans", ["週末は何をしますか？", "What are you doing this weekend?"], "Say your plans, or that you have none.", ["特に予定はありません", "〜する予定です", "家にいます"], ["特に予定はありません。", "I don't have any plans."]),
          s("accept", ["そうですか。時間があったら、一緒に映画を見に行きませんか？", "I see. If you have time, would you like to go see a movie together?"], "Accept the invitation.", ["いいですね", "行きましょう", "ぜひ"], ["いいですね。行きましょう。", "Sounds great. Let's go."]),
          s("genre", ["何の映画が見たいですか？", "What kind of movie do you want to see?"], "Say what kind of movie you'd like.", ["アニメ", "アクション", "コメディ", "〜が見たいです"], ["アニメが見たいです。", "I want to see an anime film."]),
          s("time", ["何時に会いましょうか？", "What time shall we meet?"], "Suggest a time.", ["十時", "午後一時", "〜はどうですか"], ["一時はどうですか？", "How about one o'clock?"]),
          s("place", ["いいですよ。どこで会いましょうか？", "OK. Where shall we meet?"], "Suggest a meeting place.", ["駅の改札", "映画館の前", "〜で会いましょう"], ["駅の改札で会いましょう。", "Let's meet at the station ticket gates."]),
        ],
        closing: { ja: "楽しみですね！じゃあ、土曜日に。", en: "Can't wait! See you Saturday." },
      },
      {
        id: "weekend-decline",
        title: "Not Saturday…",
        scene: "Politely turn down your friend's first offer and agree on another day.",
        sakuraRole: "Friend",
        steps: [
          s("decline", ["土曜日、カラオケに行きませんか？", "Want to go to karaoke on Saturday?"], "Politely decline and give a reason.", ["すみません", "土曜日はちょっと…", "仕事があります"], ["すみません、土曜日はちょっと…。仕事があります。", "Sorry, Saturday's a bit… I have work."]),
          s("accept", ["そうですか。じゃあ、日曜日はどうですか？", "I see. How about Sunday then?"], "Accept Sunday.", ["日曜日なら大丈夫です", "いいですよ"], ["日曜日なら大丈夫です。", "Sunday is fine."]),
          s("time", ["何時がいいですか？", "What time is good for you?"], "Suggest a time.", ["午後", "三時", "〜はどうですか"], ["三時はどうですか？", "How about three?"]),
          s("others", ["ほかにだれか誘いますか？", "Shall we invite anyone else?"], "Suggest someone to invite, or say just the two of you.", ["〜さんも誘いましょう", "二人で行きましょう"], ["リーさんも誘いましょう。", "Let's invite Lee too."]),
          s("close", ["いいですね。楽しみです！", "Great. I'm looking forward to it!"], "Say you're looking forward to it too.", ["私も楽しみです", "じゃあ、また"], ["私も楽しみです。じゃあ、また日曜日に。", "Me too. See you Sunday."]),
        ],
        closing: { ja: "またね！", en: "See you!" },
      },
      {
        id: "weekend-last",
        title: "How was your weekend?",
        scene: "It's Monday. Tell your friend about last weekend, then plan the next one.",
        sakuraRole: "Friend",
        steps: [
          s("did", ["おはようございます。週末は何をしましたか？", "Good morning. What did you do at the weekend?"], "Say what you did.", ["買い物しました", "公園に行きました", "〜ました"], ["公園に行きました。", "I went to the park."]),
          s("company", ["いいですね。だれと一緒でしたか？", "Nice. Who were you with?"], "Say who you went with.", ["一人で", "友達と", "家族と"], ["友達と行きました。", "I went with friends."]),
          s("how", ["どうでしたか？", "How was it?"], "Say how it was.", ["楽しかったです", "きれいでした", "人が多かったです"], ["とても楽しかったです。", "It was really fun."]),
          s("next", ["次の週末は何をしますか？", "What are you doing next weekend?"], "Say where you'll go next weekend.", ["〜に行きます", "海", "山"], ["海に行きます。", "I'm going to the beach."]),
          s("invite", ["いいなあ。私も行きたいです！", "Lucky you. I want to go too!"], "Invite her to come along.", ["一緒に行きませんか", "いいですよ", "ぜひ"], ["じゃあ、一緒に行きませんか？", "Then why don't you come with me?"]),
        ],
        closing: { ja: "本当？うれしい！", en: "Really? I'm so happy!" },
      },
      {
        id: "weekend-trip",
        title: "Holiday trip",
        scene: "Plan a trip for the long weekend: where, how, what to do and how long.",
        sakuraRole: "Friend",
        steps: [
          s("place", ["来月、連休がありますね。どこか行きますか？", "There's a long weekend next month. Are you going anywhere?"], "Say where you'd like to go.", ["京都", "温泉", "〜に行きたいです", "まだ決めていません"], ["京都に行きたいです。", "I want to go to Kyoto."]),
          s("transport", ["いいですね！何で行きますか？", "Nice! How will you get there?"], "Say how you'll travel.", ["新幹線", "バス", "車", "〜で行きます"], ["新幹線で行きます。", "I'll take the shinkansen."]),
          s("activity", ["いいですね！そこで何をしたいですか？", "Nice! What do you want to do there?"], "Say what you want to do there.", ["お寺を見たい", "温泉に入りたい", "〜たいです"], ["お寺を見たいです。", "I want to see the temples."]),
          s("nights", ["何泊しますか？", "How many nights will you stay?"], "Say how many nights, or that it's a day trip.", ["一泊", "二泊", "泊まりません"], ["二泊します。", "Two nights."]),
          s("souvenir", ["お土産、楽しみにしていますね！", "I'll be looking forward to a souvenir!"], "Reply to her (promise one, or ask what she'd like).", ["もちろん", "何がいいですか", "買ってきます"], ["もちろん。何がいいですか？", "Of course. What would you like?"]),
        ],
        closing: { ja: "おいしいお菓子がいいな。気をつけて行ってきてね。", en: "Some tasty sweets would be nice. Have a safe trip." },
      },
      {
        id: "weekend-hanami",
        title: "Picnic in the park",
        scene: "Your friend plans a hanami picnic. Join in, offer to bring something, and plan for rain.",
        sakuraRole: "Friend",
        steps: [
          s("accept", ["今度の日曜日、公園でお花見をしませんか？", "Would you like to do hanami in the park this Sunday?"], "Accept the invitation.", ["いいですね", "ぜひ", "行きたいです"], ["いいですね！ぜひ。", "Sounds lovely! I'd love to."]),
          s("bring", ["何か持ってきてくれますか？", "Could you bring something?"], "Offer to bring something.", ["お菓子", "飲み物", "〜を持っていきます"], ["飲み物を持っていきます。", "I'll bring drinks."]),
          s("arrive", ["ありがとう！何時ごろ来られますか？", "Thanks! About what time can you come?"], "Say what time you'll arrive.", ["十一時ごろ", "お昼ごろ", "少し遅れます"], ["十一時ごろ行きます。", "I'll come around eleven."]),
          s("rain", ["雨だったら、どうしましょうか？", "What shall we do if it rains?"], "Suggest a rain plan.", ["中止", "来週", "〜にしましょう"], ["雨なら、来週にしましょう。", "If it rains, let's make it next week."]),
          s("close", ["そうしましょう。じゃあ、日曜日に！", "Let's do that. See you Sunday!"], "Say goodbye and that you're looking forward to it.", ["楽しみにしています", "じゃあ、また"], ["楽しみにしています。じゃあ、また。", "I'm looking forward to it. See you."]),
        ],
        closing: { ja: "晴れるといいですね！", en: "Let's hope it's sunny!" },
      },
    ],
  },
];

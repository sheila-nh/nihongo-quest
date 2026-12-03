import { s } from "../missions";
import type { PatternMissions } from "./types";

/** Pattern practice missions, levels 0–1 (nouns, ます-stem). Every example answer uses the target pattern. */
export const PATTERN_MISSIONS_0_1: PatternMissions[] = [
  // ───────── Level 0 ─────────
  {
    slug: "wo-kudasai",
    missions: [
      {
        id: "wo-kudasai-cafe",
        title: "Café order",
        scene: "Order a drink, a cake and a straw at a café.",
        sakuraRole: "Café staff",
        steps: [
          s("drink", ["いらっしゃいませ。お飲み物は何にしますか？", "Welcome. What would you like to drink?"], "Order a drink using 〜をください.", ["コーヒー", "紅茶", "ジュース", "〜をください"], ["コーヒーをください。", "A coffee, please."]),
          s("food", ["ケーキもありますよ。", "We have cake too."], "Ask for a cake using 〜をください.", ["チーズケーキ", "チョコレートケーキ", "〜もください"], ["チーズケーキをください。", "A cheesecake, please."]),
          s("extra", ["ほかに何か必要ですか？", "Do you need anything else?"], "Ask for a straw or napkin using 〜をください.", ["ストロー", "ナプキン", "〜をください"], ["ストローをください。", "A straw, please."]),
        ],
        closing: { ja: "かしこまりました。お席でお待ちください。", en: "Certainly. Please wait at your seat." },
      },
      {
        id: "wo-kudasai-station",
        title: "At the ticket office",
        scene: "Buy a train ticket, then ask for a map and a receipt at the station window.",
        sakuraRole: "Station staff",
        steps: [
          s("ticket", ["こんにちは。どちらまでですか？", "Hello. Where to?"], "Ask for a ticket to a place using 〜をください.", ["大阪までの切符", "一枚", "〜をください"], ["大阪までの切符を一枚ください。", "One ticket to Osaka, please."]),
          s("timetable", ["はい、どうぞ。ほかに何かありますか？", "Here you are. Anything else?"], "Ask for a map using 〜をください.", ["地図", "駅の地図", "〜をください"], ["地図をください。", "A map, please."]),
          s("receipt", ["地図はこちらです。", "Here's the map."], "Ask for a receipt using 〜をください.", ["レシート", "領収書", "〜をください"], ["レシートをください。", "A receipt, please."]),
        ],
        closing: { ja: "どうぞ。お気をつけて。", en: "Here you go. Have a safe trip." },
      },
      {
        id: "wo-kudasai-izakaya",
        title: "Dinner at an izakaya",
        scene: "At an izakaya, order food, ask for water and get the bill.",
        sakuraRole: "Izakaya staff",
        steps: [
          s("food", ["ご注文はお決まりですか？", "Are you ready to order?"], "Order a dish using 〜をください.", ["焼き鳥", "枝豆", "からあげ", "〜をください"], ["焼き鳥をください。", "Yakitori, please."]),
          s("water", ["お飲み物はどうしますか？", "What would you like to drink?"], "Ask for water using 〜をください.", ["水", "お茶", "〜をください"], ["水をください。", "Water, please."]),
          s("bill", ["ほかにご注文はありますか？", "Anything else to order?"], "Ask for the bill using 〜をください.", ["お会計", "伝票", "〜をください"], ["お会計をください。", "The bill, please."]),
        ],
        closing: { ja: "ありがとうございました！またどうぞ。", en: "Thank you! Please come again." },
      },
    ],
  },
  {
    slug: "wa-arimasu-ka",
    missions: [
      {
        id: "wa-arimasu-ka-drugstore",
        title: "At the drugstore",
        scene: "Find cold medicine, masks and a smaller size at the drugstore.",
        sakuraRole: "Drugstore staff",
        steps: [
          s("medicine", ["いらっしゃいませ。何かお探しですか？", "Welcome. Are you looking for something?"], "Ask if they have cold medicine using 〜はありますか.", ["風邪薬", "頭痛の薬", "〜はありますか"], ["風邪薬はありますか？", "Do you have cold medicine?"]),
          s("mask", ["はい、こちらです。", "Yes, it's over here."], "Ask if they have masks too using 〜はありますか.", ["マスク", "目薬", "〜はありますか"], ["マスクはありますか？", "Do you have masks?"]),
          s("size", ["マスクはこの大きいサイズです。", "The masks are this large size."], "Ask if there's a smaller size using 〜はありますか.", ["小さいサイズ", "子ども用", "〜はありますか"], ["小さいサイズはありますか？", "Do you have a smaller size?"]),
        ],
        closing: { ja: "はい、ございます。こちらをどうぞ。", en: "Yes, we do. Here you are." },
      },
      {
        id: "wa-arimasu-ka-hotel",
        title: "Hotel front desk",
        scene: "Ask the hotel front desk about Wi-Fi, a towel and a place to eat.",
        sakuraRole: "Hotel receptionist",
        steps: [
          s("wifi", ["フロントです。どうなさいましたか？", "Front desk. How can I help?"], "Ask if there's Wi-Fi using 〜はありますか.", ["Wi-Fi", "パスワード", "〜はありますか"], ["Wi-Fiはありますか？", "Is there Wi-Fi?"]),
          s("towel", ["はい、パスワードはこちらです。", "Yes, here's the password."], "Ask if they have an extra towel using 〜はありますか.", ["タオル", "もう一枚", "〜はありますか"], ["タオルはもう一枚ありますか？", "Do you have one more towel?"]),
          s("restaurant", ["すぐお持ちします。", "I'll bring it right away."], "Ask if there's a restaurant nearby using 〜はありますか.", ["この近く", "レストラン", "コンビニ", "〜はありますか"], ["この近くにレストランはありますか？", "Is there a restaurant near here?"]),
        ],
        closing: { ja: "はい、ホテルの隣にございます。", en: "Yes, there's one right next to the hotel." },
      },
      {
        id: "wa-arimasu-ka-restaurant",
        title: "Eating out",
        scene: "At a restaurant, ask about an English menu, a vegetarian dish and a set lunch.",
        sakuraRole: "Restaurant staff",
        steps: [
          s("menu", ["いらっしゃいませ。こちらがメニューです。", "Welcome. Here's the menu."], "Ask if they have an English menu using 〜はありますか.", ["英語のメニュー", "写真のメニュー", "〜はありますか"], ["英語のメニューはありますか？", "Do you have an English menu?"]),
          s("veg", ["はい、どうぞ。", "Yes, here you go."], "Ask if they have a vegetarian dish using 〜はありますか.", ["ベジタリアンの料理", "肉なし", "〜はありますか"], ["ベジタリアンの料理はありますか？", "Do you have vegetarian dishes?"]),
          s("set", ["野菜カレーがおすすめですよ。", "The vegetable curry is recommended."], "Ask if there's a lunch set using 〜はありますか.", ["ランチセット", "サラダ", "〜はありますか"], ["ランチセットはありますか？", "Is there a lunch set?"]),
        ],
        closing: { ja: "はい、サラダと飲み物つきです。", en: "Yes, it comes with a salad and a drink." },
      },
    ],
  },
  {
    slug: "wa-doko",
    missions: [
      {
        id: "wa-doko-mall",
        title: "In the shopping mall",
        scene: "At the mall information desk, find the toilet, the food court and the exit.",
        sakuraRole: "Information desk staff",
        steps: [
          s("toilet", ["インフォメーションです。どうしましたか？", "Information. How can I help?"], "Ask where the toilet is using 〜はどこですか.", ["すみません", "トイレ", "〜はどこですか"], ["すみません、トイレはどこですか？", "Excuse me, where is the toilet?"]),
          s("food", ["トイレは二階です。", "The toilets are on the second floor."], "Ask where the food court is using 〜はどこですか.", ["フードコート", "レストラン", "〜はどこですか"], ["フードコートはどこですか？", "Where is the food court?"]),
          s("exit", ["フードコートは四階です。", "The food court is on the fourth floor."], "Ask where the exit to the station is using 〜はどこですか.", ["駅の出口", "エレベーター", "〜はどこですか"], ["駅の出口はどこですか？", "Where is the exit to the station?"]),
        ],
        closing: { ja: "一階の右です。どうぞごゆっくり。", en: "It's on the first floor, to the right. Enjoy your visit." },
      },
      {
        id: "wa-doko-cityhall",
        title: "At city hall",
        scene: "On your first visit to city hall, find the counters you need.",
        sakuraRole: "City hall guide",
        steps: [
          s("counter", ["こんにちは。今日はどうしましたか？", "Hello. What brings you here today?"], "Ask where the resident registration counter is using 〜はどこですか.", ["住民登録の窓口", "受付", "〜はどこですか"], ["住民登録の窓口はどこですか？", "Where is the resident registration counter?"]),
          s("form", ["三番の窓口です。", "It's counter number 3."], "Ask where the forms are using 〜はどこですか.", ["用紙", "紙", "〜はどこですか"], ["用紙はどこですか？", "Where are the forms?"]),
          s("pen", ["あちらの机にありますよ。", "They're on that desk over there."], "Ask where you can find a pen using 〜はどこですか.", ["ペン", "書く場所", "〜はどこですか"], ["ペンはどこですか？", "Where is a pen?"]),
        ],
        closing: { ja: "机の上にありますよ。どうぞ。", en: "There are some on the desk. Go ahead." },
      },
      {
        id: "wa-doko-supermarket",
        title: "Supermarket hunt",
        scene: "At the supermarket, ask a staff member where to find things.",
        sakuraRole: "Supermarket staff",
        steps: [
          s("rice", ["いらっしゃいませ。", "Welcome."], "Ask where the rice is using 〜はどこですか.", ["お米", "すみません", "〜はどこですか"], ["すみません、お米はどこですか？", "Excuse me, where is the rice?"]),
          s("soy", ["お米は奥の棚です。", "Rice is on the shelf at the back."], "Ask where the soy sauce is using 〜はどこですか.", ["しょうゆ", "調味料", "〜はどこですか"], ["しょうゆはどこですか？", "Where is the soy sauce?"]),
          s("register", ["しょうゆは五番の通路です。", "Soy sauce is in aisle 5."], "Ask where the self-checkout is using 〜はどこですか.", ["セルフレジ", "レジ", "〜はどこですか"], ["セルフレジはどこですか？", "Where is the self-checkout?"]),
        ],
        closing: { ja: "入口の近くにありますよ。", en: "It's near the entrance." },
      },
    ],
  },
  {
    slug: "de-onegai",
    missions: [
      {
        id: "de-onegai-delivery",
        title: "Sending a parcel",
        scene: "At the post office, choose how to send a parcel, the delivery time and how to pay.",
        sakuraRole: "Post office clerk",
        steps: [
          s("method", ["航空便と船便、どちらにしますか？", "Airmail or sea mail, which would you like?"], "Choose a method using 〜でお願いします.", ["航空便", "船便", "〜でお願いします"], ["航空便でお願いします。", "Airmail, please."]),
          s("time", ["時間はどうしますか？午前と午後があります。", "What delivery time? There's morning and afternoon."], "Choose a time slot using 〜でお願いします.", ["午前", "午後", "〜でお願いします"], ["午後でお願いします。", "Afternoon, please."]),
          s("payment", ["お支払いは現金ですか、カードですか？", "Paying by cash or card?"], "Choose how to pay using 〜でお願いします.", ["現金", "カード", "〜でお願いします"], ["カードでお願いします。", "By card, please."]),
        ],
        closing: { ja: "かしこまりました。こちらが控えです。", en: "Certainly. Here's your receipt slip." },
      },
      {
        id: "de-onegai-salon",
        title: "Hair salon",
        scene: "At a hair salon, choose the language, the style and the length.",
        sakuraRole: "Hairdresser",
        steps: [
          s("language", ["いらっしゃいませ。日本語と英語、どちらがいいですか？", "Welcome. Japanese or English, which do you prefer?"], "Choose a language using 〜でお願いします.", ["日本語", "英語", "やさしい日本語", "〜でお願いします"], ["やさしい日本語でお願いします。", "Simple Japanese, please."]),
          s("service", ["今日はカットだけですか？シャンプーもしますか？", "Just a cut today? Shampoo too?"], "Choose the service using 〜でお願いします.", ["カットだけ", "カットとシャンプー", "〜でお願いします"], ["カットとシャンプーでお願いします。", "A cut and shampoo, please."]),
          s("length", ["長さはどのくらいにしますか？", "How long would you like it?"], "Choose the length using 〜でお願いします.", ["短め", "このくらい", "三センチ", "〜でお願いします"], ["短めでお願いします。", "On the short side, please."]),
        ],
        closing: { ja: "かしこまりました。では、始めますね。", en: "Certainly. Let's get started." },
      },
      {
        id: "de-onegai-taxi",
        title: "Taking a taxi",
        scene: "In a taxi to Tokyo Station, choose the route, how to pay and how to get the receipt.",
        sakuraRole: "Taxi driver",
        steps: [
          s("route", ["東京駅ですね。高速道路を使いますか？早いですが、少し高いです。", "Tokyo Station. Shall I take the expressway? It's faster but a bit more expensive."], "Choose the route using 〜でお願いします.", ["高速", "下の道", "〜でお願いします"], ["高速でお願いします。", "The expressway, please."]),
          s("payment", ["着きました。2,800円です。", "We're here. It's 2,800 yen."], "Choose how to pay using 〜でお願いします.", ["カード", "Suica", "現金", "〜でお願いします"], ["Suicaでお願いします。", "By Suica, please."]),
          s("receipt", ["領収書は紙とメール、どちらにしますか？", "Paper receipt or by email?"], "Choose the receipt type using 〜でお願いします.", ["紙", "メール", "〜でお願いします"], ["紙でお願いします。", "Paper, please."]),
        ],
        closing: { ja: "ありがとうございました。お忘れ物のないように。", en: "Thank you. Don't forget anything." },
      },
    ],
  },
  {
    slug: "ga-wakarimasen",
    missions: [
      {
        id: "ga-wakarimasen-form",
        title: "A confusing form",
        scene: "At the ward office, say which parts of a form you don't understand.",
        sakuraRole: "Ward office staff",
        steps: [
          s("word", ["こちらの用紙に記入してください。", "Please fill in this form."], "Say you don't understand a word using 〜がわかりません.", ["この言葉", "意味", "〜がわかりません"], ["すみません、この言葉の意味がわかりません。", "Sorry, I don't understand what this word means."]),
          s("kanji", ["「世帯主」は家族の代表の人です。", "'Setainushi' means the head of the household."], "Say you can't read a kanji using 〜がわかりません.", ["この漢字", "読み方", "〜がわかりません"], ["この漢字の読み方がわかりません。", "I don't know how to read this kanji."]),
          s("where", ["「住所」です。住んでいる場所を書いてください。", "That's 'address'. Please write where you live."], "Say you don't know where to write it using 〜がわかりません.", ["どこに書くか", "書き方", "〜がわかりません"], ["書き方がわかりません。", "I don't know how to write it."]),
        ],
        closing: { ja: "大丈夫ですよ。一緒に書きましょう。", en: "That's OK. Let's fill it in together." },
      },
      {
        id: "ga-wakarimasen-work",
        title: "Instructions at work",
        scene: "At your part-time job, tell your manager what you don't understand.",
        sakuraRole: "Shift manager",
        steps: [
          s("instruction", ["じゃあ、この商品を棚に並べて、それから在庫を確認してね。", "So, put these products on the shelf, then check the stock."], "Say you don't understand a word using 〜がわかりません.", ["「在庫」", "意味", "〜がわかりません"], ["すみません、「在庫」がわかりません。", "Sorry, I don't understand 'zaiko'."]),
          s("machine", ["倉庫にある商品の数だよ。このレジも使ってね。", "It's the number of items in the storeroom. Use this register too."], "Say you don't know how to use the register using 〜がわかりません.", ["レジの使い方", "〜がわかりません"], ["レジの使い方がわかりません。", "I don't know how to use the register."]),
          s("schedule", ["あとで教えるね。来週のシフトはもう見た？", "I'll show you later. Have you seen next week's shift?"], "Say you don't know your shift using 〜がわかりません.", ["来週のシフト", "時間", "〜がわかりません"], ["来週のシフトがわかりません。", "I don't know my shift next week."]),
        ],
        closing: { ja: "わかった。あとで一緒に確認しよう。", en: "Got it. Let's check it together later." },
      },
      {
        id: "ga-wakarimasen-station",
        title: "Lost at the station",
        scene: "At a big station, tell the staff what you don't know so they can help.",
        sakuraRole: "Station staff",
        steps: [
          s("language", ["どうなさいましたか？", "What seems to be the problem?"], "Say you don't understand the announcement using 〜がわかりません.", ["アナウンス", "日本語", "〜がわかりません"], ["すみません、アナウンスがわかりません。", "Sorry, I don't understand the announcement."]),
          s("platform", ["電車が十分遅れています。どちらまでですか？", "The train is ten minutes late. Where are you going?"], "Say you don't know which platform using 〜がわかりません.", ["ホーム", "何番線", "〜がわかりません"], ["横浜に行きます。ホームがわかりません。", "I'm going to Yokohama. I don't know the platform."]),
          s("transfer", ["それなら、四番線です。品川で乗り換えてください。", "Then it's platform 4. Please change at Shinagawa."], "Say you don't understand how to transfer using 〜がわかりません.", ["乗り換え", "乗り換え方", "〜がわかりません"], ["乗り換えがわかりません。", "I don't understand the transfer."]),
        ],
        closing: { ja: "では、地図を書きますね。", en: "Then I'll draw you a map." },
      },
    ],
  },

  // ───────── Level 1 ─────────
  {
    slug: "masu",
    missions: [
      {
        id: "masu-routine",
        title: "Daily routine",
        scene: "Tell a coworker about your daily routine.",
        sakuraRole: "Coworker",
        steps: [
          s("morning", ["毎朝、何時に起きますか？", "What time do you get up every morning?"], "Say when you get up using 〜ます.", ["六時", "七時", "起きます"], ["毎朝、六時に起きます。", "I get up at six every morning."]),
          s("breakfast", ["そうですか。朝ご飯は食べますか？", "I see. Do you eat breakfast?"], "Say whether you eat breakfast using 〜ます or 〜ません.", ["パン", "食べます", "食べません"], ["はい、パンを食べます。", "Yes, I eat bread."]),
          s("commute", ["会社まで何で来ますか？", "How do you come to work?"], "Say how you get to work using 〜ます.", ["電車", "自転車", "来ます", "行きます"], ["電車で来ます。", "I come by train."]),
        ],
        closing: { ja: "そうですか。私は電車で来ます。", en: "I see. I come by train." },
      },
      {
        id: "masu-party",
        title: "Drinks invitation",
        scene: "At a welcome party, answer questions about what you drink and eat.",
        sakuraRole: "Coworker at a party",
        steps: [
          s("alcohol", ["ビール、飲みますか？", "Do you drink beer?"], "Say whether you drink alcohol using 〜ます or 〜ません.", ["飲みます", "お酒は飲みません", "ジュース"], ["すみません、お酒は飲みません。", "Sorry, I don't drink alcohol."]),
          s("food", ["わかりました。刺身は食べますか？", "Got it. Do you eat sashimi?"], "Say whether you eat sashimi using 〜ます or 〜ません.", ["刺身", "食べます", "食べません"], ["はい、よく食べます。", "Yes, I often eat it."]),
          s("home", ["今日は何時ごろ帰りますか？", "About what time will you go home today?"], "Say when you'll go home using 〜ます.", ["九時ごろ", "帰ります"], ["九時ごろ帰ります。", "I'll go home around nine."]),
        ],
        closing: { ja: "じゃあ、それまで楽しみましょう！", en: "Then let's enjoy ourselves until then!" },
      },
      {
        id: "masu-weekend",
        title: "Tomorrow's plans",
        scene: "Your neighbour asks about your plans for tomorrow.",
        sakuraRole: "Neighbour",
        steps: [
          s("plan", ["明日は休みですか？何をしますか？", "Is tomorrow your day off? What will you do?"], "Say what you'll do using 〜ます.", ["買い物します", "掃除します", "〜ます"], ["明日は買い物します。", "Tomorrow I'll go shopping."]),
          s("where", ["いいですね。どこに行きますか？", "Nice. Where will you go?"], "Say where you'll go using 〜ます.", ["駅前", "デパート", "行きます"], ["駅前のスーパーに行きます。", "I'll go to the supermarket by the station."]),
          s("cook", ["夜は自分で料理しますか？", "Will you cook for yourself in the evening?"], "Say whether you'll cook using 〜ます or 〜ません.", ["料理します", "作ります", "しません"], ["はい、カレーを作ります。", "Yes, I'll make curry."]),
        ],
        closing: { ja: "そうですか。いい休みにしてくださいね。", en: "I see. Have a nice day off." },
      },
    ],
  },
  {
    slug: "mashita",
    missions: [
      {
        id: "mashita-monday",
        title: "Monday morning",
        scene: "On Monday, tell a coworker what you did at the weekend.",
        sakuraRole: "Coworker",
        steps: [
          s("did", ["おはようございます。週末は何をしましたか？", "Good morning. What did you do at the weekend?"], "Say what you did using 〜ました.", ["映画を見ました", "買い物しました", "〜ました"], ["映画を見ました。", "I watched a movie."]),
          s("with", ["いいですね！だれと一緒でしたか？", "Nice! Who were you with?"], "Say who you went with using 〜ました.", ["友達と", "一人で", "行きました"], ["友達と行きました。", "I went with a friend."]),
          s("after", ["そのあと、何をしましたか？", "What did you do after that?"], "Say what you did afterwards using 〜ました.", ["ご飯を食べました", "帰りました", "〜ました"], ["一緒に晩ご飯を食べました。", "We had dinner together."]),
        ],
        closing: { ja: "楽しい週末でしたね。", en: "Sounds like a fun weekend." },
      },
      {
        id: "mashita-checklist",
        title: "Did you do it?",
        scene: "Before closing the shop, your manager checks that you did your tasks.",
        sakuraRole: "Shop manager",
        steps: [
          s("clean", ["床の掃除はしましたか？", "Did you clean the floor?"], "Say you did it using 〜ました.", ["しました", "もう", "掃除しました"], ["はい、もう掃除しました。", "Yes, I've already cleaned it."]),
          s("lights", ["電気は消しましたか？", "Did you turn off the lights?"], "Say whether you did it using 〜ました or 〜ませんでした.", ["消しました", "まだ", "消しませんでした"], ["はい、消しました。", "Yes, I turned them off."]),
          s("door", ["裏のドアは閉めましたか？", "Did you close the back door?"], "Say you closed it using 〜ました.", ["閉めました", "かぎ", "かけました"], ["はい、閉めました。かぎもかけました。", "Yes, I closed it. I locked it too."]),
        ],
        closing: { ja: "ありがとう。お疲れさまでした！", en: "Thanks. Good work today!" },
      },
      {
        id: "mashita-clinic",
        title: "At the clinic",
        scene: "Tell the doctor what happened and what you already did.",
        sakuraRole: "Doctor",
        steps: [
          s("when", ["どうしましたか？", "What's the matter?"], "Say when you caught a cold using 〜ました.", ["昨日", "風邪をひきました", "熱が出ました"], ["昨日、風邪をひきました。", "I caught a cold yesterday."]),
          s("medicine", ["薬は飲みましたか？", "Did you take any medicine?"], "Say whether you took medicine using 〜ました or 〜ませんでした.", ["飲みました", "飲みませんでした", "薬局の薬"], ["はい、薬局の薬を飲みました。", "Yes, I took medicine from the drugstore."]),
          s("sleep", ["昨日の夜はよく寝ましたか？", "Did you sleep well last night?"], "Say how you slept using 〜ました or 〜ませんでした.", ["よく寝ました", "あまり寝ませんでした"], ["あまり寝ませんでした。", "I didn't sleep much."]),
        ],
        closing: { ja: "では、薬を出しますね。今日はゆっくり休んでください。", en: "I'll prescribe some medicine. Rest well today." },
      },
    ],
  },
  {
    slug: "tai",
    missions: [
      {
        id: "tai-travel",
        title: "Dream trip",
        scene: "Chat with a friend about places in Japan you want to visit.",
        sakuraRole: "Friend",
        steps: [
          s("place", ["日本でどこに行きたいですか？", "Where do you want to go in Japan?"], "Say where you want to go using 〜たいです.", ["北海道", "沖縄", "行きたいです"], ["北海道に行きたいです。", "I want to go to Hokkaido."]),
          s("do", ["いいですね！そこで何をしたいですか？", "Nice! What do you want to do there?"], "Say what you want to do using 〜たいです.", ["スキー", "雪まつりを見たい", "〜たいです"], ["スキーをしたいです。", "I want to go skiing."]),
          s("eat", ["何を食べたいですか？", "What do you want to eat?"], "Say what you want to eat using 〜たいです.", ["カニ", "ラーメン", "食べたいです"], ["カニを食べたいです。", "I want to eat crab."]),
        ],
        closing: { ja: "いいですね！私も行きたくなりました。", en: "Sounds great! Now I want to go too." },
      },
      {
        id: "tai-lunch",
        title: "Choosing lunch",
        scene: "Decide with a coworker where to go for lunch.",
        sakuraRole: "Coworker",
        steps: [
          s("food", ["お昼、何を食べたいですか？", "What do you want for lunch?"], "Say what you want to eat using 〜たいです.", ["そば", "カレー", "食べたいです"], ["そばが食べたいです。", "I want to eat soba."]),
          s("place", ["近くの店と駅前の店、どっちに行きたいですか？", "The shop nearby or the one by the station, which do you want to go to?"], "Say where you want to go using 〜たいです.", ["近くの店", "駅前", "行きたいです"], ["近くの店に行きたいです。", "I want to go to the place nearby."]),
          s("time", ["何時に出たいですか？", "What time do you want to leave?"], "Say when you want to leave using 〜たいです.", ["十二時", "早く", "出たいです"], ["十二時に出たいです。", "I want to leave at twelve."]),
        ],
        closing: { ja: "じゃあ、その時間にロビーで！", en: "See you in the lobby then!" },
      },
      {
        id: "tai-school",
        title: "Language school interview",
        scene: "At a Japanese school, tell the teacher your learning goals.",
        sakuraRole: "Japanese teacher",
        steps: [
          s("goal", ["どうして日本語を勉強したいですか？", "Why do you want to study Japanese?"], "Say what you want to do with Japanese using 〜たいです.", ["日本で働きたい", "友達と話したい", "〜たいです"], ["日本の会社で働きたいです。", "I want to work at a Japanese company."]),
          s("skill", ["何を一番練習したいですか？", "What do you most want to practise?"], "Say what you want to practise using 〜たいです.", ["会話", "漢字", "練習したいです"], ["会話を練習したいです。", "I want to practise conversation."]),
          s("test", ["JLPTも受けたいですか？", "Do you want to take the JLPT too?"], "Say which level you want to take using 〜たいです.", ["N4", "N3", "受けたいです"], ["はい、N4を受けたいです。", "Yes, I want to take N4."]),
        ],
        closing: { ja: "わかりました。一緒にがんばりましょう！", en: "I see. Let's do our best together!" },
      },
    ],
  },
  {
    slug: "masen-ka",
    missions: [
      {
        id: "masen-ka-lunch",
        title: "Lunch invitation",
        scene: "Invite a new coworker to lunch and coffee.",
        sakuraRole: "New coworker",
        steps: [
          s("lunch", ["もう十二時ですね。お腹がすきました。", "It's already twelve. I'm hungry."], "Invite her to lunch using 〜ませんか.", ["一緒に", "昼ご飯", "食べませんか"], ["一緒に昼ご飯を食べませんか？", "Would you like to have lunch together?"]),
          s("where", ["いいですね！どこに行きますか？", "Sure! Where shall we go?"], "Suggest a place using 〜ませんか.", ["駅前の店", "行きませんか"], ["駅前のうどん屋に行きませんか？", "Why don't we go to the udon shop by the station?"]),
          s("coffee", ["おいしかったですね。まだ時間がありますね。", "That was good. We still have time."], "Invite her for coffee using 〜ませんか.", ["コーヒー", "飲みませんか"], ["コーヒーを飲みませんか？", "Would you like to get a coffee?"]),
        ],
        closing: { ja: "ぜひ！ありがとうございます。", en: "I'd love to! Thank you." },
      },
      {
        id: "masen-ka-weekend",
        title: "Weekend outing",
        scene: "Invite a friend to do something together at the weekend.",
        sakuraRole: "Friend",
        steps: [
          s("plan", ["今週末、ひまなんです。", "I'm free this weekend."], "Invite her to see a movie using 〜ませんか.", ["週末", "映画", "見ませんか"], ["じゃあ、一緒に映画を見ませんか？", "Then would you like to see a movie together?"]),
          s("time", ["いいですね！土曜日がいいです。", "Great! Saturday is good."], "Suggest meeting at a time using 〜ませんか.", ["一時", "会いませんか"], ["一時に駅で会いませんか？", "Shall we meet at the station at one?"]),
          s("after", ["映画のあと、どうしますか？", "What shall we do after the movie?"], "Invite her to dinner using 〜ませんか.", ["晩ご飯", "食べに行きませんか"], ["晩ご飯を食べに行きませんか？", "Why don't we go out for dinner?"]),
        ],
        closing: { ja: "いいですね。楽しみです！", en: "Sounds good. I'm looking forward to it!" },
      },
      {
        id: "masen-ka-neighbour",
        title: "Community event",
        scene: "Invite your neighbour to the local festival and to help with it.",
        sakuraRole: "Neighbour",
        steps: [
          s("festival", ["来週、近くの神社でお祭りがありますね。", "There's a festival at the nearby shrine next week."], "Invite her to go together using 〜ませんか.", ["一緒に", "行きませんか"], ["一緒に行きませんか？", "Would you like to go together?"]),
          s("yukata", ["いいですね！浴衣を着ますか？", "Lovely! Will you wear a yukata?"], "Suggest you both wear yukata using 〜ませんか.", ["浴衣", "着ませんか"], ["一緒に浴衣を着ませんか？", "Why don't we both wear yukata?"]),
          s("help", ["当日の朝は、みんなで準備をしますよ。", "On the morning of the festival, everyone helps set up."], "Invite her to go and help set up together using 〜ませんか.", ["朝", "準備", "一緒に", "手伝いに行きませんか"], ["朝、一緒に手伝いに行きませんか？", "Shall we go and help together in the morning?"]),
        ],
        closing: { ja: "ありがとう！みんな喜びますよ。", en: "Thank you! Everyone will be happy." },
      },
    ],
  },
  {
    slug: "mashou",
    missions: [
      {
        id: "mashou-moving",
        title: "Moving day",
        scene: "Help a friend move house and decide what to do next.",
        sakuraRole: "Friend who is moving",
        steps: [
          s("start", ["箱がたくさんありますね…。", "There are so many boxes…"], "Suggest starting using 〜ましょう.", ["始めましょう", "運びましょう"], ["じゃあ、始めましょう！", "OK, let's start!"]),
          s("break", ["ふう、疲れましたね。", "Phew, I'm tired."], "Suggest taking a break using 〜ましょう.", ["休みましょう", "少し"], ["少し休みましょう。", "Let's take a short break."]),
          s("food", ["もうお昼ですね。", "It's already lunchtime."], "Suggest ordering food using 〜ましょう.", ["ピザ", "頼みましょう", "食べましょう"], ["ピザを頼みましょう。", "Let's order pizza."]),
        ],
        closing: { ja: "いいですね！手伝ってくれてありがとう。", en: "Good idea! Thanks for helping me." },
      },
      {
        id: "mashou-meeting",
        title: "Team meeting",
        scene: "Help a coworker decide the plan for a team meeting.",
        sakuraRole: "Coworker",
        steps: [
          s("when", ["会議はいつにしますか？", "When shall we have the meeting?"], "Suggest a day using 〜ましょう.", ["月曜日", "しましょう"], ["月曜日の十時にしましょう。", "Let's make it Monday at ten."]),
          s("where", ["場所はどこがいいですか？", "Where would be good?"], "Suggest a room using 〜ましょう.", ["会議室", "オンライン", "しましょう"], ["オンラインでしましょう。", "Let's do it online."]),
          s("who", ["だれを呼びますか？", "Who shall we invite?"], "Suggest asking everyone using 〜ましょう.", ["みんな", "呼びましょう", "メールしましょう"], ["チームのみんなを呼びましょう。", "Let's invite the whole team."]),
        ],
        closing: { ja: "わかりました。メールを送っておきます。", en: "OK. I'll send the email." },
      },
      {
        id: "mashou-rain",
        title: "Rainy day picnic",
        scene: "Your picnic plan meets bad weather; decide together what to do.",
        sakuraRole: "Friend",
        steps: [
          s("rain", ["あ、雨が降ってきました！", "Oh, it's started raining!"], "Suggest going inside using 〜ましょう.", ["中に入りましょう", "あのカフェ"], ["あのカフェに入りましょう。", "Let's go into that café."]),
          s("order", ["何を飲みますか？", "What will you drink?"], "Suggest ordering something together using 〜ましょう.", ["ケーキ", "半分", "頼みましょう"], ["ケーキを一つ頼んで、半分にしましょう。", "Let's order one cake and share it."]),
          s("next", ["雨、やまないですね。", "The rain isn't stopping."], "Suggest another plan using 〜ましょう.", ["また今度", "来週", "行きましょう"], ["ピクニックは来週にしましょう。", "Let's do the picnic next week."]),
        ],
        closing: { ja: "そうしましょう。来週は晴れるといいですね。", en: "Let's. I hope it's sunny next week." },
      },
    ],
  },
  {
    slug: "kata",
    missions: [
      {
        id: "kata-office",
        title: "New at the office",
        scene: "On your first day, ask a coworker how to use the office equipment.",
        sakuraRole: "Coworker",
        steps: [
          s("copier", ["何かわからないことはありますか？", "Is there anything you don't know?"], "Ask how to use the copier using 〜方を教えてください.", ["コピー機", "使い方", "教えてください"], ["コピー機の使い方を教えてください。", "Please show me how to use the copier."]),
          s("card", ["ここを押すだけですよ。ほかには？", "You just press here. Anything else?"], "Ask how to use your ID card using 〜方を教えてください.", ["社員証", "使い方", "教えてください"], ["社員証の使い方を教えてください。", "Please tell me how to use the staff ID card."]),
          s("form", ["ドアにタッチします。", "You touch it on the door."], "Ask how to write the expense form using 〜方を教えてください.", ["交通費の書類", "書き方", "教えてください"], ["交通費の書類の書き方を教えてください。", "Please show me how to fill in the travel expense form."]),
        ],
        closing: { ja: "いいですよ。一緒に書きましょう。", en: "Sure. Let's fill it in together." },
      },
      {
        id: "kata-food",
        title: "Cooking class",
        scene: "At a Japanese cooking class, ask how to make and eat things.",
        sakuraRole: "Cooking teacher",
        steps: [
          s("make", ["今日はおにぎりを作りましょう。", "Today let's make onigiri."], "Ask how to make it using 〜方を教えてください.", ["作り方", "教えてください"], ["作り方を教えてください。", "Please show me how to make it."]),
          s("hold", ["まず手を水でぬらします。", "First, wet your hands with water."], "Ask how to hold the rice using 〜方を教えてください.", ["にぎり方", "持ち方", "教えてください"], ["にぎり方を教えてください。", "Please show me how to shape it."]),
          s("chopsticks", ["上手ですね！次はおみそ汁ですよ。", "Very good! Next is miso soup."], "Ask how to use chopsticks properly using 〜方を教えてください.", ["お箸", "持ち方", "教えてください"], ["お箸の正しい持ち方を教えてください。", "Please show me the right way to hold chopsticks."]),
        ],
        closing: { ja: "もちろん。見てくださいね。", en: "Of course. Watch me." },
      },
      {
        id: "kata-station",
        title: "Ticket machine trouble",
        scene: "At the station, ask the staff how to buy a ticket, charge your card and get somewhere.",
        sakuraRole: "Station staff",
        steps: [
          s("buy", ["どうしましたか？", "Can I help you?"], "Ask how to buy a ticket using 〜方を教えてください.", ["切符", "買い方", "教えてください"], ["切符の買い方を教えてください。", "Please tell me how to buy a ticket."]),
          s("charge", ["ここでお金を入れて、ボタンを押します。", "Put money in here and press the button."], "Ask how to top up your IC card using 〜方を教えてください.", ["Suica", "チャージの仕方", "教えてください"], ["Suicaのチャージの仕方を教えてください。", "Please tell me how to top up my Suica."]),
          s("route", ["このボタンです。どちらまで行きますか？", "This button. Where are you going?"], "Ask how to get to the airport using 〜方を教えてください.", ["空港", "行き方", "教えてください"], ["空港までの行き方を教えてください。", "Please tell me how to get to the airport."]),
        ],
        closing: { ja: "三番線の電車に乗ってください。乗り換えはありません。", en: "Take the train on platform 3. There's no transfer." },
      },
    ],
  },
  {
    slug: "ni-iku",
    missions: [
      {
        id: "ni-iku-errands",
        title: "Running errands",
        scene: "Your housemate asks where you're going; explain each errand.",
        sakuraRole: "Housemate",
        steps: [
          s("bank", ["あれ、出かけますか？", "Oh, are you going out?"], "Say you're going to withdraw money using 〜に行きます.", ["お金をおろし", "銀行", "〜に行きます"], ["はい、銀行にお金をおろしに行きます。", "Yes, I'm going to the bank to withdraw money."]),
          s("shop", ["そのあとは？", "And after that?"], "Say you're going to buy groceries using 〜に行きます.", ["買い物をし", "スーパー", "〜に行きます"], ["スーパーに買い物をしに行きます。", "I'm going to the supermarket to shop."]),
          s("post", ["じゃあ、この手紙もお願いできますか？", "Then could you take this letter too?"], "Say you'll go to the post office to send it using 〜に行きます.", ["出し", "郵便局", "〜に行きます"], ["いいですよ。郵便局に出しに行きます。", "Sure. I'll go to the post office to send it."]),
        ],
        closing: { ja: "ありがとう！気をつけてね。", en: "Thanks! Take care." },
      },
      {
        id: "ni-iku-afterwork",
        title: "After work",
        scene: "Your coworker asks about your plans after work.",
        sakuraRole: "Coworker",
        steps: [
          s("tonight", ["今日、仕事のあと何をしますか？", "What will you do after work today?"], "Say you're going out to eat using 〜に行きます.", ["友達と", "ご飯を食べ", "〜に行きます"], ["友達とご飯を食べに行きます。", "I'm going out to eat with a friend."]),
          s("tomorrow", ["いいですね。明日は？", "Nice. And tomorrow?"], "Say you're going to the gym to exercise using 〜に行きます.", ["ジム", "運動し", "〜に行きます"], ["ジムに運動しに行きます。", "I'm going to the gym to work out."]),
          s("weekend", ["元気ですね！週末は？", "So energetic! The weekend?"], "Say you're going to see something using 〜に行きます.", ["花火を見", "桜を見", "〜に行きます"], ["花火を見に行きます。", "I'm going to see fireworks."]),
        ],
        closing: { ja: "いいなあ。楽しんでくださいね。", en: "Lucky you. Have fun." },
      },
      {
        id: "ni-iku-holiday",
        title: "Summer holiday",
        scene: "Tell your teacher what you're going to do during the summer holiday.",
        sakuraRole: "Japanese teacher",
        steps: [
          s("trip", ["夏休みはどこかに行きますか？", "Are you going anywhere for summer break?"], "Say you're going to Kyoto to see temples using 〜に行きます.", ["京都", "お寺を見", "〜に行きます"], ["京都にお寺を見に行きます。", "I'm going to Kyoto to see temples."]),
          s("sea", ["いいですね。ほかには？", "Nice. Anything else?"], "Say you're going to the sea to swim using 〜に行きます.", ["海", "泳ぎ", "〜に行きます"], ["海に泳ぎに行きます。", "I'm going to the sea to swim."]),
          s("family", ["国には帰りますか？", "Will you go back to your country?"], "Say you're going home to see your family using 〜に行きます.", ["家族に会い", "国", "〜に行きます"], ["はい、国に家族に会いに行きます。", "Yes, I'm going home to see my family."]),
        ],
        closing: { ja: "楽しい夏休みになりますね。", en: "It'll be a lovely summer break." },
      },
    ],
  },
  {
    slug: "sugiru",
    missions: [
      {
        id: "sugiru-morning",
        title: "Morning after",
        scene: "The morning after a party, explain to a coworker why you feel bad.",
        sakuraRole: "Coworker",
        steps: [
          s("drink", ["おはよう。つかれていますね。", "Morning. You look tired."], "Say you drank too much using 〜すぎました.", ["昨日", "飲みすぎました"], ["昨日、飲みすぎました。", "I drank too much yesterday."]),
          s("eat", ["お腹も痛いですか？", "Does your stomach hurt too?"], "Say you ate too much using 〜すぎました.", ["焼肉", "食べすぎました"], ["はい、焼肉を食べすぎました。", "Yes, I ate too much yakiniku."]),
          s("sing", ["声も変ですよ。", "Your voice sounds strange too."], "Say you sang too much at karaoke using 〜すぎました.", ["カラオケ", "歌いすぎました"], ["カラオケで歌いすぎました。", "I sang too much at karaoke."]),
        ],
        closing: { ja: "今日は水をたくさん飲んでくださいね。", en: "Drink lots of water today." },
      },
      {
        id: "sugiru-shopping",
        title: "Shopping spree",
        scene: "Your friend sees your shopping bags; explain what happened.",
        sakuraRole: "Friend",
        steps: [
          s("buy", ["わあ、袋がたくさん！", "Wow, so many bags!"], "Say you bought too much using 〜すぎました.", ["セール", "買いすぎました"], ["セールで買いすぎました。", "I bought too much at the sale."]),
          s("money", ["お金は大丈夫ですか？", "Is your money OK?"], "Say you spent too much using 〜すぎました.", ["お金", "使いすぎました"], ["お金を使いすぎました…。", "I spent too much money…"]),
          s("walk", ["足も痛そうですね。", "Your feet look sore too."], "Say you walked too much using 〜すぎました.", ["一日中", "歩きすぎました"], ["一日中、歩きすぎました。", "I walked too much all day."]),
        ],
        closing: { ja: "今日はゆっくり休んでね。", en: "Take it easy today." },
      },
      {
        id: "sugiru-study",
        title: "Exam week",
        scene: "During exam week, tell your teacher why you're so tired.",
        sakuraRole: "Teacher",
        steps: [
          s("study", ["眠そうですね。大丈夫ですか？", "You look sleepy. Are you OK?"], "Say you studied too much using 〜すぎました.", ["昨日の夜", "勉強しすぎました"], ["昨日の夜、勉強しすぎました。", "I studied too much last night."]),
          s("coffee", ["コーヒーも飲みましたか？", "Did you drink coffee too?"], "Say you drank too much coffee using 〜すぎました.", ["コーヒー", "飲みすぎました"], ["はい、コーヒーを飲みすぎました。", "Yes, I drank too much coffee."]),
          s("phone", ["寝る前にスマホは見ましたか？", "Did you look at your phone before bed?"], "Say you looked at your phone too much using 〜すぎました.", ["スマホ", "見すぎました"], ["スマホを見すぎました。", "I looked at my phone too much."]),
        ],
        closing: { ja: "今日は早く寝てくださいね。", en: "Please go to bed early tonight." },
      },
    ],
  },
  {
    slug: "sou",
    missions: [
      {
        id: "sou-weather",
        title: "Cloudy sky",
        scene: "Leaving the office, talk with a coworker about the weather and the trains.",
        sakuraRole: "Coworker",
        steps: [
          s("rain", ["空が暗いですね。", "The sky is dark."], "Say it looks like it will rain using 〜そうです.", ["雨", "降りそうです"], ["雨が降りそうです。", "It looks like it's going to rain."]),
          s("train", ["電車は大丈夫かな…。", "I wonder if the trains are OK…"], "Say the train looks like it'll be late using 〜そうです.", ["電車", "遅れそうです"], ["電車が遅れそうです。", "It looks like the train will be late."]),
          s("umbrella", ["傘、持っていますか？", "Do you have an umbrella?"], "Say your old umbrella looks like it will break using 〜そうです.", ["古い傘", "壊れそうです"], ["持っていますが、古くて壊れそうです。", "I do, but it's old and looks like it'll break."]),
        ],
        closing: { ja: "じゃあ、コンビニで新しいのを買いましょう。", en: "Then let's buy a new one at the konbini." },
      },
      {
        id: "sou-kitchen",
        title: "In the kitchen",
        scene: "Cooking with a friend, warn her about what's about to happen.",
        sakuraRole: "Friend cooking with you",
        steps: [
          s("boil", ["お湯、見てくれますか？", "Can you watch the water?"], "Say the water looks like it'll boil over using 〜そうです.", ["お湯", "こぼれそうです"], ["あ、お湯がこぼれそうです！", "Oh, the water looks like it's going to boil over!"]),
          s("fall", ["ありがとう！そのお皿、取ってくれますか？", "Thanks! Can you pass that plate?"], "Say the plates look like they'll fall using 〜そうです.", ["お皿", "落ちそうです"], ["お皿が落ちそうです。気をつけて！", "The plates look like they'll fall. Careful!"]),
          s("done", ["ケーキはどうですか？", "How's the cake?"], "Say it looks like it'll be ready soon using 〜そうです.", ["もうすぐ", "できそうです"], ["もうすぐできそうです。", "It looks like it'll be done soon."]),
        ],
        closing: { ja: "よかった！おいしそうですね。", en: "Great! It looks delicious." },
      },
      {
        id: "sou-station",
        title: "Rush hour",
        scene: "At a crowded platform, chat with a friend about what's about to happen.",
        sakuraRole: "Friend",
        steps: [
          s("crowd", ["人が多いですね。", "There are so many people."], "Say the train looks like it'll be full using 〜そうです.", ["電車", "混みそうです"], ["電車がすごく混みそうです。", "It looks like the train will be really crowded."]),
          s("late", ["会議は十時からですよね？", "The meeting starts at ten, right?"], "Say you look like you'll be late using 〜そうです.", ["会議", "遅れそうです", "間に合わなそうです"], ["会議に遅れそうです。", "It looks like I'll be late for the meeting."]),
          s("battery", ["会社に電話したほうがいいですね。", "You'd better call the office."], "Say your phone battery looks like it will die using 〜そうです.", ["電池", "切れそうです"], ["でも、スマホの電池が切れそうです。", "But my phone battery looks like it's going to die."]),
        ],
        closing: { ja: "私のスマホを使ってください。", en: "Please use my phone." },
      },
    ],
  },
];

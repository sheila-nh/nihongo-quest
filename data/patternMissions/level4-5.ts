import { s } from "../missions";
import type { PatternMissions } from "./types";

/** Pattern-practice missions for Yasashii Phrase levels 4 (た-form) and 5 (dictionary form) */
export const PATTERN_MISSIONS_4_5: PatternMissions[] = [
  // ───────── Level 4 · た-form ─────────
  {
    slug: "ta-koto-ga-aru",
    missions: [
      {
        id: "ta-koto-ga-aru-food",
        title: "Food adventures",
        scene: "At lunch, a coworker asks about Japanese foods you've tried. Share your experiences.",
        sakuraRole: "Coworker at lunch",
        steps: [
          s("sushi", ["日本で、すしを食べたことがありますか？", "Have you ever eaten sushi in Japan?"], "Say whether you've eaten sushi, using 〜たことがあります.", ["食べたことがあります", "回転ずし", "まだありません"], ["はい、回転ずしで食べたことがあります。", "Yes, I've eaten it at a conveyor-belt sushi place."]),
          s("natto", ["じゃあ、納豆は？", "Then how about natto?"], "Say whether you've tried natto, using 〜たことがあります.", ["納豆", "食べたことがあります", "一回", "食べたことがありません"], ["一回食べたことがあります。ちょっと苦手でした。", "I've tried it once. I didn't really like it."]),
          s("other", ["ほかに、何かめずらしいものを食べたことがありますか？", "Have you eaten anything else unusual?"], "Name another food you've tried, using 〜たことがあります.", ["たこ焼き", "うなぎ", "馬刺し", "〜を食べたことがあります"], ["大阪でたこ焼きを食べたことがあります。", "I've eaten takoyaki in Osaka."]),
        ],
        closing: { ja: "いろいろ食べていますね！今度おいしい店を教えますよ。", en: "You've tried lots of things! I'll tell you about a good place next time." },
      },
      {
        id: "ta-koto-ga-aru-travel",
        title: "Places you've been",
        scene: "A friend is curious where you've travelled in Japan. Tell them about places you've visited.",
        sakuraRole: "Friend",
        steps: [
          s("kyoto", ["京都に行ったことがありますか？", "Have you ever been to Kyoto?"], "Say whether you've been to Kyoto, using 〜たことがあります.", ["京都", "行ったことがあります", "まだ行ったことがありません"], ["はい、去年行ったことがあります。", "Yes, I went last year."]),
          s("fuji", ["富士山を見たことがありますか？", "Have you ever seen Mt Fuji?"], "Say whether you've seen Mt Fuji, using 〜たことがあります.", ["富士山", "見たことがあります", "新幹線から"], ["新幹線から見たことがあります。", "I've seen it from the shinkansen."]),
          s("onsen", ["温泉に入ったことはありますか？", "Have you ever been in a hot spring?"], "Say whether you've been in an onsen, using 〜たことがあります.", ["温泉", "入ったことがあります", "入ったことがありません"], ["いいえ、まだ入ったことがありません。", "No, I've never been in one yet."]),
        ],
        closing: { ja: "じゃあ、今度一緒に温泉に行きましょう！", en: "Then let's go to a hot spring together sometime!" },
      },
      {
        id: "ta-koto-ga-aru-interview",
        title: "Work experience",
        scene: "At a part-time job interview, the manager asks about your past experience.",
        sakuraRole: "Shop manager (interviewer)",
        steps: [
          s("job", ["レストランで働いたことがありますか？", "Have you ever worked in a restaurant?"], "Say whether you've worked in a restaurant, using 〜たことがあります.", ["働いたことがあります", "国で", "カフェ"], ["はい、国でカフェで働いたことがあります。", "Yes, I've worked in a café back home."]),
          s("register", ["レジを使ったことはありますか？", "Have you ever used a cash register?"], "Say whether you've used a register, using 〜たことがあります.", ["レジ", "使ったことがあります", "ありません"], ["はい、使ったことがあります。", "Yes, I have."]),
          s("keigo", ["日本語で仕事をしたことはありますか？", "Have you ever worked in Japanese?"], "Answer honestly, using 〜たことがあります.", ["日本語で", "したことがあります", "まだありません", "練習しています"], ["まだしたことがありませんが、練習しています。", "I haven't yet, but I'm practising."]),
        ],
        closing: { ja: "わかりました。大丈夫、すぐ慣れますよ。", en: "I see. Don't worry, you'll get used to it quickly." },
      },
    ],
  },
  {
    slug: "ta-hou-ga-ii",
    missions: [
      {
        id: "ta-hou-ga-ii-sick",
        title: "A sick coworker",
        scene: "Your coworker feels unwell. Give them some advice.",
        sakuraRole: "Coworker who feels sick",
        steps: [
          s("rest", ["なんだか熱っぽいんです…。", "I feel a bit feverish…"], "Advise her to rest, using 〜たほうがいいです.", ["休んだほうがいいです", "早く帰った", "無理しないで"], ["今日は早く帰ったほうがいいですよ。", "You should go home early today."]),
          s("doctor", ["でも、明日も熱があったらどうしましょう？", "But what should I do if I still have a fever tomorrow?"], "Advise her to see a doctor, using 〜たほうがいいです.", ["病院に行った", "ほうがいいです", "薬を飲んだ"], ["病院に行ったほうがいいですよ。", "You should go to the hospital."]),
          s("sleep", ["今夜は何をしたらいいですか？", "What should I do tonight?"], "Give one more piece of advice, using 〜たほうがいいです.", ["早く寝た", "水を飲んだ", "ほうがいいです"], ["水をたくさん飲んで、早く寝たほうがいいです。", "You should drink lots of water and go to bed early."]),
        ],
        closing: { ja: "ありがとう。そうします。", en: "Thanks. I'll do that." },
      },
      {
        id: "ta-hou-ga-ii-newcomer",
        title: "Tips for a newcomer",
        scene: "A friend has just arrived in Japan and asks for practical tips.",
        sakuraRole: "Friend who just arrived",
        steps: [
          s("card", ["電車に乗るとき、毎回切符を買っています。", "I buy a ticket every time I take the train."], "Recommend an IC card, using 〜たほうがいいです.", ["Suica", "ICカードを買った", "ほうがいいです", "便利"], ["Suicaを買ったほうがいいですよ。便利です。", "You should get a Suica. It's convenient."]),
          s("garbage", ["ゴミの出し方がよくわかりません。", "I don't really understand how to put out the rubbish."], "Advise asking at city hall or a neighbour, using 〜たほうがいいです.", ["市役所", "聞いた", "ほうがいいです", "カレンダー"], ["市役所でゴミのカレンダーをもらったほうがいいです。", "You should get a rubbish calendar from city hall."]),
          s("booking", ["週末、人気のレストランに行きたいです。", "I want to go to a popular restaurant this weekend."], "Advise booking ahead, using 〜たほうがいいです.", ["予約した", "早めに", "ほうがいいです"], ["早めに予約したほうがいいですよ。", "You'd better book early."]),
        ],
        closing: { ja: "助かります！いろいろ教えてくれてありがとう。", en: "That helps! Thanks for teaching me so much." },
      },
      {
        id: "ta-hou-ga-ii-trip",
        title: "Packing for a trip",
        scene: "A friend is going hiking tomorrow and asks what to prepare.",
        sakuraRole: "Friend going hiking",
        steps: [
          s("umbrella", ["明日、雨が降るかもしれません。", "It might rain tomorrow."], "Advise taking an umbrella or raincoat, using 〜たほうがいいです.", ["傘を持っていった", "ほうがいいです", "レインコート"], ["傘を持っていったほうがいいですよ。", "You should take an umbrella."]),
          s("shoes", ["靴はサンダルで大丈夫ですか？", "Are sandals OK for shoes?"], "Advise proper shoes, using 〜たほうがいいです.", ["スニーカー", "はいた", "ほうがいいです"], ["スニーカーをはいたほうがいいです。", "You should wear sneakers."]),
          s("early", ["何時ごろ出発したらいいですか？", "About what time should I leave?"], "Advise leaving early, using 〜たほうがいいです.", ["早く出た", "朝", "ほうがいいです", "混む"], ["混むので、朝早く出たほうがいいです。", "It gets crowded, so you should leave early in the morning."]),
        ],
        closing: { ja: "わかりました。準備します！", en: "Got it. I'll get ready!" },
      },
    ],
  },
  {
    slug: "tara",
    missions: [
      {
        id: "tara-meetup",
        title: "Meeting up",
        scene: "You're meeting a friend later. Agree what each of you will do when things happen.",
        sakuraRole: "Friend",
        steps: [
          s("arrive", ["駅に着いたら、どうしますか？", "What will you do when you get to the station?"], "Say what you'll do when you arrive, using 〜たら.", ["着いたら", "電話します", "LINEします"], ["駅に着いたら、LINEします。", "When I get to the station, I'll send a LINE."]),
          s("late", ["もし電車が遅れたら？", "What if the train is late?"], "Say what you'll do if you're late, using 〜たら.", ["遅れたら", "連絡します", "先に"], ["電車が遅れたら、すぐ連絡します。", "If the train's late, I'll contact you right away."]),
          s("rain", ["雨が降ったら、どこに行きましょうか？", "If it rains, where shall we go?"], "Suggest a rainy-day plan, using 〜たら.", ["雨が降ったら", "カフェ", "映画館", "〜に行きましょう"], ["雨が降ったら、カフェに行きましょう。", "If it rains, let's go to a café."]),
        ],
        closing: { ja: "了解！じゃあ、あとでね。", en: "Got it! See you later." },
      },
      {
        id: "tara-work",
        title: "Finishing at work",
        scene: "Your manager checks your plan for the afternoon.",
        sakuraRole: "Manager at work",
        steps: [
          s("finish", ["その仕事、終わったらどうしますか？", "What will you do when you finish that work?"], "Say what you'll do after finishing, using 〜たら.", ["終わったら", "送ります", "見せます"], ["終わったら、メールで送ります。", "When I finish, I'll send it by email."]),
          s("question", ["わからないことがあったら？", "And if there's something you don't understand?"], "Say what you'll do, using 〜たら.", ["わからなかったら", "聞きます", "相談します"], ["わからなかったら、田中さんに聞きます。", "If I don't understand, I'll ask Mr Tanaka."]),
          s("home", ["今日は何時に帰りますか？", "What time will you go home today?"], "Say you'll go home once the work is done, using 〜たら.", ["仕事が終わったら", "帰ります", "六時ごろ"], ["仕事が終わったら、帰ります。たぶん六時ごろです。", "I'll go home when the work's done. Probably around six."]),
        ],
        closing: { ja: "了解です。よろしくお願いします。", en: "Understood. Thank you." },
      },
      {
        id: "tara-dreams",
        title: "If I had time…",
        scene: "A friend asks what you'd do in different situations. Share your plans.",
        sakuraRole: "Friend",
        steps: [
          s("holiday", ["来週休みになったら、何をしたいですか？", "If you got next week off, what would you want to do?"], "Say what you'd do, using 〜たら.", ["休みになったら", "旅行", "〜たいです"], ["休みになったら、沖縄に行きたいです。", "If I got time off, I'd want to go to Okinawa."]),
          s("money", ["お金がたくさんあったら？", "What if you had lots of money?"], "Say what you'd buy or do, using 〜たら.", ["お金があったら", "買いたいです", "家"], ["お金があったら、大きい家を買いたいです。", "If I had money, I'd buy a big house."]),
          s("fluent", ["日本語がペラペラになったら、何をしますか？", "When you're fluent in Japanese, what will you do?"], "Say what you'll do when you're fluent, using 〜たら.", ["上手になったら", "通訳", "日本の会社で働きます"], ["日本語が上手になったら、日本の会社で働きたいです。", "When my Japanese is good, I want to work at a Japanese company."]),
        ],
        closing: { ja: "すてきですね！がんばってください。", en: "That's lovely! Good luck." },
      },
    ],
  },
  {
    slug: "tari",
    missions: [
      {
        id: "tari-weekend",
        title: "Your weekend",
        scene: "A coworker asks what you usually do on weekends.",
        sakuraRole: "Coworker",
        steps: [
          s("weekend", ["週末はいつも何をしていますか？", "What do you usually do on weekends?"], "Give two examples of weekend activities, using 〜たり〜たりします.", ["映画を見たり", "買い物したり", "〜たり〜たりします"], ["映画を見たり、買い物したりします。", "I watch movies, go shopping, things like that."]),
          s("rainy", ["雨の日は？", "And on rainy days?"], "Give two rainy-day activities, using 〜たり〜たりします.", ["本を読んだり", "寝たり", "料理を作ったり"], ["家で本を読んだり、寝たりします。", "I read books at home, sleep, that kind of thing."]),
          s("friends", ["友達と会うときは、何をしますか？", "What do you do when you meet friends?"], "Give two activities with friends, using 〜たり〜たりします.", ["カラオケに行ったり", "ご飯を食べたり", "話したり"], ["カラオケに行ったり、ご飯を食べたりします。", "We go to karaoke, have dinner, and so on."]),
        ],
        closing: { ja: "楽しそうですね！", en: "Sounds fun!" },
      },
      {
        id: "tari-trip",
        title: "Back from a trip",
        scene: "You just came back from a trip. Tell a friend what you did there.",
        sakuraRole: "Friend",
        steps: [
          s("did", ["旅行、どうでしたか？何をしましたか？", "How was the trip? What did you do?"], "Give two things you did, using 〜たり〜たりしました.", ["お寺を見たり", "写真を撮ったり", "〜たり〜たりしました"], ["お寺を見たり、写真を撮ったりしました。", "I saw temples, took photos, and so on."]),
          s("food", ["おいしいものは食べましたか？", "Did you eat anything good?"], "Give two food experiences, using 〜たり〜たりしました.", ["ラーメンを食べたり", "地酒を飲んだり", "屋台"], ["ラーメンを食べたり、お酒を飲んだりしました。", "I ate ramen, had some sake, that kind of thing."]),
          s("evening", ["夜は何をしていましたか？", "What did you do in the evenings?"], "Give two evening activities, using 〜たり〜たりしました.", ["温泉に入ったり", "散歩したり", "休んだり"], ["温泉に入ったり、散歩したりしました。", "I went in the hot spring, took walks, and so on."]),
        ],
        closing: { ja: "いいなあ。私も行きたいです！", en: "Lucky you. I want to go too!" },
      },
      {
        id: "tari-job",
        title: "What's your job like?",
        scene: "At a party, someone asks what you do at work every day.",
        sakuraRole: "Guest at a party",
        steps: [
          s("work", ["お仕事では、どんなことをしていますか？", "What kind of things do you do at work?"], "Give two work tasks, using 〜たり〜たりします.", ["メールを書いたり", "会議に出たり", "〜たり〜たりします"], ["メールを書いたり、会議に出たりします。", "I write emails, attend meetings, and so on."]),
          s("lunch", ["昼休みは？", "And at lunch break?"], "Give two lunch-break activities, using 〜たり〜たりします.", ["お弁当を食べたり", "散歩したり", "スマホを見たり"], ["お弁当を食べたり、少し散歩したりします。", "I eat my bento, take a short walk, that kind of thing."]),
          s("after", ["仕事のあとは、何をしますか？", "What do you do after work?"], "Give two after-work activities, using 〜たり〜たりします.", ["ジムに行ったり", "日本語を勉強したり", "料理したり"], ["ジムに行ったり、日本語を勉強したりします。", "I go to the gym, study Japanese, and so on."]),
        ],
        closing: { ja: "忙しいですね！がんばってますね。", en: "You're busy! You're working hard." },
      },
    ],
  },
  {
    slug: "ta-bakari",
    missions: [
      {
        id: "ta-bakari-newcomer",
        title: "New in Japan",
        scene: "A neighbour asks about you. Explain that everything is very new.",
        sakuraRole: "Neighbour",
        steps: [
          s("arrived", ["日本は長いんですか？", "Have you been in Japan long?"], "Say you just arrived, using 〜たばかりです.", ["来たばかりです", "先月", "日本に"], ["いいえ、先月日本に来たばかりです。", "No, I just came to Japan last month."]),
          s("moved", ["このアパートには、いつから？", "Since when have you been in this apartment?"], "Say you just moved in, using 〜たばかりです.", ["引っ越したばかりです", "先週"], ["先週引っ越したばかりです。", "I just moved in last week."]),
          s("job", ["お仕事は慣れましたか？", "Have you got used to your job?"], "Say you just started, using 〜たばかりです.", ["始めたばかりです", "まだ", "慣れていません"], ["まだ始めたばかりなので、慣れていません。", "I only just started, so I'm not used to it yet."]),
        ],
        closing: { ja: "そうですか。困ったら、いつでも声をかけてくださいね。", en: "I see. If you're ever stuck, just let me know." },
      },
      {
        id: "ta-bakari-lunch",
        title: "Not hungry now",
        scene: "A coworker invites you to snacks and plans, but you just did those things.",
        sakuraRole: "Coworker",
        steps: [
          s("ate", ["お菓子、食べませんか？", "Would you like some snacks?"], "Decline because you just ate, using 〜たばかりです.", ["食べたばかりです", "お昼", "ありがとう"], ["ありがとうございます。でも、お昼を食べたばかりです。", "Thanks, but I just had lunch."]),
          s("coffee", ["じゃあ、コーヒーは？", "Then how about coffee?"], "Decline because you just had one, using 〜たばかりです.", ["飲んだばかりです", "さっき", "コーヒー"], ["さっき飲んだばかりなので、大丈夫です。", "I just had one, so I'm fine."]),
          s("email", ["そういえば、部長にメールしましたか？", "By the way, did you email the manager?"], "Say you just sent it, using 〜たばかりです.", ["送ったばかりです", "今", "ちょうど"], ["はい、今送ったばかりです。", "Yes, I just sent it."]),
        ],
        closing: { ja: "さすがですね！", en: "Nice work!" },
      },
      {
        id: "ta-bakari-phone",
        title: "Brand new phone",
        scene: "A friend notices your new things. Explain you just got them.",
        sakuraRole: "Friend",
        steps: [
          s("phone", ["あれ、スマホ新しいですね！", "Oh, your phone is new!"], "Say you just bought it, using 〜たばかりです.", ["買ったばかりです", "昨日"], ["はい、昨日買ったばかりです。", "Yes, I just bought it yesterday."]),
          s("setup", ["もう使い方はわかりますか？", "Do you know how to use it already?"], "Say you only just started using it, using 〜たばかりです.", ["使い始めたばかりです", "まだ", "よくわかりません"], ["使い始めたばかりなので、まだよくわかりません。", "I've only just started using it, so I don't really know yet."]),
          s("woke", ["今日は元気ないですね。", "You don't seem very lively today."], "Explain you just woke up, using 〜たばかりです.", ["起きたばかりです", "さっき", "眠い"], ["さっき起きたばかりなんです。", "I only just woke up."]),
        ],
        closing: { ja: "あはは、コーヒー飲みに行きましょう。", en: "Haha, let's go get a coffee." },
      },
    ],
  },
  {
    slug: "takke",
    missions: [
      {
        id: "takke-leaving",
        title: "Leaving the house",
        scene: "You and your housemate are heading out. You can't remember if you did everything.",
        sakuraRole: "Housemate",
        steps: [
          s("lock", ["さあ、出かけましょう！", "OK, let's head out!"], "Wonder aloud whether you locked the door, using 〜たっけ.", ["鍵", "閉めたっけ", "あれ？"], ["あれ？鍵、閉めたっけ？", "Huh? Did I lock the door?"]),
          s("light", ["鍵は大丈夫、閉めたよ。", "The lock's fine, I closed it."], "Wonder whether you turned off the light, using 〜たっけ.", ["電気", "消したっけ", "エアコン"], ["電気は消したっけ？", "Did I turn the light off?"]),
          s("time", ["それも消したよ。", "I turned that off too."], "Check what time the train was, using 〜たっけ.", ["電車", "何時だったっけ", "何分"], ["電車、何時だったっけ？", "What time was the train again?"]),
        ],
        closing: { ja: "十時十五分！急ごう！", en: "10:15! Let's hurry!" },
      },
      {
        id: "takke-office",
        title: "Did I send it?",
        scene: "At the office, check with a colleague about things you can't remember (polite 〜ましたっけ).",
        sakuraRole: "Colleague",
        steps: [
          s("meeting", ["午後の会議の準備、できましたか？", "Are you ready for the afternoon meeting?"], "Check what time the meeting was, using 〜でしたっけ.", ["会議", "何時でしたっけ", "どこ"], ["はい。会議は何時でしたっけ？", "Yes. What time was the meeting again?"]),
          s("sent", ["三時です。メールは送りましたか？", "Three o'clock. Did you send the email?"], "Say you can't remember if you sent them, using 〜ましたっけ.", ["送りましたっけ", "見てみます", "あれ"], ["あれ、もう送りましたっけ？見てみます。", "Hmm, did I already send them? I'll check."]),
          s("room", ["大丈夫、届いていましたよ。", "It's fine, they arrived."], "Check which room it is, using 〜でしたっけ.", ["会議室", "どこでしたっけ", "何階"], ["よかった。会議室はどこでしたっけ？", "Good. Which meeting room was it again?"]),
        ],
        closing: { ja: "三階のAです。一緒に行きましょう。", en: "Room A on the third floor. Let's go together." },
      },
      {
        id: "takke-name",
        title: "What was her name?",
        scene: "Chatting with a friend after a party, you can't remember some details.",
        sakuraRole: "Friend",
        steps: [
          s("name", ["昨日のパーティー、楽しかったね。", "Yesterday's party was fun, wasn't it?"], "Ask the name of someone you met, using 〜たっけ.", ["あの人", "名前", "何だったっけ"], ["うん。あの眼鏡の人、名前何だったっけ？", "Yeah. What was the name of that person with glasses again?"]),
          s("said", ["山田さんだよ。", "That's Yamada-san."], "Check whether you told her your plans, using 〜たっけ.", ["言ったっけ", "来月", "引っ越す"], ["そうだ！私、来月引っ越すって言ったっけ？", "Oh right! Did I tell you I'm moving next month?"]),
          s("paid", ["え、聞いてないよ！", "What, I didn't hear that!"], "Wonder whether you paid at the party, using 〜たっけ.", ["払ったっけ", "お金", "昨日"], ["ごめん。あ、昨日のお金、払ったっけ？", "Sorry. Oh, did I pay for yesterday?"]),
        ],
        closing: { ja: "払ったよ、大丈夫！引っ越しの話、聞かせて。", en: "You paid, it's fine! Tell me about the move." },
      },
    ],
  },

  // ───────── Level 5 · Dictionary form ─────────
  {
    slug: "koto-ga-dekiru",
    missions: [
      {
        id: "koto-ga-dekiru-shop",
        title: "Can I do that here?",
        scene: "At a shop, ask the clerk what you can do.",
        sakuraRole: "Shop clerk",
        steps: [
          s("card", ["いらっしゃいませ。", "Welcome."], "Ask whether you can pay by card, using 〜ことができますか.", ["カードで", "払うことができますか", "PayPay"], ["カードで払うことができますか？", "Can I pay by card?"]),
          s("coupon", ["はい、できます。", "Yes, you can."], "Ask whether you can use a coupon, using 〜ことができますか.", ["クーポン", "使う", "ことができますか"], ["このクーポンを使うことができますか？", "Can I use this coupon?"]),
          s("exchange", ["はい、使えますよ。", "Yes, you can use it."], "Ask whether you can change it for another size later, using 〜ことができますか.", ["あとで", "ほかのサイズに変える", "ことができますか"], ["あとで、ほかのサイズに変えることができますか？", "Can I change it for another size later?"]),
        ],
        closing: { ja: "レシートがあれば、一週間以内なら大丈夫です。", en: "With the receipt, it's fine within one week." },
      },
      {
        id: "koto-ga-dekiru-skills",
        title: "Your skills",
        scene: "A part-time job manager asks what you're able to do.",
        sakuraRole: "Shop manager",
        steps: [
          s("japanese", ["日本語はどのくらい話せますか？", "How well do you speak Japanese?"], "Say what you can do in Japanese, using 〜ことができます.", ["話すことができます", "少し", "簡単な会話"], ["簡単な会話をすることができます。", "I can have simple conversations."]),
          s("languages", ["ほかの言語は？", "Any other languages?"], "Say which languages you can speak, using 〜ことができます.", ["英語", "話すことができます", "〜語"], ["英語とインドネシア語を話すことができます。", "I can speak English and Indonesian."]),
          s("weekend", ["週末も働けますか？", "Can you work weekends too?"], "Say when you can work, using 〜ことができます.", ["働くことができます", "土曜日", "日曜日はちょっと"], ["土曜日なら働くことができます。", "I can work on Saturdays."]),
        ],
        closing: { ja: "いいですね。ぜひ一緒に働きましょう。", en: "Great. Let's work together." },
      },
      {
        id: "koto-ga-dekiru-library",
        title: "At the library",
        scene: "Register at the city library and ask what's possible there.",
        sakuraRole: "Library staff",
        steps: [
          s("borrow", ["図書館カードを作りますか？", "Would you like to make a library card?"], "Ask how many books you can borrow, using 〜ことができますか.", ["何冊", "借りることができますか"], ["はい。何冊借りることができますか？", "Yes. How many books can I borrow?"]),
          s("wifi", ["十冊まで借りることができます。", "You can borrow up to ten books."], "Ask whether you can use the Wi-Fi, using 〜ことができますか.", ["Wi-Fi", "使うことができますか"], ["Wi-Fiを使うことができますか？", "Can I use the Wi-Fi?"]),
          s("study", ["はい、無料です。", "Yes, it's free."], "Ask whether you can study here, using 〜ことができますか.", ["ここで", "勉強することができますか", "自習室"], ["ここで勉強することができますか？", "Can I study here?"]),
        ],
        closing: { ja: "二階に自習室がありますよ。", en: "There's a study room on the second floor." },
      },
    ],
  },
  {
    slug: "tsumori",
    missions: [
      {
        id: "tsumori-future",
        title: "Your future",
        scene: "A Japanese teacher asks about your plans after your studies.",
        sakuraRole: "Japanese teacher",
        steps: [
          s("after", ["卒業したら、どうしますか？", "What will you do after you graduate?"], "Say what you intend to do, using 〜つもりです.", ["日本で働く", "つもりです", "国に帰る"], ["日本で働くつもりです。", "I intend to work in Japan."]),
          s("where", ["いいですね。どこに住みたいですか？", "Nice. Where would you like to live?"], "Say where you intend to live or work, using 〜つもりです.", ["東京", "大阪", "住むつもりです"], ["東京に住むつもりです。", "I intend to live in Tokyo."]),
          s("jlpt", ["日本語の試験は受けますか？", "Will you take a Japanese exam?"], "Say your exam plan, using 〜つもりです.", ["N3", "受けるつもりです", "十二月"], ["十二月にN3を受けるつもりです。", "I intend to take N3 in December."]),
        ],
        closing: { ja: "応援していますよ！", en: "I'm rooting for you!" },
      },
      {
        id: "tsumori-holiday",
        title: "New Year holidays",
        scene: "A coworker asks about your plans for the New Year holidays.",
        sakuraRole: "Coworker",
        steps: [
          s("plan", ["お正月はどうしますか？", "What are you doing over New Year?"], "Say you intend to go back to your country, using 〜つもりです.", ["国に帰る", "つもりです", "家族に会う"], ["国に帰るつもりです。", "I intend to go back to my country."]),
          s("how", ["いつ出発しますか？", "When do you leave?"], "Say when you intend to leave, using 〜つもりです.", ["二十八日", "出発するつもりです"], ["二十八日に出発するつもりです。", "I intend to leave on the 28th."]),
          s("gift", ["お土産は何か買いますか？", "Will you buy any souvenirs?"], "Say what you intend to buy, using 〜つもりです.", ["お菓子", "買うつもりです", "抹茶"], ["抹茶のお菓子を買うつもりです。", "I intend to buy matcha sweets."]),
        ],
        closing: { ja: "いいですね。気をつけて帰ってくださいね。", en: "Nice. Have a safe trip home." },
      },
      {
        id: "tsumori-health",
        title: "New habits",
        scene: "A friend asks about your plans to get healthier.",
        sakuraRole: "Friend",
        steps: [
          s("exercise", ["最近、運動していますか？", "Have you been exercising lately?"], "Say what exercise you intend to start, using 〜つもりです.", ["ジムに通う", "つもりです", "走る"], ["来月からジムに通うつもりです。", "I intend to start going to the gym next month."]),
          s("food", ["食べ物は気をつけていますか？", "Are you careful about what you eat?"], "Say what you intend to do about food, using 〜つもりです.", ["自分で作る", "つもりです", "野菜"], ["これからは自分でご飯を作るつもりです。", "From now on I intend to cook for myself."]),
          s("sleep", ["夜はちゃんと寝ていますか？", "Are you sleeping properly at night?"], "Say what you intend to do about sleep, using 〜つもりです (or 〜ないつもりです).", ["早く寝る", "スマホを見ない", "つもりです"], ["寝る前にスマホを見ないつもりです。", "I intend not to look at my phone before bed."]),
        ],
        closing: { ja: "えらい！私もがんばります。", en: "Good for you! I'll try too." },
      },
    ],
  },
  {
    slug: "yotei",
    missions: [
      {
        id: "yotei-schedule",
        title: "This week's schedule",
        scene: "Your manager checks your schedule for the week.",
        sakuraRole: "Manager",
        steps: [
          s("monday", ["今週の予定を教えてください。月曜日は？", "Please tell me your schedule this week. Monday?"], "Say what's scheduled, using 〜予定です.", ["お客さんに会う", "予定です", "会議"], ["月曜日はお客さんに会う予定です。", "On Monday I'm scheduled to meet a client."]),
          s("wednesday", ["水曜日は？", "Wednesday?"], "Say what's scheduled, using 〜予定です.", ["大阪に行く", "会議がある", "予定です"], ["水曜日は大阪に行く予定です。", "On Wednesday I'm scheduled to go to Osaka."]),
          s("friday", ["金曜日は会議に出られますか？", "Can you come to the meeting on Friday?"], "Say your Friday schedule, using 〜予定です.", ["休む", "予定です", "午後"], ["すみません、金曜日は休む予定です。", "Sorry, I'm scheduled to be off on Friday."]),
        ],
        closing: { ja: "わかりました。じゃあ、木曜日に話しましょう。", en: "I see. Then let's talk on Thursday." },
      },
      {
        id: "yotei-move",
        title: "Moving house",
        scene: "At city hall, staff ask about your upcoming move.",
        sakuraRole: "City hall staff",
        steps: [
          s("when", ["いつ引っ越しますか？", "When are you moving?"], "Say when you're moving, using 〜予定です.", ["引っ越す", "予定です", "来月"], ["来月十日に引っ越す予定です。", "I'm scheduled to move on the 10th next month."]),
          s("where", ["どちらに引っ越しますか？", "Where are you moving to?"], "Say where you'll live, using 〜予定です.", ["横浜", "住む", "予定です"], ["横浜に住む予定です。", "I'm going to live in Yokohama."]),
          s("family", ["お一人ですか？", "Are you moving alone?"], "Say who you'll live with, using 〜予定です.", ["家族と", "住む予定です", "一人で"], ["いいえ、家族と一緒に住む予定です。", "No, I'm going to live with my family."]),
        ],
        closing: { ja: "では、こちらの書類に記入してください。", en: "Then please fill in this form." },
      },
      {
        id: "yotei-trip",
        title: "Travel plans",
        scene: "A friend asks about your trip next month.",
        sakuraRole: "Friend",
        steps: [
          s("where", ["来月、旅行するんですか？", "You're travelling next month?"], "Say where you're going, using 〜予定です.", ["北海道", "行く予定です"], ["はい、北海道に行く予定です。", "Yes, I'm planning to go to Hokkaido."]),
          s("how", ["何日間ですか？", "For how many days?"], "Say how long you'll stay, using 〜予定です.", ["三日間", "泊まる", "予定です"], ["三日間泊まる予定です。", "I'm planning to stay for three days."]),
          s("what", ["何をしますか？", "What will you do?"], "Say an activity you've planned, using 〜予定です.", ["スキーをする", "予定です", "雪まつり"], ["雪まつりを見る予定です。", "I'm planning to see the snow festival."]),
        ],
        closing: { ja: "写真、楽しみにしています！", en: "Looking forward to the photos!" },
      },
    ],
  },
  {
    slug: "mae-ni",
    missions: [
      {
        id: "mae-ni-routine",
        title: "Daily routine",
        scene: "A friend asks about your daily habits.",
        sakuraRole: "Friend",
        steps: [
          s("bed", ["寝る前に、いつも何をしますか？", "What do you always do before bed?"], "Say what you do before sleeping, using 〜前に.", ["寝る前に", "シャワーを浴びます", "本を読みます"], ["寝る前に、本を読みます。", "Before I sleep, I read a book."]),
          s("out", ["出かける前には？", "And before going out?"], "Say what you do before going out, using 〜前に.", ["出かける前に", "天気を見ます", "鍵"], ["出かける前に、天気を見ます。", "Before going out, I check the weather."]),
          s("eat", ["ご飯を食べる前に、何か言いますか？", "Do you say anything before eating?"], "Say what you say before eating, using 〜前に.", ["食べる前に", "いただきます", "言います"], ["はい、食べる前に「いただきます」と言います。", "Yes, before eating I say 'itadakimasu'."]),
        ],
        closing: { ja: "すっかり日本の生活ですね！", en: "You're totally living the Japanese life!" },
      },
      {
        id: "mae-ni-clinic",
        title: "Instructions at the clinic",
        scene: "A nurse explains the medicine. Repeat back when to do things.",
        sakuraRole: "Nurse",
        steps: [
          s("medicine", ["この薬は一日三回飲んでください。", "Please take this medicine three times a day."], "Check that you take it before meals, using 〜前に.", ["ご飯を食べる前に", "飲みますか"], ["ご飯を食べる前に飲みますか？", "Do I take it before eating?"]),
          s("bath", ["いいえ、食べたあとです。お風呂は大丈夫です。", "No, after eating. Baths are fine."], "Check whether to put the cream on before bed, using 〜前に.", ["寝る前に", "塗りますか", "クリーム"], ["このクリームは寝る前に塗りますか？", "Do I put this cream on before bed?"]),
          s("call", ["はい、そうです。", "Yes, that's right."], "Say you'll call before coming next time, using 〜前に.", ["来る前に", "電話します", "次"], ["次は来る前に電話します。", "Next time I'll call before coming."]),
        ],
        closing: { ja: "はい、お大事に。", en: "Yes. Take care." },
      },
      {
        id: "mae-ni-guest",
        title: "Visiting a Japanese home",
        scene: "A friend explains manners before you visit her family. Check what to do first.",
        sakuraRole: "Friend",
        steps: [
          s("shoes", ["明日、私の家に来ますね。", "You're coming to my home tomorrow, right?"], "Check that you take off your shoes before entering, using 〜前に.", ["入る前に", "靴を脱ぎますか"], ["家に入る前に、靴を脱ぎますか？", "Do I take off my shoes before going in?"]),
          s("call", ["はい、玄関で脱いでください。", "Yes, please take them off at the entrance."], "Say you'll message before arriving, using 〜前に.", ["着く前に", "連絡します", "LINE"], ["着く前に、LINEで連絡しますね。", "I'll send a LINE before I arrive."]),
          s("gift", ["ありがとう。何か持ってきますか？", "Thanks. Will you bring anything?"], "Say you'll buy a gift before going, using 〜前に.", ["行く前に", "お土産を買います", "ケーキ"], ["行く前に、ケーキを買っていきます。", "I'll buy a cake before I come."]),
        ],
        closing: { ja: "うれしい！家族も楽しみにしています。", en: "Lovely! My family is looking forward to it." },
      },
    ],
  },
  {
    slug: "no-ga-suki",
    missions: [
      {
        id: "no-ga-suki-hobbies",
        title: "Hobbies",
        scene: "At a language exchange, someone asks what you enjoy doing.",
        sakuraRole: "Language-exchange partner",
        steps: [
          s("hobby", ["趣味は何ですか？", "What are your hobbies?"], "Say what you like doing, using 〜のが好きです.", ["料理を作る", "のが好きです", "写真を撮る"], ["料理を作るのが好きです。", "I like cooking."]),
          s("weekend", ["週末はどこかに行きますか？", "Do you go anywhere on weekends?"], "Say what you like doing on weekends, using 〜のが好きです.", ["公園を歩く", "カフェに行く", "のが好きです"], ["公園を歩くのが好きです。", "I like walking in the park."]),
          s("music", ["音楽は聞きますか？", "Do you listen to music?"], "Say what you like doing with music, using 〜のが好きです.", ["歌う", "聞く", "のが好きです", "カラオケ"], ["はい、カラオケで歌うのが好きです。", "Yes, I like singing at karaoke."]),
        ],
        closing: { ja: "いいですね！今度、好きな曲を教えてください！", en: "Nice! Tell me your favourite songs sometime!" },
      },
      {
        id: "no-ga-suki-study",
        title: "How you like to learn",
        scene: "Your Japanese teacher asks how you like to study.",
        sakuraRole: "Japanese teacher",
        steps: [
          s("method", ["どうやって日本語を勉強するのが好きですか？", "How do you like to study Japanese?"], "Say how you like to study, using 〜のが好きです.", ["アニメを見る", "のが好きです", "話す"], ["アニメを見ながら勉強するのが好きです。", "I like studying while watching anime."]),
          s("kanji", ["漢字はどうですか？", "How about kanji?"], "Say whether you like writing kanji, using 〜のが好きです (or あまり好きじゃないです).", ["漢字を書く", "のが好きです", "あまり"], ["漢字を書くのはあまり好きじゃないです。", "I don't really like writing kanji."]),
          s("talk", ["日本人と話すのは？", "And talking with Japanese people?"], "Say you like talking with people, using 〜のが好きです.", ["話す", "のが好きです", "友達"], ["日本人の友達と話すのが大好きです。", "I love talking with Japanese friends."]),
        ],
        closing: { ja: "それが一番の勉強ですよ！", en: "That's the best way to study!" },
      },
      {
        id: "no-ga-suki-food",
        title: "Food talk",
        scene: "A coworker asks about your food habits.",
        sakuraRole: "Coworker",
        steps: [
          s("cook", ["料理はしますか？", "Do you cook?"], "Say whether you like cooking, using 〜のが好きです.", ["作る", "のが好きです", "国の料理"], ["はい、国の料理を作るのが好きです。", "Yes, I like making dishes from my country."]),
          s("eatout", ["外食はどうですか？", "How about eating out?"], "Say what kind of eating out you like, using 〜のが好きです.", ["新しい店を探す", "のが好きです", "ラーメン屋"], ["新しいラーメン屋を探すのが好きです。", "I like finding new ramen shops."]),
          s("sweets", ["甘いものは好きですか？", "Do you like sweets?"], "Say what you like doing with sweets, using 〜のが好きです.", ["ケーキを食べる", "コンビニスイーツ", "のが好きです"], ["コンビニのスイーツを食べるのが好きです。", "I like eating konbini desserts."]),
        ],
        closing: { ja: "わかる！今度、おすすめを教えてくださいね。", en: "Same! Tell me your favourites next time." },
      },
    ],
  },
  {
    slug: "koto-ni-shita",
    missions: [
      {
        id: "koto-ni-shita-resolution",
        title: "New Year's resolutions",
        scene: "A friend asks about your resolutions for the new year.",
        sakuraRole: "Friend",
        steps: [
          s("study", ["今年の目標は何ですか？", "What's your goal this year?"], "Say what you decided to do, using 〜ことにしました.", ["毎日", "勉強する", "ことにしました"], ["毎日日本語を勉強することにしました。", "I decided to study Japanese every day."]),
          s("health", ["健康のために何かしますか？", "Will you do anything for your health?"], "Say a health decision, using 〜ことにしました.", ["歩く", "ジムに行く", "ことにしました"], ["毎朝三十分歩くことにしました。", "I decided to walk thirty minutes every morning."]),
          s("stop", ["何かやめることはありますか？", "Is there anything you'll quit?"], "Say what you decided to stop, using 〜ないことにしました.", ["飲まない", "ことにしました", "お酒", "夜遅く"], ["夜遅くにコーヒーを飲まないことにしました。", "I decided not to drink coffee late at night."]),
        ],
        closing: { ja: "すごい！私も何か決めます。", en: "Amazing! I'll decide something too." },
      },
      {
        id: "koto-ni-shita-bike",
        title: "Getting around",
        scene: "A coworker notices changes in how you commute.",
        sakuraRole: "Coworker",
        steps: [
          s("bike", ["最近、自転車で来ていますね。", "You've been coming by bike lately."], "Say you decided to buy a bike, using 〜ことにしました.", ["自転車を買う", "ことにしました", "電車が混む"], ["電車が混むので、自転車を買うことにしました。", "The trains are crowded, so I decided to buy a bike."]),
          s("lunch", ["お弁当も持ってきていますね。", "You're bringing a bento too."], "Say you decided to make lunch, using 〜ことにしました.", ["お弁当を作る", "ことにしました", "お金"], ["お金がないので、お弁当を作ることにしました。", "I'm short on money, so I decided to make my own lunch."]),
          s("move", ["何か変わったんですか？", "Did something change?"], "Say a bigger decision, using 〜ことにしました.", ["引っ越す", "ことにしました", "会社の近く"], ["会社の近くに引っ越すことにしました。", "I decided to move close to the office."]),
        ],
        closing: { ja: "それはいいですね！楽になりますね。", en: "That's great! It'll be easier." },
      },
      {
        id: "koto-ni-shita-shop",
        title: "Making up your mind",
        scene: "At an electronics store, the clerk helps you choose. Tell them what you decided.",
        sakuraRole: "Electronics store clerk",
        steps: [
          s("model", ["こちらの二つ、どちらにしますか？", "Which of these two would you like?"], "Say which one you decided on, using 〜ことにしました.", ["こっちを買う", "ことにしました", "安い方"], ["安いほうを買うことにしました。", "I decided to buy the cheaper one."]),
          s("pointCard", ["ポイントカードを作りますか？", "Would you like to make a points card?"], "Say your decision about the points card, using 〜ことにしました.", ["作る", "作らない", "ことにしました"], ["ポイントカードを作ることにしました。", "I decided to make a points card."]),
          s("delivery", ["家に送ることもできますが…", "We can also send it to your home…"], "Say how you decided to get it home, using 〜ことにしました.", ["送ってもらう", "持って帰る", "ことにしました"], ["今日、持って帰ることにしました。", "I decided to take it home today."]),
        ],
        closing: { ja: "かしこまりました。ありがとうございます。", en: "Certainly. Thank you very much." },
      },
    ],
  },
  {
    slug: "koto-ni-natta",
    missions: [
      {
        id: "koto-ni-natta-transfer",
        title: "Big news at work",
        scene: "Tell a friend about a decision your company made for you.",
        sakuraRole: "Friend",
        steps: [
          s("news", ["何かニュースがあるんですか？", "Do you have some news?"], "Say you're being transferred to another city for work, using 〜ことになりました.", ["大阪に行く", "ことになりました", "会社で"], ["実は、仕事で大阪に行くことになりました。", "Actually, I'm being sent to Osaka for work."]),
          s("when", ["えっ、いつですか？", "What, when?"], "Say when, using 〜ことになりました.", ["四月から", "働く", "ことになりました"], ["四月から大阪で働くことになりました。", "It's been decided I'll work in Osaka from April."]),
          s("house", ["家はどうするんですか？", "What about your apartment?"], "Say what's been arranged, using 〜ことになりました.", ["会社のアパートに住む", "ことになりました"], ["会社のアパートに住むことになりました。", "It's been arranged that I'll live in a company apartment."]),
        ],
        closing: { ja: "さびしくなりますね。でも、遊びに行きます！", en: "I'll miss you. But I'll come visit!" },
      },
      {
        id: "koto-ni-natta-presentation",
        title: "You're presenting",
        scene: "Your teacher asks about your group project. Explain what's been decided.",
        sakuraRole: "Teacher",
        steps: [
          s("who", ["グループ発表は、だれが話しますか？", "Who's speaking for the group presentation?"], "Say it's been decided you'll present, using 〜ことになりました.", ["私が", "発表する", "ことになりました"], ["私が発表することになりました。", "It's been decided that I'll present."]),
          s("when", ["いつですか？", "When is it?"], "Say the date, using 〜ことになりました.", ["来週の金曜日", "する", "ことになりました"], ["来週の金曜日に発表することになりました。", "It's set for next Friday."]),
          s("lang", ["日本語で話しますか？", "Will you speak in Japanese?"], "Say what's been decided, using 〜ことになりました.", ["日本語で話す", "ことになりました", "英語"], ["はい、日本語で話すことになりました。", "Yes, it's been decided I'll speak in Japanese."]),
        ],
        closing: { ja: "すごい！練習、手伝いますよ。", en: "Wow! I'll help you practise." },
      },
      {
        id: "koto-ni-natta-shift",
        title: "Shift change",
        scene: "At your part-time job, tell a colleague about changes to your schedule.",
        sakuraRole: "Part-time colleague",
        steps: [
          s("shift", ["来週から時間が変わるって聞きました。", "I heard your hours change from next week."], "Say your new shift, using 〜ことになりました.", ["夜", "働く", "ことになりました"], ["はい、夜に働くことになりました。", "Yes, it's been decided I'll work nights."]),
          s("days", ["何曜日ですか？", "Which days?"], "Say which days, using 〜ことになりました.", ["月曜日と水曜日", "入る", "ことになりました"], ["月曜日と水曜日に入ることになりました。", "I'll be on Mondays and Wednesdays."]),
          s("training", ["新しい仕事もしますか？", "Will you do any new tasks?"], "Say a new task you've been given, using 〜ことになりました.", ["新人に教える", "レジをする", "ことになりました"], ["新人に仕事を教えることになりました。", "I've been asked to train new staff."]),
        ],
        closing: { ja: "すごい！がんばってくださいね。", en: "Great! Good luck." },
      },
    ],
  },
  {
    slug: "kamo",
    missions: [
      {
        id: "kamo-weather",
        title: "Unsure weather",
        scene: "Planning a picnic with a friend, but nothing is certain.",
        sakuraRole: "Friend",
        steps: [
          s("rain", ["明日のピクニック、天気は大丈夫ですか？", "Will the weather be OK for tomorrow's picnic?"], "Say it might rain, using 〜かもしれません.", ["雨が降る", "かもしれません", "午後"], ["午後、雨が降るかもしれません。", "It might rain in the afternoon."]),
          s("cold", ["服はどうしましょう？", "What should I wear?"], "Say it might be cold, using 〜かもしれません.", ["寒い", "かもしれません", "上着"], ["寒いかもしれませんから、上着を持ってきてください。", "It might be cold, so bring a jacket."]),
          s("crowded", ["公園は混みますか？", "Will the park be crowded?"], "Say it might be crowded, using 〜かもしれません.", ["混む", "かもしれません", "早く行きましょう"], ["日曜日なので、混むかもしれません。", "It's Sunday, so it might be crowded."]),
        ],
        closing: { ja: "じゃあ、早めに行きましょう！", en: "Then let's go early!" },
      },
      {
        id: "kamo-late",
        title: "Running late",
        scene: "Your train is delayed. Message your manager about what might happen.",
        sakuraRole: "Manager on the phone",
        steps: [
          s("late", ["もしもし、どうしましたか？", "Hello, what's up?"], "Say you might be late, using 〜かもしれません.", ["遅れる", "かもしれません", "電車が止まって"], ["すみません、電車が止まっていて、遅れるかもしれません。", "Sorry, the train has stopped and I might be late."]),
          s("howlong", ["どのくらい遅れそうですか？", "About how late will you be?"], "Guess the delay, using 〜かもしれません.", ["三十分", "かかる", "かもしれません"], ["三十分ぐらいかかるかもしれません。", "It might take about thirty minutes."]),
          s("meeting", ["十時の会議は大丈夫ですか？", "Will you make the ten o'clock meeting?"], "Say you might miss the start, using 〜かもしれません.", ["間に合わない", "かもしれません", "始めてください"], ["間に合わないかもしれません。先に始めてください。", "I might not make it. Please start without me."]),
        ],
        closing: { ja: "わかりました。気をつけて来てください。", en: "Understood. Come safely." },
      },
      {
        id: "kamo-party",
        title: "Maybe I'll come",
        scene: "A friend invites you to a party, but your plans aren't fixed.",
        sakuraRole: "Friend",
        steps: [
          s("come", ["土曜日のパーティー、来られますか？", "Can you come to the party on Saturday?"], "Say you might be able to come, using 〜かもしれません.", ["行ける", "かもしれません", "まだわかりません"], ["行けるかもしれませんが、まだわかりません。", "I might be able to come, but I don't know yet."]),
          s("why", ["何かあるんですか？", "Is something on?"], "Explain you might have work, using 〜かもしれません.", ["仕事がある", "かもしれません", "シフト"], ["バイトのシフトがあるかもしれません。", "I might have a shift at my part-time job."]),
          s("friend", ["もし来られたら、友達も一緒にどうぞ。", "If you can come, bring a friend too."], "Say a friend might join, using 〜かもしれません.", ["友達も", "来る", "かもしれません"], ["ありがとう。ルームメイトも来るかもしれません。", "Thanks. My roommate might come too."]),
        ],
        closing: { ja: "わかったら、連絡してくださいね。", en: "Let me know once you know." },
      },
    ],
  },
];

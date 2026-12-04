import { s } from "../missions";
import type { PatternMissions } from "./types";

/** Conversation practice for the patterns added in December 2026 (levels 3, 6, 7 and 8) */
export const PATTERN_MISSIONS_ADDED: PatternMissions[] = [
  {
    slug: "nai-hou-ga-ii",
    missions: [
      {
        id: "nai-hou-ga-ii-habits",
        title: "Healthy habits",
        scene: "A friend tells you about her habits. Advise her what not to do.",
        sakuraRole: "Friend",
        steps: [
          s("late", ["最近、夜遅くにラーメンを食べています。", "Lately I've been eating ramen late at night."], "Advise her not to eat late at night using 〜ないほうがいいです.", ["夜遅く", "食べないほうがいいです"], ["夜遅く食べないほうがいいですよ。", "You'd better not eat late at night."]),
          s("coffee", ["寝る前にコーヒーも飲みます。", "I also drink coffee before bed."], "Advise her not to drink coffee before bed using 〜ないほうがいいです.", ["寝る前に", "コーヒー", "飲まないほうがいいです"], ["寝る前にコーヒーは飲まないほうがいいです。", "You'd better not drink coffee before bed."]),
          s("phone", ["週末は一日中スマホを見ています。", "At weekends I look at my phone all day."], "Advise her not to look at her phone all day using 〜ないほうがいいです.", ["ずっと", "スマホ", "見ないほうがいいです"], ["ずっとスマホを見ないほうがいいですよ。", "You'd better not look at your phone all the time."]),
        ],
        closing: { ja: "そうですね。気をつけます！", en: "You're right. I'll be careful!" },
      },
      {
        id: "nai-hou-ga-ii-typhoon",
        title: "Typhoon tomorrow",
        scene: "A typhoon is coming. Your coworker asks for advice.",
        sakuraRole: "Coworker",
        steps: [
          s("out", ["明日、台風が来るそうですね。", "I hear a typhoon is coming tomorrow."], "Advise her not to go out tomorrow using 〜ないほうがいいです.", ["明日", "出かけないほうがいいです"], ["明日は出かけないほうがいいですね。", "We'd better not go out tomorrow."]),
          s("drive", ["車で会社に行こうと思っていたんですが…", "I was planning to drive to work, but…"], "Advise her not to drive using 〜ないほうがいいです.", ["車", "運転しないほうがいいです"], ["運転しないほうがいいですよ。", "You'd better not drive."]),
          s("balcony", ["ベランダに植木鉢がたくさんあります。", "I have lots of plant pots on my balcony."], "Advise her not to leave things on the balcony using 〜ないほうがいいです.", ["ベランダ", "置かないほうがいいです"], ["ベランダに物を置かないほうがいいです。", "You'd better not leave things on the balcony."]),
        ],
        closing: { ja: "そうですね。今日中に片付けます。", en: "Good point. I'll tidy up today." },
      },
      {
        id: "nai-hou-ga-ii-manners",
        title: "Manners in Japan",
        scene: "A friend who just arrived asks about Japanese manners.",
        sakuraRole: "Friend who just arrived",
        steps: [
          s("train", ["電車の中で電話してもいいですか？", "Can I talk on the phone on the train?"], "Say it's better not to talk on the phone on the train using 〜ないほうがいいです.", ["電車の中", "電話しないほうがいいです"], ["電車の中では電話しないほうがいいです。", "You'd better not make calls on the train."]),
          s("tip", ["レストランでチップをあげますか？", "Do people tip at restaurants?"], "Say it's better not to leave a tip using 〜ないほうがいいです.", ["チップ", "あげないほうがいいです"], ["チップはあげないほうがいいです。", "You'd better not leave a tip."]),
          s("chopsticks", ["お箸をご飯に立ててもいいですか？", "Can I stand my chopsticks up in the rice?"], "Say it's better not to stand chopsticks in rice using 〜ないほうがいいです.", ["お箸", "立てないほうがいいです"], ["お箸はご飯に立てないほうがいいです。", "You'd better not stand chopsticks in rice."]),
        ],
        closing: { ja: "知らなかった！教えてくれてありがとう。", en: "I didn't know! Thanks for telling me." },
      },
    ],
  },
  {
    slug: "naide-kita",
    missions: [
      {
        id: "naide-kita-sleepy",
        title: "A rough morning",
        scene: "You arrive at class looking tired. Tell your classmate what you skipped.",
        sakuraRole: "Classmate",
        steps: [
          s("sleep", ["眠そうですね。大丈夫ですか？", "You look sleepy. Are you OK?"], "Say you came without sleeping much using 〜ないで来ました.", ["あまり", "寝ないで来ました"], ["あまり寝ないで来ました。", "I came without much sleep."]),
          s("breakfast", ["朝ご飯は？", "And breakfast?"], "Say you came without eating breakfast using 〜ないで来ました.", ["朝ご飯", "食べないで来ました"], ["朝ご飯も食べないで来ました。", "I came without eating breakfast too."]),
          s("homework", ["宿題は大丈夫ですか？", "Is your homework OK?"], "Say you came without doing your homework using 〜ないで来ました.", ["宿題", "しないで来ました"], ["すみません、宿題をしないで来ました。", "Sorry, I came without doing my homework."]),
        ],
        closing: { ja: "大変ですね。今日はがんばりましょう。", en: "That's tough. Let's do our best today." },
      },
      {
        id: "naide-kita-clinic",
        title: "At the clinic",
        scene: "At the clinic reception, explain what you didn't do before coming.",
        sakuraRole: "Clinic receptionist",
        steps: [
          s("booking", ["予約はされていますか？", "Do you have an appointment?"], "Say you came without booking using 〜ないで来ました.", ["予約", "しないで来ました"], ["すみません、予約しないで来ました。", "Sorry, I came without an appointment."]),
          s("card", ["保険証はお持ちですか？", "Do you have your insurance card?"], "Say you came without bringing it using 〜ないで来ました.", ["保険証", "持たないで来ました"], ["保険証を持たないで来ました。", "I came without my insurance card."]),
          s("food", ["今朝は何か食べましたか？", "Did you eat anything this morning?"], "Say you came without eating anything using 〜ないで来ました.", ["何も", "食べないで来ました"], ["いいえ、何も食べないで来ました。", "No, I came without eating anything."]),
        ],
        closing: { ja: "わかりました。では、こちらでお待ちください。", en: "All right. Please wait over here." },
      },
      {
        id: "naide-kita-adventure",
        title: "Found the way",
        scene: "A friend is surprised you got here on your own. Tell her how you did it.",
        sakuraRole: "Friend",
        steps: [
          s("map", ["よく一人でここまで来られましたね！", "You managed to get here on your own!"], "Say you came without using a map using 〜ないで来ました.", ["地図", "使わないで来ました"], ["地図を使わないで来ました。", "I came without using a map."]),
          s("transfer", ["電車は乗り換えましたか？", "Did you change trains?"], "Say you came without changing trains using 〜ないで来ました.", ["乗り換えないで来ました"], ["いいえ、乗り換えないで来ました。", "No, I came without changing trains."]),
          s("tell", ["家族には言いましたか？", "Did you tell your family?"], "Say you came without telling anyone using 〜ないで来ました.", ["だれにも", "言わないで来ました"], ["だれにも言わないで来ました。", "I came without telling anyone."]),
        ],
        closing: { ja: "すごい冒険ですね！", en: "What an adventure!" },
      },
    ],
  },
  {
    slug: "pot-masen",
    missions: [
      {
        id: "pot-masen-allergy",
        title: "Ordering with an allergy",
        scene: "At a restaurant, tell the staff what you can't eat, drink or read.",
        sakuraRole: "Restaurant staff",
        steps: [
          s("eggs", ["ご注文はお決まりですか？", "Are you ready to order?"], "Say you can't eat eggs (allergy) using 〜(ら)れません.", ["卵", "アレルギー", "食べられません"], ["卵アレルギーで、卵が食べられません。", "I'm allergic to eggs, so I can't eat them."]),
          s("alcohol", ["かしこまりました。お飲み物はいかがですか？", "Certainly. Anything to drink?"], "Say you can't drink alcohol using 〜(ら)れません.", ["お酒", "飲めません"], ["お酒が飲めません。ウーロン茶をください。", "I can't drink alcohol. Oolong tea, please."]),
          s("menu", ["メニューは日本語だけですが、大丈夫ですか？", "The menu is only in Japanese. Is that OK?"], "Say you can't read kanji well using 〜(ら)れません.", ["漢字", "あまり", "読めません"], ["漢字があまり読めません。", "I can't read kanji very well."]),
        ],
        closing: { ja: "では、写真のメニューをお持ちしますね。", en: "Then I'll bring the picture menu." },
      },
      {
        id: "pot-masen-interview",
        title: "Part-time job interview",
        scene: "At a job interview, the manager asks what you can do. Say what you can't.",
        sakuraRole: "Shop manager (interviewer)",
        steps: [
          s("drive", ["車の運転はできますか？", "Can you drive?"], "Say you can't drive using 〜(ら)れません.", ["運転できません"], ["すみません、運転できません。", "Sorry, I can't drive."]),
          s("phone", ["日本語で電話はできますか？", "Can you handle phone calls in Japanese?"], "Say you can't speak well on the phone yet using 〜(ら)れません.", ["電話", "まだ", "話せません"], ["電話ではまだうまく話せません。", "I can't speak well on the phone yet."]),
          s("night", ["夜十時以降も働けますか？", "Can you work after ten at night?"], "Say you can't work after ten using 〜(ら)れません.", ["十時から", "働けません"], ["十時からは働けません。", "I can't work from ten."]),
        ],
        closing: { ja: "わかりました。昼のシフトにしましょう。", en: "Understood. Let's put you on day shifts." },
      },
      {
        id: "pot-masen-beach",
        title: "Beach invitation",
        scene: "A friend invites you to the beach. Explain what you can't do.",
        sakuraRole: "Friend",
        steps: [
          s("swim", ["週末、海に行きませんか？", "Shall we go to the beach this weekend?"], "Say you can't swim using 〜(ら)れません.", ["泳げません"], ["行きたいですけど、泳げません。", "I'd like to go, but I can't swim."]),
          s("spicy", ["大丈夫ですよ！バーベキューもします。辛いソースもありますよ。", "No problem! We'll have a barbecue too, with spicy sauce."], "Say you can't eat spicy food using 〜(ら)れません.", ["辛いもの", "食べられません"], ["辛いものは食べられません。", "I can't eat spicy food."]),
          s("early", ["朝六時に出発しますよ。", "We're leaving at six in the morning."], "Say you can't get up that early using 〜(ら)れません.", ["そんなに早く", "起きられません"], ["そんなに早く起きられません。", "I can't get up that early."]),
        ],
        closing: { ja: "あはは。じゃあ、九時にしましょう！", en: "Haha. Let's make it nine, then!" },
      },
    ],
  },
  {
    slug: "pot-nakatta",
    missions: [
      {
        id: "pot-nakatta-weekend",
        title: "A disappointing weekend",
        scene: "On Monday, a coworker asks about your weekend. Say what you couldn't do.",
        sakuraRole: "Coworker",
        steps: [
          s("sleep", ["疲れていますね。週末はどうでしたか？", "You look tired. How was your weekend?"], "Say you couldn't sleep well using 〜(ら)れなかった (polite: 〜(ら)れませんでした).", ["よく", "寝られませんでした"], ["隣がうるさくて、よく寝られませんでした。", "My neighbours were noisy, so I couldn't sleep well."]),
          s("movie", ["映画は見に行きましたか？", "Did you go to see the movie?"], "Say you couldn't buy a ticket using 〜(ら)れなかった (polite: 〜(ら)れませんでした).", ["チケット", "買えませんでした"], ["チケットが買えませんでした。", "I couldn't get a ticket."]),
          s("friend", ["友達には会えましたか？", "Did you get to see your friend?"], "Say you couldn't meet them using 〜(ら)れなかった (polite: 〜(ら)れませんでした).", ["忙しくて", "会えませんでした"], ["友達が忙しくて、会えませんでした。", "My friend was busy, so we couldn't meet."]),
        ],
        closing: { ja: "残念でしたね。来週はいい週末になるといいですね。", en: "Too bad. I hope next weekend is better." },
      },
      {
        id: "pot-nakatta-lasttrain",
        title: "Missed the last train",
        scene: "A friend asks how you got home last night.",
        sakuraRole: "Friend",
        steps: [
          s("train", ["昨日、どうやって帰ったんですか？", "How did you get home yesterday?"], "Say you couldn't catch the last train using 〜(ら)れなかった (polite: 〜(ら)れませんでした).", ["終電", "乗れませんでした"], ["終電に乗れませんでした。", "I couldn't catch the last train."]),
          s("taxi", ["えっ、タクシーは？", "What? A taxi?"], "Say you couldn't find a taxi either using 〜(ら)れなかった (polite: 〜(ら)れませんでした).", ["タクシー", "見つけられませんでした"], ["タクシーも見つけられませんでした。", "I couldn't find a taxi either."]),
          s("call", ["大変！家族に連絡しましたか？", "Oh no! Did you contact your family?"], "Say you couldn't call because your phone died using 〜(ら)れなかった (polite: 〜(ら)れませんでした).", ["電池", "電話できませんでした"], ["スマホの電池が切れて、電話できませんでした。", "My phone died, so I couldn't call."]),
        ],
        closing: { ja: "無事でよかったです！次はうちに泊まってください。", en: "I'm glad you're safe! Next time stay at my place." },
      },
      {
        id: "pot-nakatta-class",
        title: "Japanese class",
        scene: "Your teacher checks on last week's tasks.",
        sakuraRole: "Japanese teacher",
        steps: [
          s("essay", ["先週の作文、出せましたか？", "Were you able to hand in last week's essay?"], "Say you couldn't hand it in using 〜(ら)れなかった (polite: 〜(ら)れませんでした).", ["作文", "出せませんでした"], ["すみません、出せませんでした。", "Sorry, I couldn't hand it in."]),
          s("why", ["どうしてですか？", "Why not?"], "Say you couldn't understand the topic well using 〜(ら)れなかった (polite: 〜(ら)れませんでした).", ["テーマ", "理解できませんでした"], ["テーマがよく理解できませんでした。", "I couldn't understand the topic well."]),
          s("practice", ["発表の練習はできましたか？", "Were you able to practise your presentation?"], "Say you couldn't practise much using 〜(ら)れなかった (polite: 〜(ら)れませんでした).", ["あまり", "練習できませんでした"], ["あまり練習できませんでした。", "I couldn't practise much."]),
        ],
        closing: { ja: "わかりました。一緒にやりましょう。", en: "I see. Let's work on it together." },
      },
    ],
  },
  {
    slug: "pot-you-ni-naritai",
    missions: [
      {
        id: "pot-you-ni-naritai-goals",
        title: "This year's goals",
        scene: "A friend asks about your goals for the year.",
        sakuraRole: "Friend",
        steps: [
          s("speak", ["今年の目標は何ですか？", "What's your goal for this year?"], "Say you want to be able to speak Japanese well using 〜ようになりたいです.", ["日本語", "上手に", "話せるようになりたいです"], ["日本語が上手に話せるようになりたいです。", "I want to be able to speak Japanese well."]),
          s("kanji", ["いいですね！ほかには？", "Nice! Anything else?"], "Say you want to be able to read kanji using 〜ようになりたいです.", ["漢字", "読めるようになりたいです"], ["漢字が読めるようになりたいです。", "I want to be able to read kanji."]),
          s("cook", ["料理はどうですか？", "What about cooking?"], "Say you want to be able to cook Japanese food using 〜ようになりたいです.", ["和食", "作れるようになりたいです"], ["和食が作れるようになりたいです。", "I want to be able to cook Japanese food."]),
        ],
        closing: { ja: "応援していますよ！", en: "I'm rooting for you!" },
      },
      {
        id: "pot-you-ni-naritai-swim",
        title: "Swimming class",
        scene: "On your first day at swimming class, the coach asks about your goals.",
        sakuraRole: "Swimming coach",
        steps: [
          s("why", ["今日から水泳教室ですね。どうして始めたんですか？", "Today's your first class. Why did you start?"], "Say you want to be able to swim using 〜ようになりたいです.", ["泳げるようになりたいです"], ["泳げるようになりたいです。", "I want to be able to swim."]),
          s("distance", ["どのくらい泳ぎたいですか？", "How far would you like to swim?"], "Say you want to be able to swim 100 metres using 〜ようになりたいです.", ["百メートル", "泳げるようになりたいです"], ["百メートル泳げるようになりたいです。", "I want to be able to swim 100 metres."]),
          s("summer", ["夏までに、何かしたいことはありますか？", "Is there anything you'd like to do by summer?"], "Say you want to be able to swim in the sea using 〜ようになりたいです.", ["海で", "泳げるようになりたいです"], ["海で泳げるようになりたいです。", "I want to be able to swim in the sea."]),
        ],
        closing: { ja: "いい目標ですね。一緒にがんばりましょう！", en: "Great goals. Let's work hard together!" },
      },
      {
        id: "pot-you-ni-naritai-life",
        title: "Life in Japan",
        scene: "Your Japanese teacher asks what you want to be able to do in daily life.",
        sakuraRole: "Japanese teacher",
        steps: [
          s("cityhall", ["日本の生活で、何ができるようになりたいですか？", "What would you like to be able to do in daily life in Japan?"], "Say you want to be able to go to city hall on your own using 〜ようになりたいです.", ["一人で", "市役所", "行けるようになりたいです"], ["一人で市役所に行けるようになりたいです。", "I want to be able to go to city hall on my own."]),
          s("drive", ["いいですね。車はどうですか？", "Good. What about driving?"], "Say you want to be able to drive in Japan using 〜ようになりたいです.", ["日本で", "運転できるようになりたいです"], ["日本で運転できるようになりたいです。", "I want to be able to drive in Japan."]),
          s("email", ["仕事では？", "And at work?"], "Say you want to be able to write emails in Japanese using 〜ようになりたいです.", ["日本語で", "メール", "書けるようになりたいです"], ["日本語でメールが書けるようになりたいです。", "I want to be able to write emails in Japanese."]),
        ],
        closing: { ja: "少しずつできるようになりますよ。", en: "You'll get there little by little." },
      },
    ],
  },
  {
    slug: "you-ka",
    missions: [
      {
        id: "you-ka-neighbour",
        title: "Helping a neighbour",
        scene: "Your elderly neighbour is struggling with her shopping. Offer to help.",
        sakuraRole: "Elderly neighbour",
        steps: [
          s("bags", ["ふう、荷物が重いわ…", "Phew, my bags are heavy…"], "Offer to carry her bags using 〜ましょうか (casual: 〜(よ)うか？).", ["荷物", "持ちましょうか"], ["荷物、持ちましょうか。", "Shall I carry your bags?"]),
          s("door", ["ありがとう、助かるわ。ドアが開かなくて…", "Thank you, that helps. The door won't open…"], "Offer to open the door using 〜ましょうか (casual: 〜(よ)うか？).", ["ドア", "開けましょうか"], ["ドアを開けましょうか。", "Shall I open the door?"]),
          s("lift", ["あら、エレベーターが来ないわね。", "Oh, the lift isn't coming."], "Offer to wait with her using 〜ましょうか (casual: 〜(よ)うか？).", ["一緒に", "待ちましょうか"], ["一緒に待ちましょうか。", "Shall I wait with you?"]),
        ],
        closing: { ja: "本当に優しいわね。ありがとう。", en: "You're so kind. Thank you." },
      },
      {
        id: "you-ka-tourist",
        title: "A tourist at the shrine",
        scene: "A tourist needs a little help. Offer it.",
        sakuraRole: "Tourist",
        steps: [
          s("photo", ["すみません、写真を撮りたいんですが…", "Excuse me, I'd like to take a photo…"], "Offer to take a photo for her using 〜ましょうか (casual: 〜(よ)うか？).", ["写真", "撮りましょうか"], ["写真、撮りましょうか。", "Shall I take a photo for you?"]),
          s("again", ["ありがとうございます！後ろの山も入りますか？", "Thank you! Is the mountain behind me in it?"], "Offer to take another one from further away using 〜ましょうか (casual: 〜(よ)うか？).", ["もう一枚", "撮りましょうか"], ["もう一枚、遠くから撮りましょうか。", "Shall I take another one from further away?"]),
          s("guide", ["あと、駅までの道がわからなくて…", "Also, I don't know the way to the station…"], "Offer to show her the way to the station using 〜ましょうか (casual: 〜(よ)うか？).", ["駅まで", "案内しましょうか"], ["駅まで案内しましょうか。", "Shall I show you the way to the station?"]),
        ],
        closing: { ja: "ご親切に、ありがとうございました！", en: "That's very kind of you. Thank you!" },
      },
      {
        id: "you-ka-office",
        title: "A busy colleague",
        scene: "Your colleague has too much to do. Offer to help.",
        sakuraRole: "Colleague",
        steps: [
          s("copy", ["この資料、百部コピーしないと…", "I have to make a hundred copies of this…"], "Offer to help using 〜ましょうか (casual: 〜(よ)うか？).", ["手伝いましょうか"], ["手伝いましょうか。", "Shall I help?"]),
          s("mail", ["助かります！あと、部長にメールを送らないと…", "That'd help! And I need to email the manager…"], "Offer to send it for her using 〜ましょうか (casual: 〜(よ)うか？).", ["メール", "送りましょうか"], ["私がメールを送りましょうか。", "Shall I send the email?"]),
          s("window", ["それにしても、この部屋、寒いですね。", "This room is cold, isn't it?"], "Offer to close the window using 〜ましょうか (casual: 〜(よ)うか？).", ["窓", "閉めましょうか"], ["窓を閉めましょうか。", "Shall I close the window?"]),
        ],
        closing: { ja: "ありがとうございます。本当に助かりました。", en: "Thank you so much. You really helped." },
      },
    ],
  },
  {
    slug: "you-kana",
    missions: [
      {
        id: "you-kana-evening",
        title: "End of the workday",
        scene: "It's getting late at the office. Your coworker asks about your plans.",
        sakuraRole: "Coworker",
        steps: [
          s("home", ["もう七時ですね。", "It's already seven."], "Say you think you'll head home soon using 〜(よ)うかなと思います.", ["そろそろ", "帰ろうかなと思います"], ["そろそろ帰ろうかなと思います。", "I think I'll head home soon."]),
          s("dinner", ["晩ご飯はどうしますか？", "What will you do for dinner?"], "Say you think you'll buy a bento at the convenience store using 〜(よ)うかなと思います.", ["コンビニ", "お弁当", "買おうかなと思います"], ["コンビニでお弁当を買おうかなと思います。", "I think I'll buy a bento at the convenience store."]),
          s("rest", ["明日はお休みですよね？", "You're off tomorrow, right?"], "Say you think you'll rest at home using 〜(よ)うかなと思います.", ["家で", "ゆっくり", "休もうかなと思います"], ["家でゆっくり休もうかなと思います。", "I think I'll take it easy at home."]),
        ],
        closing: { ja: "いいですね。お疲れさまでした！", en: "Sounds good. Good work today!" },
      },
      {
        id: "you-kana-cafe",
        title: "At a café",
        scene: "You're at a café with a friend, deciding what to have and do.",
        sakuraRole: "Friend",
        steps: [
          s("drink", ["何にしますか？", "What will you have?"], "Say you think you'll have the matcha latte using 〜(よ)うかなと思います.", ["抹茶ラテ", "しようかなと思います"], ["抹茶ラテにしようかなと思います。", "I think I'll have the matcha latte."]),
          s("cake", ["ケーキも食べますか？", "Cake too?"], "Say you think you'll have the cheesecake using 〜(よ)うかなと思います.", ["チーズケーキ", "食べようかなと思います"], ["チーズケーキを食べようかなと思います。", "I think I'll have the cheesecake."]),
          s("after", ["このあとはどうしますか？", "What will you do after this?"], "Say you think you'll go to the bookshop using 〜(よ)うかなと思います.", ["本屋", "行こうかなと思います"], ["本屋に行こうかなと思います。", "I think I'll go to the bookshop."]),
        ],
        closing: { ja: "じゃあ、私も一緒に行こうかな。", en: "Then maybe I'll come with you." },
      },
      {
        id: "you-kana-hobby",
        title: "A new hobby",
        scene: "A friend asks if you've started anything new lately.",
        sakuraRole: "Friend",
        steps: [
          s("yoga", ["最近、何か新しいことを始めましたか？", "Have you started anything new lately?"], "Say you think you'll start yoga using 〜(よ)うかなと思います.", ["ヨガ", "始めようかなと思います"], ["ヨガを始めようかなと思います。", "I think I'll start yoga."]),
          s("gym", ["いいですね！どこでやるんですか？", "Nice! Where will you do it?"], "Say you think you'll join the gym by the station using 〜(よ)うかなと思います.", ["駅前のジム", "入ろうかなと思います"], ["駅前のジムに入ろうかなと思います。", "I think I'll join the gym by the station."]),
          s("mat", ["道具は何か必要ですか？", "Do you need any equipment?"], "Say you think you'll buy a yoga mat using 〜(よ)うかなと思います.", ["ヨガマット", "買おうかなと思います"], ["ヨガマットを買おうかなと思います。", "I think I'll buy a yoga mat."]),
        ],
        closing: { ja: "楽しそう！私もやってみようかな。", en: "Sounds fun! Maybe I'll try it too." },
      },
    ],
  },
  {
    slug: "you-to-omotta-kedo",
    missions: [
      {
        id: "you-to-omotta-kedo-rainy",
        title: "A rainy weekend",
        scene: "A friend asks about your weekend plans. Things didn't go as planned.",
        sakuraRole: "Friend",
        steps: [
          s("hike", ["週末、ハイキングに行きましたか？", "Did you go hiking at the weekend?"], "Say you were going to go, but it started raining using 〜(よ)うと思ったんですが (casual: 〜(よ)うと思ったけど).", ["行こうと思ったんですが", "雨"], ["行こうと思ったんですが、雨が降ってきました。", "I was going to go, but it started raining."]),
          s("cake", ["残念！じゃあ、家で何をしましたか？", "Too bad! So what did you do at home?"], "Say you were going to make a cake, but there were no eggs using 〜(よ)うと思ったんですが (casual: 〜(よ)うと思ったけど).", ["ケーキ", "作ろうと思ったんですが", "卵"], ["ケーキを作ろうと思ったんですが、卵がありませんでした。", "I was going to make a cake, but there were no eggs."]),
          s("movie", ["映画は見ましたか？", "Did you watch a movie?"], "Say you were going to watch one, but fell asleep using 〜(よ)うと思ったんですが (casual: 〜(よ)うと思ったけど).", ["見ようと思ったんですが", "寝てしまいました"], ["見ようと思ったんですが、寝てしまいました。", "I was going to, but I fell asleep."]),
        ],
        closing: { ja: "あはは、ゆっくりできたならよかったです。", en: "Haha, at least you got some rest." },
      },
      {
        id: "you-to-omotta-kedo-shopping",
        title: "Sold out",
        scene: "A coworker asks about the new phone you wanted.",
        sakuraRole: "Coworker",
        steps: [
          s("buy", ["新しいスマホ、買いましたか？", "Did you buy the new phone?"], "Say you were going to buy it, but it was sold out using 〜(よ)うと思ったんですが (casual: 〜(よ)うと思ったけど).", ["買おうと思ったんですが", "売り切れ"], ["買おうと思ったんですが、売り切れでした。", "I was going to buy it, but it was sold out."]),
          s("reserve", ["えっ、予約はできないんですか？", "What? Can't you reserve one?"], "Say you were going to reserve one, but it was already full using 〜(よ)うと思ったんですが (casual: 〜(よ)うと思ったけど).", ["予約しようと思ったんですが", "いっぱい"], ["予約しようと思ったんですが、もういっぱいでした。", "I was going to reserve one, but they were already full."]),
          s("other", ["じゃあ、ほかの店は？", "What about another shop?"], "Say you were going to go to another shop, but it's closed today using 〜(よ)うと思ったんですが (casual: 〜(よ)うと思ったけど).", ["ほかの店", "行こうと思ったんですが", "休み"], ["ほかの店に行こうと思ったんですが、今日は休みでした。", "I was going to go to another shop, but it's closed today."]),
        ],
        closing: { ja: "大変でしたね。来週また探しましょう。", en: "That's rough. Let's look again next week." },
      },
      {
        id: "you-to-omotta-kedo-work",
        title: "Explaining to your manager",
        scene: "Your manager asks about some tasks. Explain what happened.",
        sakuraRole: "Manager",
        steps: [
          s("reply", ["昨日のメール、見ましたか？", "Did you see yesterday's email?"], "Say you were going to reply, but your computer broke using 〜(よ)うと思ったんですが (casual: 〜(よ)うと思ったけど).", ["返事しようと思ったんですが", "パソコン"], ["返事しようと思ったんですが、パソコンが壊れてしまいました。", "I was going to reply, but my computer broke."]),
          s("slides", ["そうでしたか。会議の資料は？", "I see. And the meeting slides?"], "Say you were going to finish them yesterday, but ran out of time using 〜(よ)うと思ったんですが (casual: 〜(よ)うと思ったけど).", ["昨日", "終わらせようと思ったんですが", "時間"], ["昨日終わらせようと思ったんですが、時間が足りませんでした。", "I was going to finish them yesterday, but I ran out of time."]),
          s("early", ["今日は早く帰れますか？", "Can you go home early today?"], "Say you were going to go home early, but there's a meeting using 〜(よ)うと思ったんですが (casual: 〜(よ)うと思ったけど).", ["早く帰ろうと思ったんですが", "会議"], ["早く帰ろうと思ったんですが、会議があります。", "I was going to go home early, but there's a meeting."]),
        ],
        closing: { ja: "わかりました。無理しないでくださいね。", en: "I see. Don't overdo it." },
      },
    ],
  },
  {
    slug: "ba-ii-desu-ka",
    missions: [
      {
        id: "ba-ii-desu-ka-cityhall",
        title: "At city hall",
        scene: "You just moved. Ask the city hall clerk what to do.",
        sakuraRole: "City hall clerk",
        steps: [
          s("what", ["こんにちは。今日はどうされましたか？", "Hello. How can I help you today?"], "Say you moved and ask what you should do using 〜ばいいですか.", ["引っ越しました", "どうすればいいですか"], ["引っ越したんですが、どうすればいいですか。", "I've moved. What should I do?"]),
          s("where", ["まず、この用紙に記入してください。", "First, please fill in this form."], "Ask where you should write your address using 〜ばいいですか.", ["住所", "どこに", "書けばいいですか"], ["住所はどこに書けばいいですか。", "Where should I write my address?"]),
          s("wait", ["ここです。それから、三番の窓口に出してください。", "Here. Then please hand it in at window 3."], "Ask how long you should wait using 〜ばいいですか.", ["どのくらい", "待てばいいですか"], ["どのくらい待てばいいですか。", "How long should I wait?"]),
        ],
        closing: { ja: "十分くらいです。お名前をお呼びしますね。", en: "About ten minutes. We'll call your name." },
      },
      {
        id: "ba-ii-desu-ka-station",
        title: "To the airport",
        scene: "At the station, ask the staff how to get to the airport.",
        sakuraRole: "Station staff",
        steps: [
          s("train", ["どうしましたか？", "Can I help you?"], "Ask which train you should take to the airport using 〜ばいいですか.", ["空港", "どの電車", "乗ればいいですか"], ["空港まで、どの電車に乗ればいいですか。", "Which train should I take to the airport?"]),
          s("ticket", ["三番線の快速です。", "The rapid service on platform 3."], "Ask where you should buy a ticket using 〜ばいいですか.", ["切符", "どこで", "買えばいいですか"], ["切符はどこで買えばいいですか。", "Where should I buy a ticket?"]),
          s("transfer", ["あちらの券売機です。", "At the ticket machines over there."], "Ask where you should change trains using 〜ばいいですか.", ["どこで", "乗り換えればいいですか"], ["どこで乗り換えればいいですか。", "Where should I change trains?"]),
        ],
        closing: { ja: "乗り換えはありませんよ。そのまま行けます。", en: "There's no change. It goes straight there." },
      },
      {
        id: "ba-ii-desu-ka-garbage",
        title: "Rubbish rules",
        scene: "Your neighbour explains the rubbish rules. Ask what to do.",
        sakuraRole: "Neighbour",
        steps: [
          s("when", ["こんにちは。何か困っていますか？", "Hello. Is something wrong?"], "Ask when you should put out the rubbish using 〜ばいいですか.", ["ゴミ", "いつ", "出せばいいですか"], ["ゴミはいつ出せばいいですか。", "When should I put out the rubbish?"]),
          s("bottles", ["燃えるゴミは月曜日と木曜日ですよ。", "Burnable rubbish is Mondays and Thursdays."], "Ask where you should put out bottles using 〜ばいいですか.", ["ビン", "どこに", "出せばいいですか"], ["ビンはどこに出せばいいですか。", "Where should I put out bottles?"]),
          s("bag", ["あそこのゴミ置き場です。", "At the rubbish point over there."], "Ask which bag you should use using 〜ばいいですか.", ["どの袋", "使えばいいですか"], ["どの袋を使えばいいですか。", "Which bag should I use?"]),
        ],
        closing: { ja: "市の指定の袋ですよ。コンビニで買えます。", en: "The city's official bags. You can buy them at a convenience store." },
      },
    ],
  },
  {
    slug: "ba-daijoubu",
    missions: [
      {
        id: "ba-daijoubu-dinner",
        title: "A worried friend",
        scene: "A friend is worried about Friday's dinner. Reassure her.",
        sakuraRole: "Friend",
        steps: [
          s("crowded", ["金曜日のレストラン、混んでいるかな…", "I wonder if the restaurant will be crowded on Friday…"], "Reassure her that it's fine if she books using 〜ば大丈夫です.", ["予約すれば大丈夫です"], ["予約すれば大丈夫ですよ。", "It's fine if you book."]),
          s("late", ["遅れたらどうしよう…", "What if I'm late…"], "Reassure her that it's fine if she leaves early using 〜ば大丈夫です.", ["早く出れば大丈夫です"], ["早く出れば大丈夫ですよ。", "It's fine if you leave early."]),
          s("menu", ["日本語のメニューが読めるか心配です。", "I'm worried I can't read the Japanese menu."], "Reassure her that it's fine if she asks the staff using 〜ば大丈夫です.", ["店員さん", "聞けば大丈夫です"], ["店員さんに聞けば大丈夫です。", "It's fine if you ask the staff."]),
        ],
        closing: { ja: "そうですね。安心しました！", en: "You're right. That's a relief!" },
      },
      {
        id: "ba-daijoubu-meeting",
        title: "First meeting nerves",
        scene: "A new colleague is nervous about her first meeting. Reassure her.",
        sakuraRole: "New colleague",
        steps: [
          s("prepare", ["明日、初めての会議です。緊張します…", "Tomorrow's my first meeting. I'm nervous…"], "Reassure her that it's fine if she prepares her slides using 〜ば大丈夫です.", ["資料", "準備すれば大丈夫です"], ["資料を準備すれば大丈夫ですよ。", "It's fine if you prepare your slides."]),
          s("question", ["日本語の質問がわからなかったら…", "If I don't understand a question in Japanese…"], "Reassure her that it's fine if she asks again using 〜ば大丈夫です.", ["もう一度", "聞けば大丈夫です"], ["もう一度聞けば大丈夫です。", "It's fine if you ask again."]),
          s("late", ["遅刻しそうになったら？", "And if I'm running late?"], "Reassure her that it's fine if she lets them know using 〜ば大丈夫です.", ["連絡すれば大丈夫です"], ["連絡すれば大丈夫です。", "It's fine if you let them know."]),
        ],
        closing: { ja: "ありがとう。少し安心しました。", en: "Thanks. I feel a bit better." },
      },
      {
        id: "ba-daijoubu-clinic",
        title: "Going to the clinic",
        scene: "A friend is going to a clinic for the first time. Reassure her.",
        sakuraRole: "Friend",
        steps: [
          s("booking", ["病院、予約がなくても行けますか？", "Can I go to the clinic without an appointment?"], "Reassure her that it's fine if she goes early in the morning using 〜ば大丈夫です.", ["朝早く", "行けば大丈夫です"], ["朝早く行けば大丈夫ですよ。", "It's fine if you go early in the morning."]),
          s("card", ["保険証を忘れたら？", "What if I forget my insurance card?"], "Reassure her that it's fine if she brings it next time using 〜ば大丈夫です.", ["次に", "持っていけば大丈夫です"], ["次に持っていけば大丈夫です。", "It's fine if you bring it next time."]),
          s("wait", ["待ち時間が長いかも…", "The wait might be long…"], "Reassure her that it's fine if she waits a little using 〜ば大丈夫です.", ["少し", "待てば大丈夫です"], ["少し待てば大丈夫です。", "It's fine if you wait a little."]),
        ],
        closing: { ja: "そうですね。明日行ってみます。", en: "Right. I'll go tomorrow." },
      },
    ],
  },
  {
    slug: "ba-ii-yo",
    missions: [
      {
        id: "ba-ii-yo-iccard",
        title: "Train tickets",
        scene: "A friend who just arrived finds train tickets a hassle. Give her simple tips.",
        sakuraRole: "Friend who just arrived",
        steps: [
          s("card", ["電車の切符を毎回買うのが大変です。", "Buying a ticket every time is a hassle."], "Tell her she just needs to use an IC card using 〜ばいいですよ.", ["ICカード", "使えばいいですよ"], ["ICカードを使えばいいですよ。", "You just need to use an IC card."]),
          s("where", ["どこで買えますか？", "Where can I buy one?"], "Tell her she just needs to buy it at the ticket machine using 〜ばいいですよ.", ["券売機", "買えばいいですよ"], ["駅の券売機で買えばいいですよ。", "You can just buy one at the station's ticket machine."]),
          s("charge", ["お金が足りなくなったら？", "What if I run out of money on it?"], "Tell her she just needs to top it up using 〜ばいいですよ.", ["チャージすればいいですよ"], ["チャージすればいいですよ。", "You just need to top it up."]),
        ],
        closing: { ja: "簡単ですね！ありがとう。", en: "That's easy! Thanks." },
      },
      {
        id: "ba-ii-yo-form",
        title: "Filling in a form",
        scene: "A friend is filling in a form at the ward office. Help her.",
        sakuraRole: "Friend",
        steps: [
          s("name", ["この書類、名前はどこに書けばいいですか？", "Where do I write my name on this form?"], "Tell her she just needs to write it here using 〜ばいいですよ.", ["ここに", "書けばいいですよ"], ["ここに書けばいいですよ。", "You just need to write it here."]),
          s("stamp", ["ハンコがないんですが…", "I don't have a personal seal…"], "Tell her she just needs to sign instead using 〜ばいいですよ.", ["サイン", "すればいいですよ"], ["サインすればいいですよ。", "You can just sign."]),
          s("submit", ["どこに出せばいいですか？", "Where do I hand it in?"], "Tell her she just needs to hand it in at window 2 using 〜ばいいですよ.", ["二番の窓口", "出せばいいですよ"], ["二番の窓口に出せばいいですよ。", "You just need to hand it in at window 2."]),
        ],
        closing: { ja: "よかった、わかりました！", en: "Great, got it!" },
      },
      {
        id: "ba-ii-yo-lost",
        title: "Lost in the station",
        scene: "A tourist is lost in a big station. Give her simple directions.",
        sakuraRole: "Tourist",
        steps: [
          s("exit", ["すみません、東口はどっちですか？", "Excuse me, which way is the east exit?"], "Tell her she just needs to follow the signs using 〜ばいいですよ.", ["看板", "見て", "行けばいいですよ"], ["あの看板を見て行けばいいですよ。", "You just need to follow those signs."]),
          s("far", ["遠いですか？", "Is it far?"], "Tell her she just needs to walk straight on using 〜ばいいですよ.", ["まっすぐ", "歩けばいいですよ"], ["まっすぐ歩けばいいですよ。", "You just need to walk straight on."]),
          s("lost", ["迷ったらどうしましょう？", "What if I get lost?"], "Tell her she just needs to ask the station staff using 〜ばいいですよ.", ["駅員さん", "聞けばいいですよ"], ["駅員さんに聞けばいいですよ。", "You can just ask the station staff."]),
        ],
        closing: { ja: "ありがとうございます。行ってみます！", en: "Thank you. I'll give it a try!" },
      },
    ],
  },
];

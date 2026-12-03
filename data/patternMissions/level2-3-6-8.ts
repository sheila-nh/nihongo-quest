import { s } from "../missions";
import type { PatternMissions } from "./types";

/** Pattern-practice missions for Yasashii Phrase levels 2 (て-form), 3 (ない-form), 6 (can-form), 7 (let's-form) and 8 (ば-form) */
export const PATTERN_MISSIONS_2_3_6_8: PatternMissions[] = [
  // ───────── Level 2 · て-form ─────────
  {
    slug: "te-kudasai",
    missions: [
      {
        id: "te-kudasai-taxi",
        title: "In a taxi",
        scene: "You're in a taxi. Tell the driver where to go, where to stop, and ask for a receipt.",
        sakuraRole: "Taxi driver",
        steps: [
          s("destination", ["どちらまでですか？", "Where to?"], "Ask the driver to go to the station using 〜てください.", ["駅まで", "行ってください", "〜まで〜てください"], ["駅まで行ってください。", "Please go to the station."]),
          s("stop", ["もうすぐ駅ですよ。", "We're almost at the station."], "Ask the driver to stop in front of the bank using 〜てください.", ["銀行の前", "止めてください", "あそこで"], ["銀行の前で止めてください。", "Please stop in front of the bank."]),
          s("wait", ["千二百円です。", "That's 1,200 yen."], "Ask him to wait a moment while you find your wallet, using 〜てください.", ["ちょっと", "待ってください", "財布"], ["すみません、ちょっと待ってください。", "Sorry, please wait a moment."]),
        ],
        closing: { ja: "ありがとうございました。お気をつけて。", en: "Thank you very much. Take care." },
      },
      {
        id: "te-kudasai-office",
        title: "Busy at work",
        scene: "A new part-timer asks what to do. Give her three simple instructions.",
        sakuraRole: "New part-timer",
        steps: [
          s("task1", ["今日から働きます。最初に何をしたらいいですか？", "I start today. What should I do first?"], "Ask her to write her name on the list using 〜てください.", ["名前", "書いてください", "ここに"], ["ここに名前を書いてください。", "Please write your name here."]),
          s("task2", ["書きました。次は？", "Done. What next?"], "Ask her to clean the tables using 〜てください.", ["テーブル", "ふいてください", "掃除してください"], ["テーブルを掃除してください。", "Please clean the tables."]),
          s("task3", ["終わりました！", "Finished!"], "Ask her to serve tea to the customers using 〜てください.", ["お客さん", "お茶", "出してください"], ["お客さんにお茶を出してください。", "Please serve tea to the customers."]),
        ],
        closing: { ja: "わかりました。がんばります！", en: "Got it. I'll do my best!" },
      },
      {
        id: "te-kudasai-friend",
        title: "Helping hand",
        scene: "You're moving flat and a friend comes to help. Ask her for three things.",
        sakuraRole: "Friend helping you move",
        steps: [
          s("help1", ["来たよ！何を手伝えばいいですか？", "I'm here! What can I help with?"], "Ask her to carry the box using 〜てください.", ["この箱", "運んでください", "持ってください"], ["この箱を運んでください。", "Please carry this box."]),
          s("help2", ["どこに置きますか？", "Where shall I put it?"], "Ask her to put it in the kitchen using 〜てください.", ["台所", "置いてください", "〜に"], ["台所に置いてください。", "Please put it in the kitchen."]),
          s("help3", ["ほかには？", "Anything else?"], "Ask her to open the window using 〜てください.", ["窓", "開けてください"], ["窓を開けてください。", "Please open the window."]),
        ],
        closing: { ja: "了解！すぐ終わりますね。", en: "Got it! We'll be done in no time." },
      },
    ],
  },
  {
    slug: "te-mo-ii",
    missions: [
      {
        id: "te-mo-ii-cafe",
        title: "At a busy café",
        scene: "The café is crowded. Ask the staff if you may sit, charge your phone, and use the Wi-Fi.",
        sakuraRole: "Café staff",
        steps: [
          s("sit", ["いらっしゃいませ。今日は混んでいますね。", "Welcome. It's busy today."], "Ask if you may sit here using 〜てもいいですか.", ["ここに", "座ってもいいですか"], ["ここに座ってもいいですか。", "May I sit here?"]),
          s("charge", ["はい、どうぞ。", "Yes, please do."], "Ask if you may charge your phone using 〜てもいいですか.", ["スマホ", "充電してもいいですか", "コンセント"], ["スマホを充電してもいいですか。", "May I charge my phone?"]),
          s("wifi", ["いいですよ。コンセントはそこです。", "Sure. The socket is there."], "Ask if you may use the Wi-Fi using 〜てもいいですか.", ["Wi-Fi", "使ってもいいですか"], ["Wi-Fiを使ってもいいですか。", "May I use the Wi-Fi?"]),
        ],
        closing: { ja: "はい。パスワードはレシートに書いてあります。", en: "Yes. The password is on the receipt." },
      },
      {
        id: "te-mo-ii-temple",
        title: "Visiting a temple",
        scene: "At a temple, ask the guide whether you may go in, take photos, and rest for a bit.",
        sakuraRole: "Temple guide",
        steps: [
          s("enter", ["ようこそ。ここがお寺です。", "Welcome. This is the temple."], "Ask if you may go inside using 〜てもいいですか.", ["中に", "入ってもいいですか"], ["中に入ってもいいですか。", "May I go inside?"]),
          s("photo", ["はい、靴を脱いでくださいね。", "Yes, please take off your shoes."], "Ask if you may take photos using 〜てもいいですか.", ["写真", "撮ってもいいですか"], ["写真を撮ってもいいですか。", "May I take photos?"]),
          s("touch", ["外ならいいですよ。中はだめです。", "Outside is fine. Not inside."], "Ask if you may rest here for a bit using 〜てもいいですか.", ["ここで", "少し", "休んでもいいですか"], ["ここで少し休んでもいいですか。", "May I rest here for a bit?"]),
        ],
        closing: { ja: "どうぞ。ゆっくり休んでくださいね。", en: "Of course. Take your time." },
      },
      {
        id: "te-mo-ii-work",
        title: "Leaving early",
        scene: "You feel unwell at work. Ask your manager if you may rest, go home early, and take tomorrow off.",
        sakuraRole: "Your manager",
        steps: [
          s("rest", ["大丈夫ですか？つかれていますね。", "Are you OK? You look tired."], "Ask if you may rest a little using 〜てもいいですか.", ["少し", "休んでもいいですか"], ["少し休んでもいいですか。", "May I rest a little?"]),
          s("home", ["もちろん。まだ気分が悪いですか？", "Of course. Still feeling bad?"], "Ask if you may go home early using 〜てもいいですか.", ["早く", "帰ってもいいですか", "今日は"], ["今日は早く帰ってもいいですか。", "May I go home early today?"]),
          s("tomorrow", ["いいですよ。明日はどうしますか？", "That's fine. What about tomorrow?"], "Ask if you may take tomorrow off using 〜てもいいですか.", ["明日", "休んでもいいですか"], ["明日も休んでもいいですか。", "May I take tomorrow off too?"]),
        ],
        closing: { ja: "はい、ゆっくり休んでください。お大事に。", en: "Yes, rest well. Take care." },
      },
    ],
  },
  {
    slug: "te-itadakemasen-ka",
    missions: [
      {
        id: "te-itadakemasen-ka-cityhall",
        title: "At city hall",
        scene: "You're registering your address. Politely ask the clerk for help three times.",
        sakuraRole: "City hall clerk",
        steps: [
          s("slow", ["引っ越しですね。この紙に住所と名前を書いて、それから…", "You moved here? Write your address and name on this paper, then…"], "Ask her to speak more slowly using 〜ていただけませんか.", ["もう少し", "ゆっくり", "話していただけませんか"], ["もう少しゆっくり話していただけませんか。", "Could you please speak a little more slowly?"]),
          s("show", ["すみません。この書類に住所を書いてください。", "Sorry. Please write your address on this form."], "Ask her to show you how to fill it in using 〜ていただけませんか.", ["書き方", "教えていただけませんか"], ["書き方を教えていただけませんか。", "Could you please show me how to fill it in?"]),
          s("check", ["ここに住所、ここに名前です。", "Address here, name here."], "Ask her to check what you wrote using 〜ていただけませんか.", ["これで", "大丈夫か", "見ていただけませんか"], ["これで大丈夫か、見ていただけませんか。", "Could you please check whether this is OK?"]),
        ],
        closing: { ja: "はい、大丈夫です。少々お待ちください。", en: "Yes, that's fine. Please wait a moment." },
      },
      {
        id: "te-itadakemasen-ka-clinic",
        title: "At the clinic",
        scene: "At the clinic reception, politely ask the receptionist for three things.",
        sakuraRole: "Clinic receptionist",
        steps: [
          s("form", ["初めてですか？こちらの問診票をお願いします。", "First visit? Please fill in this questionnaire."], "Ask her to explain it in English using 〜ていただけませんか.", ["英語で", "説明していただけませんか"], ["英語で説明していただけませんか。", "Could you please explain it in English?"]),
          s("wait", ["すみません、英語はちょっと…。", "Sorry, my English isn't very good…"], "Ask her to help you fill it in using 〜ていただけませんか.", ["手伝っていただけませんか", "一緒に"], ["書くのを手伝っていただけませんか。", "Could you please help me fill it in?"]),
          s("call", ["いいですよ。終わったら、あちらでお待ちください。", "Sure. When you're done, please wait over there."], "Ask her to call you when it's your turn using 〜ていただけませんか.", ["順番", "呼んでいただけませんか"], ["順番が来たら呼んでいただけませんか。", "Could you please call me when it's my turn?"]),
        ],
        closing: { ja: "はい、お呼びしますね。", en: "Yes, I'll call you." },
      },
      {
        id: "te-itadakemasen-ka-landlord",
        title: "Calling the landlord",
        scene: "Your air conditioner is broken. Politely ask the property manager for help.",
        sakuraRole: "Property manager",
        steps: [
          s("repair", ["はい、さくら不動産です。どうしましたか？", "Sakura Real Estate. How can I help?"], "Ask her to repair the air conditioner using 〜ていただけませんか.", ["エアコン", "壊れました", "直していただけませんか"], ["エアコンが壊れました。直していただけませんか。", "The air conditioner is broken. Could you please fix it?"]),
          s("come", ["わかりました。いつがいいですか？", "I see. When is good for you?"], "Ask them to come on Saturday morning using 〜ていただけませんか.", ["土曜日", "午前", "来ていただけませんか"], ["土曜日の午前に来ていただけませんか。", "Could you please come on Saturday morning?"]),
          s("contact", ["土曜日の十時はどうですか？", "How about ten on Saturday?"], "Ask her to send the details by email using 〜ていただけませんか.", ["メール", "送っていただけませんか"], ["はい。メールで送っていただけませんか。", "Yes. Could you please send it by email?"]),
        ],
        closing: { ja: "かしこまりました。すぐ送ります。", en: "Certainly. I'll send it right away." },
      },
    ],
  },
  {
    slug: "te-imasu",
    missions: [
      {
        id: "te-imasu-phone",
        title: "Where are you now?",
        scene: "Your friend calls to meet up. Tell her what you're doing right now.",
        sakuraRole: "Friend on the phone",
        steps: [
          s("now", ["もしもし、今何をしていますか？", "Hello, what are you doing now?"], "Say what you're doing now using 〜ています.", ["電車を待っています", "買い物しています", "〜ています"], ["駅で電車を待っています。", "I'm waiting for the train at the station."]),
          s("where", ["そうですか。私はもう着いていますよ。", "I see. I've already arrived."], "Say you're on the train already using 〜ています.", ["電車", "乗っています", "もう"], ["今、電車に乗っています。", "I'm on the train now."]),
          s("late", ["あと何分ぐらいですか？", "About how many more minutes?"], "Say the train is running late using 〜ています.", ["遅れています", "十分ぐらい"], ["電車が遅れています。十分ぐらいです。", "The train is running late. About ten minutes."]),
        ],
        closing: { ja: "わかりました。カフェで待っていますね。", en: "OK. I'll wait in the café." },
      },
      {
        id: "te-imasu-intro",
        title: "Small talk at a party",
        scene: "Someone at a party asks about your life in Japan. Answer with 〜ています.",
        sakuraRole: "Guest at a party",
        steps: [
          s("live", ["どちらに住んでいますか？", "Where do you live?"], "Say where you live using 〜ています.", ["〜に住んでいます", "大阪", "横浜"], ["横浜に住んでいます。", "I live in Yokohama."]),
          s("work", ["お仕事は何をしていますか？", "What do you do for work?"], "Say where you work or study using 〜ています.", ["〜で働いています", "大学で勉強しています"], ["IT会社で働いています。", "I work at an IT company."]),
          s("study", ["日本語、上手ですね！", "Your Japanese is good!"], "Say you're studying Japanese every day using 〜ています.", ["毎日", "勉強しています", "アプリで"], ["毎日アプリで勉強しています。", "I study every day with an app."]),
        ],
        closing: { ja: "すごいですね。がんばってください！", en: "That's great. Keep it up!" },
      },
      {
        id: "te-imasu-shop",
        title: "Lost item at the shop",
        scene: "You lost your umbrella in a shop. Describe it to the staff using 〜ています.",
        sakuraRole: "Shop staff",
        steps: [
          s("looking", ["どうしましたか？", "Can I help you?"], "Say you're looking for your umbrella using 〜ています.", ["傘", "探しています"], ["傘を探しています。", "I'm looking for my umbrella."]),
          s("describe", ["どんな傘ですか？", "What kind of umbrella?"], "Say it has a flower pattern on it using 〜ています.", ["花の絵", "ついています", "青い"], ["青くて、花の絵がついています。", "It's blue and has flowers on it."]),
          s("name", ["これですか？念のため、お名前とご住所を教えてください。", "Is it this one? Just in case, please tell me your name and address."], "Say yes, give your name, and say you live nearby using 〜ています.", ["はい、それです", "近くに", "住んでいます"], ["はい、それです。ジョンです。この近くに住んでいます。", "Yes, that's it. I'm John. I live nearby."]),
        ],
        closing: { ja: "よかったです。どうぞ。", en: "I'm glad. Here you are." },
      },
    ],
  },
  {
    slug: "te-wa-ikemasen",
    missions: [
      {
        id: "te-wa-ikemasen-garbage",
        title: "House rules",
        scene: "A new flatmate asks about the building rules. Explain what's not allowed.",
        sakuraRole: "New flatmate",
        steps: [
          s("garbage", ["ゴミは、いつでも出してもいいですか？", "Can I put the rubbish out anytime?"], "Say rubbish must not go out at night using 〜てはいけません.", ["夜", "出してはいけません", "朝に"], ["いいえ、夜に出してはいけません。朝に出してください。", "No, you mustn't put it out at night. Please do it in the morning."]),
          s("noise", ["夜、友達と騒いでもいいですか？", "Can I make noise with friends at night?"], "Say you mustn't make noise after 10 pm using 〜てはいけません.", ["十時から", "騒いではいけません", "うるさくして"], ["十時から騒いではいけません。", "You mustn't make noise after ten."]),
          s("smoke", ["ベランダでタバコを吸ってもいいですか？", "Can I smoke on the balcony?"], "Say smoking is not allowed there using 〜てはいけません.", ["タバコ", "吸ってはいけません", "ベランダ"], ["ベランダでタバコを吸ってはいけません。", "You mustn't smoke on the balcony."]),
        ],
        closing: { ja: "わかりました。気をつけます。", en: "Got it. I'll be careful." },
      },
      {
        id: "te-wa-ikemasen-onsen",
        title: "Onsen manners",
        scene: "Your friend has never been to an onsen. Teach her three rules.",
        sakuraRole: "Friend visiting an onsen for the first time",
        steps: [
          s("towel", ["タオルをお湯に入れてもいいですか？", "Can I put my towel in the water?"], "Say towels must not go in the water using 〜てはいけません.", ["タオル", "入れてはいけません", "お湯に"], ["タオルをお湯に入れてはいけません。", "You mustn't put your towel in the water."]),
          s("swim", ["広いですね！泳いでもいいですか？", "It's so big! Can I swim?"], "Say swimming is not allowed using 〜てはいけません.", ["泳いではいけません"], ["いいえ、泳いではいけません。", "No, you mustn't swim."]),
          s("photo", ["写真を撮ってもいいですか？", "Can I take photos?"], "Say photos are not allowed using 〜てはいけません.", ["写真", "撮ってはいけません", "絶対に"], ["お風呂で写真を撮ってはいけません。", "You mustn't take photos in the bath."]),
        ],
        closing: { ja: "ルールがたくさんありますね。教えてくれてありがとう！", en: "So many rules! Thanks for telling me!" },
      },
      {
        id: "te-wa-ikemasen-museum",
        title: "Museum guide",
        scene: "You volunteer at a museum. A visitor asks questions; tell her what's not allowed.",
        sakuraRole: "Museum visitor",
        steps: [
          s("touch", ["この絵、触ってもいいですか？", "May I touch this painting?"], "Say she mustn't touch it using 〜てはいけません.", ["触ってはいけません", "すみません"], ["すみません、触ってはいけません。", "Sorry, you mustn't touch it."]),
          s("eat", ["じゃあ、ここでお弁当を食べてもいいですか？", "Then can I eat my lunch here?"], "Say she mustn't eat inside using 〜てはいけません.", ["中で", "食べてはいけません", "外で"], ["中で食べてはいけません。外でお願いします。", "You mustn't eat inside. Outside, please."]),
          s("phone", ["電話がかかってきました。ここで話してもいいですか？", "I'm getting a call. Can I talk here?"], "Say she mustn't talk on the phone here using 〜てはいけません.", ["電話", "してはいけません", "ロビーで"], ["ここで電話してはいけません。ロビーでどうぞ。", "You mustn't phone here. Please use the lobby."]),
        ],
        closing: { ja: "わかりました。ありがとうございます。", en: "I understand. Thank you." },
      },
    ],
  },
  {
    slug: "te-kara",
    missions: [
      {
        id: "te-kara-evening",
        title: "Evening plans",
        scene: "A friend wants to meet tonight. Explain your plan step by step with 〜てから.",
        sakuraRole: "Friend",
        steps: [
          s("work", ["今晩、会えますか？", "Can we meet tonight?"], "Say you can meet after work using 〜てから.", ["仕事が終わってから", "会えます"], ["はい、仕事が終わってから会えます。", "Yes, I can meet after work."]),
          s("home", ["何時ごろですか？", "Around what time?"], "Say you'll go home first and change, then come, using 〜てから.", ["家に帰ってから", "着替えてから", "行きます"], ["一回家に帰ってから行きます。八時ごろです。", "I'll go home first and then come. Around eight."]),
          s("dinner", ["じゃあ、ご飯を食べますか？", "So, shall we eat?"], "Suggest eating first, then going to karaoke, using 〜てから.", ["ご飯を食べてから", "カラオケ"], ["ご飯を食べてから、カラオケに行きましょう。", "Let's eat and then go to karaoke."]),
        ],
        closing: { ja: "いいですね！じゃあ、駅で待っていますね。", en: "Great! I'll wait for you at the station." },
      },
      {
        id: "te-kara-clinic",
        title: "Taking medicine",
        scene: "The pharmacist explains your medicine. Repeat each instruction back with 〜てから.",
        sakuraRole: "Pharmacist",
        steps: [
          s("meal", ["この薬は、ご飯のあとに飲んでください。", "Please take this medicine after meals."], "Repeat that you take it after eating using 〜てから.", ["ご飯を食べてから", "飲みます"], ["ご飯を食べてから飲みますね。", "So I take it after eating."]),
          s("bath", ["お風呂のあとに、この薬を塗ってください。", "Please apply this cream after your bath."], "Repeat that you apply it after the bath using 〜てから.", ["お風呂に入ってから", "塗ります"], ["お風呂に入ってから塗りますね。", "So I apply it after my bath."]),
          s("doctor", ["一週間飲んで、よくならなかったら、また来てください。", "Take it for a week; if you don't get better, come back."], "Say you'll come back after taking it for a week using 〜てから.", ["一週間飲んでから", "また来ます"], ["一週間飲んでから、また来ます。", "I'll come back after taking it for a week."]),
        ],
        closing: { ja: "はい、その通りです。お大事に。", en: "Yes, exactly. Take care." },
      },
      {
        id: "te-kara-workday",
        title: "Your morning routine",
        scene: "A colleague asks about your morning. Describe it in order with 〜てから.",
        sakuraRole: "Colleague",
        steps: [
          s("wake", ["毎朝、何時に起きますか？", "What time do you get up every morning?"], "Say you get up at six and then shower using 〜てから.", ["六時に起きてから", "シャワーを浴びます"], ["六時に起きてから、シャワーを浴びます。", "I get up at six and then take a shower."]),
          s("breakfast", ["朝ご飯は食べますか？", "Do you eat breakfast?"], "Say you eat breakfast and then leave home using 〜てから.", ["朝ご飯を食べてから", "家を出ます"], ["はい、朝ご飯を食べてから家を出ます。", "Yes, I eat breakfast and then leave home."]),
          s("office", ["会社に着いたら、まず何をしますか？", "What's the first thing you do at the office?"], "Say you check email and then start work using 〜てから.", ["メールを見てから", "仕事を始めます"], ["メールを見てから、仕事を始めます。", "I check my email and then start work."]),
        ],
        closing: { ja: "しっかりしていますね！", en: "You're so organised!" },
      },
    ],
  },
  {
    slug: "te-miru",
    missions: [
      {
        id: "te-miru-food",
        title: "Trying new food",
        scene: "At an izakaya, your friend recommends local dishes. Say you'll give them a try.",
        sakuraRole: "Friend at an izakaya",
        steps: [
          s("natto", ["納豆、食べたことがありますか？", "Have you ever eaten natto?"], "Say you'll try eating it using 〜てみます.", ["食べてみます", "まだ", "一回"], ["まだないです。食べてみます！", "Not yet. I'll try it!"]),
          s("sake", ["この日本酒もおいしいですよ。", "This sake is good too."], "Say you'll try drinking it using 〜てみます.", ["飲んでみます", "少し"], ["少し飲んでみます。", "I'll try a little."]),
          s("cook", ["気に入りましたか？作り方は簡単ですよ。", "Did you like it? It's easy to make."], "Say you'll try making it at home using 〜てみます.", ["家で", "作ってみます"], ["今度、家で作ってみます。", "I'll try making it at home next time."]),
        ],
        closing: { ja: "ぜひ！レシピを送りますね。", en: "Please do! I'll send you the recipe." },
      },
      {
        id: "te-miru-shop",
        title: "Clothes shopping",
        scene: "At a clothing shop, the clerk suggests items. Say you'll try them.",
        sakuraRole: "Shop clerk",
        steps: [
          s("tryon", ["このジャケット、とても人気ですよ。", "This jacket is very popular."], "Say you'll try it on using 〜てみます.", ["着てみます", "いいですか"], ["じゃあ、着てみます。", "Then I'll try it on."]),
          s("size", ["いかがですか？Lサイズもありますよ。", "How is it? We also have it in large."], "Say you'll try the large too using 〜てみます.", ["Lサイズ", "着てみます", "も"], ["Lサイズも着てみます。", "I'll try the large too."]),
          s("shoes", ["こちらの靴もよく合いますよ。", "These shoes go well with it too."], "Say you'll try the shoes on using 〜てみます.", ["靴", "履いてみます"], ["その靴も履いてみます。", "I'll try those shoes on too."]),
        ],
        closing: { ja: "どうぞ、ゆっくり見てください。", en: "Please take your time." },
      },
      {
        id: "te-miru-problem",
        title: "Phone trouble",
        scene: "Your phone won't connect. A colleague gives tips; say you'll try each one.",
        sakuraRole: "Colleague",
        steps: [
          s("restart", ["スマホ、つながらないですか？一回切ってみたら？", "Your phone won't connect? Why not turn it off once?"], "Say you'll try restarting it using 〜てみます.", ["もう一度", "つけてみます", "切ってみます"], ["一回切ってから、つけてみます。", "I'll turn it off and on again."]),
          s("settings", ["まだだめですか？設定はどうですか？", "Still no good? What about the settings?"], "Say you'll try checking the settings using 〜てみます.", ["設定", "見てみます"], ["設定を見てみます。", "I'll check the settings."]),
          s("ask", ["うーん、わからないですね。携帯ショップで聞いたらどうですか？", "Hmm, I don't know. Why not ask at a phone shop?"], "Say you'll try asking at the shop using 〜てみます.", ["お店", "聞いてみます"], ["お店で聞いてみます。", "I'll try asking at the shop."]),
        ],
        closing: { ja: "早く直るといいですね。", en: "I hope it gets fixed soon." },
      },
    ],
  },
  {
    slug: "chau",
    missions: [
      {
        id: "chau-morning",
        title: "Bad morning",
        scene: "You arrive at class late. Tell your friend what went wrong this morning with 〜ちゃった.",
        sakuraRole: "Classmate",
        steps: [
          s("late", ["遅かったね！どうしたの？", "You're late! What happened?"], "Say you overslept using 〜ちゃった.", ["寝坊しちゃった", "寝ちゃった"], ["寝坊しちゃった。", "I overslept."]),
          s("breakfast", ["朝ご飯は食べた？", "Did you have breakfast?"], "Say you forgot your lunch at home using 〜ちゃった.", ["お弁当", "忘れちゃった", "家に"], ["食べてない。お弁当も家に忘れちゃった。", "No. And I left my lunch at home."]),
          s("train", ["大変だったね。", "That sounds rough."], "Say you even took the wrong train using 〜ちゃった.", ["電車", "間違えちゃった"], ["しかも、電車を間違えちゃった。", "And I took the wrong train."]),
        ],
        closing: { ja: "あはは、今日は大変な日だね。パンあげるよ。", en: "Haha, tough day. Have some of my bread." },
      },
      {
        id: "chau-party",
        title: "After the party",
        scene: "The morning after a party, your friend asks how it went. Admit your little accidents.",
        sakuraRole: "Friend",
        steps: [
          s("drink", ["昨日のパーティー、どうだった？", "How was yesterday's party?"], "Say you drank too much using 〜ちゃった.", ["飲みすぎちゃった", "楽しかった"], ["楽しかった。でも、飲みすぎちゃった。", "It was fun. But I drank too much."]),
          s("cake", ["ケーキは食べた？", "Did you have some cake?"], "Say you ate it all by yourself using 〜ちゃった.", ["全部", "食べちゃった"], ["うん、全部食べちゃった。", "Yeah, I ate it all."]),
          s("phone", ["あれ、スマホは？", "Huh, where's your phone?"], "Say you left your phone at the party place using 〜ちゃった.", ["スマホ", "忘れちゃった", "お店に"], ["あ、お店に忘れちゃった！", "Oh, I left it at the restaurant!"]),
        ],
        closing: { ja: "えー！すぐ電話してみよう。", en: "What! Let's call them right away." },
      },
      {
        id: "chau-kitchen",
        title: "Kitchen disaster",
        scene: "You're cooking with a friend and things go wrong. Report each accident with 〜ちゃった.",
        sakuraRole: "Friend cooking with you",
        steps: [
          s("burn", ["なんか、焦げた匂いがしない？", "Don't you smell something burning?"], "Say you burnt the fish using 〜ちゃった.", ["魚", "焦がしちゃった"], ["あ、魚を焦がしちゃった！", "Oh, I burnt the fish!"]),
          s("salt", ["スープはどう？", "How's the soup?"], "Say you put in too much salt using 〜ちゃった.", ["塩", "入れすぎちゃった"], ["塩を入れすぎちゃった。", "I put in too much salt."]),
          s("plate", ["今の音、何？", "What was that noise?"], "Say you broke a plate using 〜ちゃった.", ["お皿", "割っちゃった", "ごめん"], ["ごめん、お皿を割っちゃった。", "Sorry, I broke a plate."]),
        ],
        closing: { ja: "大丈夫、大丈夫！ピザを頼もう。", en: "It's fine, it's fine! Let's order pizza." },
      },
    ],
  },

  // ───────── Level 3 · ない-form ─────────
  {
    slug: "naide-kudasai",
    missions: [
      {
        id: "naide-kudasai-hair",
        title: "At the hair salon",
        scene: "Tell the hairdresser what you don't want done.",
        sakuraRole: "Hairdresser",
        steps: [
          s("short", ["今日はどうしますか？短く切りますか？", "What shall we do today? Cut it short?"], "Ask her not to cut it too short using 〜ないでください.", ["短く", "切らないでください", "あまり"], ["あまり短く切らないでください。", "Please don't cut it too short."]),
          s("bangs", ["前髪も切りますか？", "Shall I cut the fringe too?"], "Ask her not to cut the fringe using 〜ないでください.", ["前髪", "切らないでください"], ["前髪は切らないでください。", "Please don't cut the fringe."]),
          s("wax", ["最後にワックスをつけますか？", "Shall I put some wax in at the end?"], "Ask her not to use wax using 〜ないでください.", ["ワックス", "つけないでください"], ["ワックスはつけないでください。", "Please don't put wax in."]),
        ],
        closing: { ja: "かしこまりました。では、始めますね。", en: "Certainly. Let's begin." },
      },
      {
        id: "naide-kudasai-guest",
        title: "Friend staying over",
        scene: "A friend is staying at your flat. Tell her a few things not to do.",
        sakuraRole: "Friend staying at your place",
        steps: [
          s("cat", ["かわいい猫！ご飯をあげてもいい？", "Cute cat! Can I feed it?"], "Ask her not to give the cat food using 〜ないでください.", ["猫", "ご飯をあげないでください"], ["猫にご飯をあげないでください。", "Please don't give the cat food."]),
          s("window", ["暑いね。窓を開けようか？", "It's hot. Shall I open the window?"], "Ask her not to open the window (the cat might get out) using 〜ないでください.", ["窓", "開けないでください", "猫が出ます"], ["猫が出るので、窓を開けないでください。", "Please don't open the window, the cat might get out."]),
          s("worry", ["色々ごめんね。迷惑じゃない？", "Sorry about everything. Am I a bother?"], "Tell her not to worry using 〜ないでください.", ["心配しないでください", "大丈夫"], ["大丈夫です。心配しないでください。", "It's fine. Please don't worry."]),
        ],
        closing: { ja: "ありがとう！助かるよ。", en: "Thanks! You're a lifesaver." },
      },
      {
        id: "naide-kudasai-desk",
        title: "Your desk at work",
        scene: "A colleague is tidying the office. Ask her not to touch your things.",
        sakuraRole: "Colleague tidying the office",
        steps: [
          s("papers", ["この机の書類、捨ててもいいですか？", "Can I throw away the papers on this desk?"], "Ask her not to throw them away using 〜ないでください.", ["捨てないでください", "大事な"], ["大事な書類なので、捨てないでください。", "They're important, so please don't throw them away."]),
          s("pc", ["パソコンの電源、切りましょうか？", "Shall I turn off the computer?"], "Ask her not to turn it off using 〜ないでください.", ["電源", "切らないでください"], ["まだ使うので、切らないでください。", "I'm still using it, so please don't turn it off."]),
          s("move", ["じゃあ、机を窓の近くに動かしますね。", "Then I'll move the desk near the window."], "Ask her not to move the desk using 〜ないでください.", ["机", "動かさないでください"], ["机は動かさないでください。", "Please don't move the desk."]),
        ],
        closing: { ja: "わかりました。そのままにしておきます。", en: "OK. I'll leave it as it is." },
      },
    ],
  },
  {
    slug: "nai-to-ikenai",
    missions: [
      {
        id: "nai-to-ikenai-leave",
        title: "Leaving the party",
        scene: "Your friends want you to stay longer. Explain everything you have to do.",
        sakuraRole: "Friend at a party",
        steps: [
          s("home", ["え、もう帰るんですか？", "What, you're leaving already?"], "Say you have to go home using 〜ないといけません.", ["もう", "帰らないといけません"], ["はい、もう帰らないといけません。", "Yes, I have to go home now."]),
          s("why", ["どうしてですか？", "Why?"], "Say you have to get up early tomorrow using 〜ないといけません.", ["明日", "早く起きないといけません"], ["明日、早く起きないといけません。", "I have to get up early tomorrow."]),
          s("work", ["何かあるんですか？", "Is something on?"], "Say you have to go to work at seven using 〜ないといけません.", ["七時に", "会社に行かないといけません"], ["七時に会社に行かないといけません。", "I have to be at work at seven."]),
        ],
        closing: { ja: "大変ですね。気をつけて帰ってください。", en: "That's tough. Get home safely." },
      },
      {
        id: "nai-to-ikenai-cityhall",
        title: "Paperwork",
        scene: "You moved house. Ask the city hall clerk what you have to do, and repeat it with 〜ないといけません.",
        sakuraRole: "City hall clerk",
        steps: [
          s("register", ["引っ越しましたか？十四日以内に市役所に来てください。", "You moved? Please come to city hall within 14 days."], "Repeat that you have to go within 14 days using 〜ないといけません.", ["十四日以内に", "行かないといけません"], ["十四日以内に行かないといけませんね。", "So I have to go within 14 days."]),
          s("card", ["在留カードも持ってきてください。", "Please bring your residence card too."], "Repeat that you have to bring your residence card using 〜ないといけません.", ["在留カード", "持ってこないといけません"], ["在留カードも持ってこないといけませんね。", "So I have to bring my residence card too."]),
          s("insurance", ["それから、保険の住所も変えてくださいね。", "Also, please change the address on your insurance."], "Repeat that you have to change your insurance address using 〜ないといけません.", ["保険", "変えないといけません"], ["保険の住所も変えないといけませんね。", "So I have to change my insurance address too."]),
        ],
        closing: { ja: "はい、そうです。わからなかったら、また来てくださいね。", en: "Yes, that's right. Come back if anything is unclear." },
      },
      {
        id: "nai-to-ikenai-exam",
        title: "Exam week",
        scene: "A friend invites you out, but exams are coming. Explain what you have to do.",
        sakuraRole: "Friend",
        steps: [
          s("study", ["週末、遊びに行きませんか？", "Want to go out this weekend?"], "Say you have to study using 〜ないといけません.", ["勉強しないといけません", "すみません"], ["すみません、勉強しないといけません。", "Sorry, I have to study."]),
          s("report", ["試験はいつですか？", "When's the exam?"], "Say you also have to submit a report on Monday using 〜ないといけません.", ["月曜日", "レポート", "出さないといけません"], ["来週です。月曜日にレポートも出さないといけません。", "Next week. And I have to hand in a report on Monday."]),
          s("library", ["大変ですね。どこで勉強しますか？", "That's tough. Where will you study?"], "Say you have to return books to the library first using 〜ないといけません.", ["図書館", "本を返さないといけません"], ["まず、図書館に本を返さないといけません。", "First I have to return books to the library."]),
        ],
        closing: { ja: "がんばってください！試験のあとで遊びましょう。", en: "Good luck! Let's go out after the exams." },
      },
    ],
  },
  {
    slug: "nakute-mo-ii",
    missions: [
      {
        id: "nakute-mo-ii-host",
        title: "Welcome to my home",
        scene: "A friend visits your flat and worries about manners. Tell her she doesn't have to.",
        sakuraRole: "Friend visiting your home",
        steps: [
          s("shoes", ["靴を脱いだほうがいいですか？スリッパは？", "Should I take my shoes off? Slippers?"], "Say she doesn't have to wear slippers using 〜なくてもいいです.", ["スリッパ", "履かなくてもいいです"], ["スリッパは履かなくてもいいですよ。", "You don't have to wear slippers."]),
          s("gift", ["すみません、お土産を持ってきませんでした。", "Sorry, I didn't bring a gift."], "Say she doesn't have to bring anything using 〜なくてもいいです.", ["何も", "持ってこなくてもいいです", "気にしないで"], ["何も持ってこなくてもいいですよ。", "You don't have to bring anything."]),
          s("dishes", ["お皿、洗いましょうか？", "Shall I wash the dishes?"], "Say she doesn't have to wash them using 〜なくてもいいです.", ["洗わなくてもいいです", "あとで"], ["洗わなくてもいいですよ。あとでやります。", "You don't have to wash them. I'll do it later."]),
        ],
        closing: { ja: "優しいですね。ありがとう！", en: "You're so kind. Thank you!" },
      },
      {
        id: "nakute-mo-ii-clinic",
        title: "Checking at the clinic",
        scene: "Ask the clinic receptionist what you don't need to do, using 〜なくてもいいですか.",
        sakuraRole: "Clinic receptionist",
        steps: [
          s("booking", ["はい、さくらクリニックです。", "Sakura Clinic, hello."], "Ask if you don't need to make a reservation using 〜なくてもいいですか.", ["予約", "しなくてもいいですか"], ["予約しなくてもいいですか。", "Is it OK if I don't make a reservation?"]),
          s("card", ["はい、大丈夫です。直接来てください。", "Yes, that's fine. Just come in."], "Ask if you don't need to bring your insurance card using 〜なくてもいいですか.", ["保険証", "持っていかなくてもいいですか"], ["保険証は持っていかなくてもいいですか。", "Is it OK if I don't bring my insurance card?"]),
          s("eat", ["保険証は持ってきてください。血の検査もあります。", "Please bring it. There's also a blood test."], "Ask whether it's OK not to eat breakfast using 〜なくてもいいですか.", ["朝ご飯", "食べなくてもいいですか"], ["朝ご飯は食べなくてもいいですか。", "Is it OK if I don't eat breakfast?"]),
        ],
        closing: { ja: "はい、朝は何も食べないで来てください。", en: "Yes, please come without eating anything in the morning." },
      },
      {
        id: "nakute-mo-ii-newbie",
        title: "Training the new staff",
        scene: "A new colleague worries about everything. Reassure her using 〜なくてもいいです.",
        sakuraRole: "New colleague",
        steps: [
          s("suit", ["明日もスーツを着ないといけませんか？", "Do I have to wear a suit tomorrow too?"], "Say she doesn't have to wear a suit using 〜なくてもいいです.", ["スーツ", "着なくてもいいです", "金曜日は"], ["いいえ、スーツは着なくてもいいです。", "No, you don't have to wear a suit."]),
          s("early", ["朝は八時に来ないといけませんか？", "Do I have to come at eight?"], "Say she doesn't have to come that early using 〜なくてもいいです.", ["そんなに早く", "来なくてもいいです", "九時で"], ["そんなに早く来なくてもいいです。九時で大丈夫です。", "You don't have to come that early. Nine is fine."]),
          s("lunch", ["お昼ご飯は自分で作らないといけませんか？", "Do I have to make my own lunch?"], "Say she doesn't have to, there's a cafeteria, using 〜なくてもいいです.", ["作らなくてもいいです", "食堂"], ["作らなくてもいいです。食堂がありますよ。", "You don't have to. There's a cafeteria."]),
        ],
        closing: { ja: "よかった。安心しました！", en: "Phew. That's a relief!" },
      },
    ],
  },

  // ───────── Level 6 · Can-form ─────────
  {
    slug: "you-ni-natta",
    missions: [
      {
        id: "you-ni-natta-japanese",
        title: "My Japanese progress",
        scene: "Your teacher asks how your Japanese is going. Share what you can do now.",
        sakuraRole: "Japanese teacher",
        steps: [
          s("read", ["日本語の勉強、どうですか？", "How's your Japanese study going?"], "Say you can now read hiragana using 〜ようになりました.", ["ひらがな", "読めるようになりました"], ["ひらがなが読めるようになりました。", "I can read hiragana now."]),
          s("speak", ["すごいですね！話すのはどうですか？", "Great! How about speaking?"], "Say you can now speak a little using 〜ようになりました.", ["少し", "話せるようになりました"], ["少し話せるようになりました。", "I can speak a little now."]),
          s("shop", ["生活で何か変わりましたか？", "Has anything changed in daily life?"], "Say you can now order at restaurants by yourself using 〜ようになりました.", ["一人で", "注文できるようになりました", "レストラン"], ["レストランで一人で注文できるようになりました。", "I can order at restaurants by myself now."]),
        ],
        closing: { ja: "本当に上手になりましたね！", en: "You've really improved!" },
      },
      {
        id: "you-ni-natta-food",
        title: "Getting used to Japan",
        scene: "A friend asks how you've adapted to life in Japan. Talk about what you can do now.",
        sakuraRole: "Friend",
        steps: [
          s("food", ["日本に来て一年ですね。食べ物は慣れましたか？", "It's been a year since you came. Used to the food?"], "Say you can now eat sashimi using 〜ようになりました.", ["刺身", "食べられるようになりました"], ["はい、刺身が食べられるようになりました。", "Yes, I can eat sashimi now."]),
          s("chopsticks", ["お箸は？", "And chopsticks?"], "Say you can now use chopsticks well using 〜ようになりました.", ["お箸", "上手に", "使えるようになりました"], ["お箸も上手に使えるようになりました。", "I can use chopsticks well now too."]),
          s("train", ["電車は大丈夫ですか？", "Are trains OK?"], "Say you can now change trains without getting lost using 〜ようになりました.", ["乗り換え", "できるようになりました", "迷わないで"], ["迷わないで乗り換えできるようになりました。", "I can change trains without getting lost now."]),
        ],
        closing: { ja: "もう日本人みたいですね！", en: "You're practically Japanese now!" },
      },
      {
        id: "you-ni-natta-hobby",
        title: "New skills",
        scene: "At the gym café, a friend asks about your new hobbies. Tell her what you can do now.",
        sakuraRole: "Friend",
        steps: [
          s("swim", ["水泳教室、どうですか？", "How's the swimming class?"], "Say you can now swim 50 metres using 〜ようになりました.", ["五十メートル", "泳げるようになりました"], ["五十メートル泳げるようになりました。", "I can swim 50 metres now."]),
          s("cook", ["料理教室も行っていますよね？", "You go to cooking class too, right?"], "Say you can now make miso soup using 〜ようになりました.", ["みそ汁", "作れるようになりました"], ["はい、みそ汁が作れるようになりました。", "Yes, I can make miso soup now."]),
          s("guitar", ["ギターは？", "And the guitar?"], "Say you can now play one song using 〜ようになりました.", ["一曲", "弾けるようになりました"], ["一曲弾けるようになりました。", "I can play one song now."]),
        ],
        closing: { ja: "すごい！今度聞かせてください。", en: "Amazing! Play it for me sometime." },
      },
    ],
  },
  {
    slug: "pot-masu-ka",
    missions: [
      {
        id: "pot-masu-ka-shop",
        title: "Paying at a shop",
        scene: "At a small shop, ask what you can do when paying.",
        sakuraRole: "Shop clerk",
        steps: [
          s("card", ["合計で三千円です。", "That's 3,000 yen in total."], "Ask if you can use a card using the can-form (〜えますか).", ["カード", "使えますか"], ["カードは使えますか。", "Can I use a card?"]),
          s("paypay", ["すみません、カードは使えないんです。", "Sorry, we can't take cards."], "Ask if you can pay with PayPay using the can-form.", ["PayPay", "払えますか"], ["PayPayで払えますか。", "Can I pay with PayPay?"]),
          s("taxfree", ["はい、PayPayは大丈夫です。", "Yes, PayPay is fine."], "Ask if you can buy it tax-free using the can-form.", ["免税", "買えますか"], ["免税で買えますか。", "Can I buy it tax-free?"]),
        ],
        closing: { ja: "パスポートがあれば、大丈夫ですよ。", en: "If you have your passport, yes." },
      },
      {
        id: "pot-masu-ka-restaurant",
        title: "Booking a table",
        scene: "Phone a restaurant and ask what's possible.",
        sakuraRole: "Restaurant staff on the phone",
        steps: [
          s("book", ["はい、レストランさくらです。", "Restaurant Sakura, hello."], "Ask if you can book for tonight using the can-form (〜できますか).", ["今晩", "予約できますか"], ["今晩、予約できますか。", "Can I book for tonight?"]),
          s("veg", ["はい、何名様ですか？", "Yes, for how many?"], "Say two people and ask if a vegetarian can eat there using the can-form.", ["二人", "ベジタリアン", "食べられますか"], ["二人です。ベジタリアンも食べられますか。", "Two. Can a vegetarian eat there?"]),
          s("park", ["はい、野菜のコースがあります。", "Yes, we have a vegetable course."], "Ask if you can park a car there using the can-form.", ["車", "止められますか", "駐車場"], ["車を止められますか。", "Can I park a car?"]),
        ],
        closing: { ja: "はい、駐車場が三台分あります。お待ちしております。", en: "Yes, we have space for three cars. We look forward to seeing you." },
      },
      {
        id: "pot-masu-ka-station",
        title: "At the station office",
        scene: "At the station office, ask what you can do with your ticket.",
        sakuraRole: "Station staff",
        steps: [
          s("shinkansen", ["どうしましたか？", "Can I help you?"], "Ask if you can ride the shinkansen with this pass using the can-form.", ["このパス", "新幹線", "乗れますか"], ["このパスで新幹線に乗れますか。", "Can I ride the shinkansen with this pass?"]),
          s("change", ["はい、乗れます。", "Yes, you can."], "Ask if you can change your seat reservation using the can-form.", ["席", "変えられますか", "予約"], ["席の予約を変えられますか。", "Can I change my seat reservation?"]),
          s("buy", ["はい、一回まで変えられます。", "Yes, you can change it once."], "Ask if you can buy a bento on the train using the can-form.", ["電車の中で", "お弁当", "買えますか"], ["電車の中でお弁当は買えますか。", "Can I buy a bento on the train?"]),
        ],
        closing: { ja: "車内販売はないので、駅で買ってくださいね。", en: "There's no trolley service, so please buy one at the station." },
      },
    ],
  },

  // ───────── Level 7 · Let's-form ─────────
  {
    slug: "you-to-omou",
    missions: [
      {
        id: "you-to-omou-holiday",
        title: "Golden Week plans",
        scene: "A colleague asks about your plans for the holidays. Share what you're thinking of doing.",
        sakuraRole: "Colleague",
        steps: [
          s("trip", ["ゴールデンウィークはどうしますか？", "What are you doing for Golden Week?"], "Say you're thinking of going to Okinawa using 〜ようと思っています.", ["沖縄", "行こうと思っています"], ["沖縄に行こうと思っています。", "I'm thinking of going to Okinawa."]),
          s("activity", ["いいですね！沖縄で何をしますか？", "Nice! What will you do there?"], "Say you're thinking of trying diving using 〜ようと思っています.", ["ダイビング", "してみようと思っています"], ["ダイビングをしてみようと思っています。", "I'm thinking of trying diving."]),
          s("souvenir", ["お土産、楽しみにしていますね。", "I'll look forward to a souvenir."], "Say you're thinking of buying everyone sweets using 〜ようと思っています.", ["みんなに", "お菓子", "買おうと思っています"], ["みんなにお菓子を買おうと思っています。", "I'm thinking of buying everyone some sweets."]),
        ],
        closing: { ja: "ありがとう！楽しんできてくださいね。", en: "Thanks! Have a great time." },
      },
      {
        id: "you-to-omou-move",
        title: "Thinking of moving",
        scene: "A friend notices you're looking at flats. Explain what you're thinking of doing.",
        sakuraRole: "Friend",
        steps: [
          s("move", ["何を見ているんですか？部屋の写真？", "What are you looking at? Photos of flats?"], "Say you're thinking of moving using 〜ようと思っています.", ["引っ越そうと思っています", "来月"], ["来月、引っ越そうと思っています。", "I'm thinking of moving next month."]),
          s("where", ["どこに引っ越しますか？", "Where to?"], "Say you're thinking of living near the station using 〜ようと思っています.", ["駅の近く", "住もうと思っています"], ["駅の近くに住もうと思っています。", "I'm thinking of living near the station."]),
          s("bike", ["今の自転車はどうしますか？", "What about your bike?"], "Say you're thinking of selling it using 〜ようと思っています.", ["自転車", "売ろうと思っています"], ["自転車は売ろうと思っています。", "I'm thinking of selling it."]),
        ],
        closing: { ja: "引っ越し、手伝いますよ！", en: "I'll help you move!" },
      },
      {
        id: "you-to-omou-newyear",
        title: "New Year's resolutions",
        scene: "On New Year's Day, a friend asks about your goals for the year.",
        sakuraRole: "Friend",
        steps: [
          s("goal", ["あけましておめでとう！今年の目標は？", "Happy New Year! What's your goal this year?"], "Say you're thinking of taking the JLPT N4 using 〜ようと思っています.", ["N4", "受けようと思っています", "試験"], ["日本語能力試験のN4を受けようと思っています。", "I'm thinking of taking the JLPT N4."]),
          s("health", ["すごい！ほかには？", "Great! Anything else?"], "Say you're thinking of starting to run every morning using 〜ようと思っています.", ["毎朝", "走ろうと思っています", "始めよう"], ["毎朝走ろうと思っています。", "I'm thinking of running every morning."]),
          s("home", ["国には帰りますか？", "Will you go back home?"], "Say you're thinking of going home in summer using 〜ようと思っています.", ["夏", "国に帰ろうと思っています"], ["夏に国に帰ろうと思っています。", "I'm thinking of going home in the summer."]),
        ],
        closing: { ja: "いい一年になりそうですね！", en: "Sounds like it'll be a good year!" },
      },
    ],
  },

  // ───────── Level 8 · ば-form ─────────
  {
    slug: "ba-yokatta",
    missions: [
      {
        id: "ba-yokatta-rain",
        title: "Caught in the rain",
        scene: "You arrive at work soaked. Tell your colleague what you should have done.",
        sakuraRole: "Colleague",
        steps: [
          s("umbrella", ["びしょびしょですね！傘は？", "You're soaked! No umbrella?"], "Say you should have brought an umbrella using 〜ばよかったです.", ["傘", "持ってくればよかったです"], ["傘を持ってくればよかったです。", "I should have brought an umbrella."]),
          s("forecast", ["今日は雨って言っていましたよ。", "They said it would rain today."], "Say you should have checked the forecast using 〜ばよかったです.", ["天気予報", "見ればよかったです"], ["天気予報を見ればよかったです。", "I should have checked the forecast."]),
          s("taxi", ["駅から歩いてきたんですか？", "Did you walk from the station?"], "Say you should have taken a taxi using 〜ばよかったです.", ["タクシー", "乗ればよかったです"], ["はい。タクシーに乗ればよかったです。", "Yes. I should have taken a taxi."]),
        ],
        closing: { ja: "タオル、貸しますよ。風邪をひかないでね。", en: "I'll lend you a towel. Don't catch a cold." },
      },
      {
        id: "ba-yokatta-concert",
        title: "Sold-out concert",
        scene: "Tickets for a concert you wanted sold out. Tell your friend what you regret.",
        sakuraRole: "Friend",
        steps: [
          s("buy", ["コンサートのチケット、買えましたか？", "Did you get the concert tickets?"], "Say you should have bought them sooner using 〜ばよかったです.", ["もっと早く", "買えばよかったです", "売り切れ"], ["売り切れでした。もっと早く買えばよかったです。", "They were sold out. I should have bought them earlier."]),
          s("ask", ["私、二枚持っていたんですよ。", "I actually had two."], "Say you should have asked her using 〜ばよかったです.", ["聞けばよかったです", "〜さんに"], ["えー！さくらさんに聞けばよかったです。", "What! I should have asked you."]),
          s("fanclub", ["ファンクラブに入っていれば、先に買えますよ。", "If you're in the fan club, you can buy them first."], "Say you should have joined the fan club using 〜ばよかったです.", ["ファンクラブ", "入ればよかったです"], ["ファンクラブに入ればよかったです。", "I should have joined the fan club."]),
        ],
        closing: { ja: "次は一緒に行きましょう！", en: "Let's go together next time!" },
      },
      {
        id: "ba-yokatta-trip",
        title: "Trip regrets",
        scene: "Back from a trip to Kyoto, you tell a friend what you'd do differently.",
        sakuraRole: "Friend",
        steps: [
          s("hotel", ["京都旅行、どうでしたか？", "How was your Kyoto trip?"], "Say you should have booked the hotel earlier using 〜ばよかったです.", ["ホテル", "早く予約すればよかったです", "高かった"], ["楽しかったけど、ホテルが高かったです。早く予約すればよかったです。", "Fun, but the hotel was expensive. I should have booked earlier."]),
          s("crowd", ["人は多かったですか？", "Was it crowded?"], "Say you should have gone on a weekday using 〜ばよかったです.", ["平日", "行けばよかったです"], ["すごく多かったです。平日に行けばよかったです。", "Very. I should have gone on a weekday."]),
          s("morning", ["清水寺は見ましたか？", "Did you see Kiyomizu-dera?"], "Say you should have got up earlier using 〜ばよかったです.", ["もっと早く", "起きればよかったです"], ["行きましたが、混んでいました。もっと早く起きればよかったです。", "I went, but it was crowded. I should have got up earlier."]),
        ],
        closing: { ja: "次は秋に行ってみてください。紅葉がきれいですよ。", en: "Try going in autumn next time. The leaves are beautiful." },
      },
    ],
  },
];

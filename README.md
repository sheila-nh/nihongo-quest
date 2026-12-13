# Nihongo Quest (日本語 Quest)

A web app that helps **foreigners living in Japan** speak everyday Japanese. You practise with **Sakura**, a 3D anime avatar tutor. Everything runs on your own machine: the tutor is a local **Qwen** model served by Ollama, and speech uses the macOS built-in Japanese voice.

## 🏆 AI Tinkerers Tokyo: "Build Your Own AI Companion" (28 Nov 2026)

**Who it's for:** foreigners who live in Japan (international students, researchers, new workers) and need everyday Japanese: konbini, ramen shops, asking the way, introducing yourself at work.

**Why an avatar, not a chat box:** speaking a new language to a person is the scary part. Sakura is that person: she plays the clerk, the colleague, the passer-by. She speaks every line aloud with lip-sync, reacts with her face and gestures, looks like she's listening while you talk and thinking while she prepares her answer, and cheers when you finish a scenario. The guided missions give a beginner a goal and word hints, so the conversation never stalls.

**Built with:**
- **Perxona Connect Kit**: Sakura is our own VRoid character, uploaded as Perxona avatars (one per hair × outfit, so the wardrobe still works). The `<sv-presenter>` web component runs in Catalog mode on a transparent scene over our own backgrounds; every line goes through `presentWithAudio()` (Perxona's Motion Director adds lip-sync, gestures and expressions), with `setThinking()` while the AI works and `setListening()` while the mic records. Code: `components/PerxonaStage.tsx`, `lib/avatarEngine.ts`.
- **ElevenLabs**: Sakura's voice (Text to Speech, `eleven_multilingual_v2`, a Japanese anime-style voice that also reads the English lesson narration, with a slow mode for beginners) and the learner's speech (Speech to Text, Scribe, Japanese). Code: `lib/tts.ts`, `lib/stt.ts`.
- **Next.js 16** on Vercel, PostgreSQL (Neon) with Prisma, kuromoji furigana and romaji, an OpenAI-compatible LLM for judging answers and writing Sakura's replies.

The original local stack still works for offline use (three.js VRM avatar, macOS voice, whisper.cpp): switch `AVATAR_ENGINE`, `TTS_PROVIDER` and `STT_PROVIDER` in `.env`.

## 🌱 After the hackathon

Nihongo Quest won **1st place, Community Choice** at AI Tinkerers Tokyo (28 Nov 2026). Since then it has moved from a demo to an app that real learners use every day.

**Try it:** https://nihongo-quest-six.vercel.app (tap **▶ Try the demo account** on the sign-in page; Sakura runs on Perxona).

### Field tests
Since 5 December 2026, international students living in Japan have used Nihongo Quest in a short field study, one session a day. Each day has a short speaking and listening check before and after the lesson, and learners rate how they experience Sakura with the *Agent Persona Instrument – Revised* (Schroeder et al., 2018). Results will be shared here after the analysis.

### What we changed from their feedback
| What learners ran into | What we changed |
|---|---|
| Most testers were complete beginners, and the verb-form patterns were too hard | One starter phrase a day built on a noun (〜をください, 〜はありますか, 〜はどこですか, 〜でお願いします) |
| Many stopped after the first day of a five-day plan | A 3-day challenge of 10–20 minutes a day |
| The check before a lesson felt impossible for beginners | The checks say plainly that not knowing yet is expected, and how to skip |
| Beginners didn't know the words the patterns use ("I couldn't understand, so how will I answer the question?") | **Kotoba: 3 new words before every lesson.** Sakura says each word and its meaning, you can repeat it out loud, the first drill questions use those words, and the next lesson opens with a quick review |
| Sakura took too long to appear on phones | Lighter models served compressed from Cloudflare R2 (about 4–5 MB per outfit instead of 10–12 MB) |
| Too many buttons after a drill; unclear what to do next | One clear next step and a linear day plan |
| Japanese-only messages (やったね！) confused learners with no Japanese | English wherever a beginner has to act |
| A new badge changed Sakura's outfit without asking | "👗 Wear it now" or "Save for later", and where to find her wardrobe |
| On phones the answer card was half off-screen | The card scrolls fully into view for each question and answer |
| Speech recognition added words the learner never said | Cleaner hints for the recogniser and a retry when it echoes them |
| The listening questions were too fast | A slower voice, and each sentence can be heard twice |
| The sign-up form's country question was read as nationality | The form asks only for the city |

### Also new
- **54 patterns** (11 practical ones added at the higher levels) and **drill rounds of 10**, each followed by a short conversation that uses the pattern
- **Home road map**, **badges** with their own artwork, and wardrobe rewards for Sakura
- a **persistent voice cache**: each line Sakura says is generated once and reused
- better Japanese reading (counters like 一人 and 八本; particles は/へ read as わ/え)
- "Forgot password?" with a code sent by email; days and streaks follow Japan time for every user

## Features

### 🧩 Yasashii Phrase
Learn **one pattern at a time: verb form + attachment = a useful phrase**. Learn one pattern and you can make many sentences.
- **54 patterns in 9 levels.** Level 0 has starter phrases built on nouns (〜をください, 〜はどこですか). Levels 1–8 are grouped by verb form: ます-stem, て, ない, た, dictionary form, can-form, let's-form and ば.
- **No conjugation rules to learn.** The learner is always shown the verb form already conjugated.
- Each pattern page shows:
  - **Kotoba · 3 new words** first: on your first visit Sakura introduces the lesson's three new words one by one (word, reading, meaning; tap 🔊 to hear it again, 🎤 to repeat it if you like). Verbs appear in the dictionary form (食べる "to eat"). Each drill round starts with these three words, and the next lesson opens with a quick review of them.
  - the formula, e.g. **[て-form] + ください**
  - a usage note
  - example sentences you can play aloud
  - a **spoken walkthrough** the first time you open a pattern: Sakura explains the meaning, formula, tip and examples while each part appears on screen (English explanation voice + Japanese voice). Skip it anytime, or replay it with ▶ Explain again.
  - **speak-first practice**: 🎤 next to each example lets you repeat after Sakura and get a kana-match score (e.g. 92%, with the parts that differ highlighted; not required). The drill's main button is **🎤 Say it**; a close-but-not-exact spoken answer isn't counted, you can retry or type it. **🙊 I can't speak now** switches everything to typing (remembered until you switch back).
  - a **drill**: Sakura gives an English prompt plus the verb form, and you type the phrase. Answers in kana, kanji or romaji are accepted, and an answer in the other style (polite or casual) still counts.
  - a **"Why?"** button, where Qwen explains a wrong answer
- **"Practise in a conversation"**: Sakura sets up situations from daily life in Japan in which you use the pattern.
- **Drill rounds of 10** end with a results card (score, the phrases ✓/✗) and the next step: repeat, practise in a conversation, or the next pattern.
- **Progress**: a pattern is marked ⭐ learned after 5 correct answers.

### 💬 Conversation
Talk with Sakura in roleplay topics (self-introduction, ramen shop, convenience store, directions, weekend plans), or freely (Free talk, Ask Sakura).
- **Topics are guided missions.** Each topic has 5 scenarios (one picked at random, preferring ones you haven't finished), about 5 answers each. A card above the input shows your goal for the step; word hints appear after 9 seconds and an example sentence after 19. If you already answered something early ("no bag, please"), Sakura skips that question. After 2 misses she gives the answer and moves on. A finished scenario earns a ★ (5 per topic), and a result card lists your answers and corrections.
- **Yasashii Phrase "Practise in a conversation"** works the same way: 3 situations per pattern, 3 answers each, using the pattern.
- Each reply comes with a correction card, a tip, and vocabulary you can save.
- You can type, or press 🎤 to speak Japanese. Speech is transcribed locally with Kotoba-Whisper and lands in the box so you can check it before sending.

### Display settings (saved per user)
- **Script:** Kana + Romaji / Romaji only / Kana only, plus an optional **Furigana** toggle (kanji with small kana on top).
- **Style (Yasashii Phrase only):** **Polite (です・ます) ↔ Casual**. It changes the pattern formulas, examples and drills, and how Sakura talks when you practise a pattern. Open conversation is always polite.
- **Help:** **Translation** (English under Sakura's replies and the examples), **Voice** (Sakura speaks automatically), **Slow** (slower voice).

### Phone layout
On a phone, the header shows the logo and the Learn / My words tabs; your profile and the display switches sit in a card underneath, Conversation and Yasashii Phrase become two coloured buttons, and Sakura's classroom sits above the chat or lesson.

### Accounts and profile
Email and password login. Each user's settings, progress, saved words and conversations are stored in PostgreSQL.

**Sakura's wardrobe** (in My profile): each of the 12 badges unlocks an item to dress Sakura in — 3 backgrounds, 3 hairstyles (odango buns, short bob, twin tails), 3 outfits (pink cape dress, red qipao, yukata) and 3 head accessories (glasses, cat ears, witch hat). All are made in VRoid Studio: hairstyles and outfits are model variants (`public/models/Sakura_<hair>_<outfit>.vrm`, 01_01 = basic); accessories are taken from base-model exports that wear them (`Sakura_01_01_<n>.vrm`). A 🎁 on the user card shows items waiting to be claimed; claimed items can be worn or taken off anytime. Background images go in `public/img/backgrounds/` as `park.jpg`, `cafe.jpg`, `fuji.jpg` (same size as the classroom, 1376×768); until then a themed gradient is shown.

**Poke Sakura**: click her and she reacts to where you clicked: pat her head (she closes her eyes happily, えへへ♪), poke her face (she's startled, then pouts, もう！), click her hand (high five, ハイタッチ！) or her body (a little twirl, じゃーん！). Each reaction has 5 short Japanese lines, one picked at random and shown with its English meaning, and she says it aloud when automatic voice is on. While she's explaining, thinking or talking she just winks: "あとでね — Later! 😉".

**My profile** (from the user card in the header): change your name, gender and profile icon (16 female + 16 male illustrated icons), and see your achievements: patterns learned, drill accuracy, day streak, messages, topics tried, words saved, progress per Yasashii level, a 5-week activity calendar and 12 badges.

**Admin** (🛠️ Admin in the profile menu, for admin accounts): **👥 Users** — every user with progress, last activity, drill accuracy and messages; search, filters and sorting; research cohorts (also in bulk); a detail page per user with achievements, per-pattern progress and conversation transcripts; rename, change role, deactivate/reactivate, reset password and delete. **📚 Content** — Yasashii Phrase patterns by level: create, edit (formulas, drill items, examples) with a live preview of every drill, reorder, and show or hide for learners (hiding keeps their progress). Make your account an admin with `npm run user:role -- <email> ADMIN`, or create the test admin with `npm run seed:admin` (`admin@nihongo.quest` / `sakura-admin`, local testing only).

Full technical documentation (architecture, data model, AI and speech pipelines, technology stack): `Nihongo-Quest-Technical-Documentation.docx`, kept outside the repository with the scenario review copy `Conversation-Missions-Draft.md` (ask the maintainer for a copy).

## Requirements

- Node.js 20+
- PostgreSQL 15+
- [Ollama](https://ollama.com) with the model installed: `ollama pull qwen3:8b`
- macOS, for the offline voices (Kyoko / Noelle). On other systems the app falls back to the browser's voice.
- Speech-to-text: `brew install whisper.cpp ffmpeg`, then `npm run stt-model` (downloads Kotoba-Whisper v2.0 q5_0, ~540 MB, into `stt-models/`).
- Lip-sync (optional, recommended): `npm run rhubarb` installs Rhubarb Lip Sync into `tools/rhubarb/` (or set `RHUBARB_BIN` to an existing copy). Without it, Sakura's mouth follows the voice volume.
- The microphone works on `localhost`; other devices need the app served over HTTPS (browser rule for mic access).

## Setup

```bash
npm install
createdb nihongo
cp .env.example .env          # set DATABASE_URL and AUTH_SECRET
npx prisma db push            # create tables
npm run seed                  # load the Yasashii Phrase patterns
npm run avatar                # only if public/models/avatar.vrm is missing
npm run seed:demo             # optional: demo account with every badge unlocked (demo@nihongo.quest / sakura1234)
npm run stt-model             # speech-to-text model (needs: brew install whisper.cpp ffmpeg)
npm run dev                   # http://localhost:3000 → create an account
```

## Editing the pattern content

Patterns live in [`data/patterns.ts`](data/patterns.ts), and verbs with all their forms in [`data/verbs.ts`](data/verbs.ts). After editing, run `npm run seed`. It updates patterns in place, so learners keep their progress.
- Each pattern has a `title` (〜てください), an `alias` (a short English name such as "Please do…", shown in the Pattern dropdown) and a `meaning`.
- Templates use placeholders such as `{te}ください`; the full list is at the top of `data/patterns.ts`.
- Seeding fails if a drill item can't be built (for example, a verb with no can-form used in a can-form pattern).
- Furigana and romaji are generated automatically by kuromoji. Readings it gets wrong can be corrected in `READING_FIXES` in [`lib/japanese.ts`](lib/japanese.ts).

Patterns can also be edited in the admin area (**📚 Content**: create, edit with a live drill preview, reorder, show/hide). ⚠️ For now, don't run `npm run seed` after editing there: it rewrites every pattern from `data/patterns.ts` and would overwrite those edits.

## Configuration (`.env`)

| Variable | Default | Notes |
|---|---|---|
| `DATABASE_URL` | | PostgreSQL connection string |
| `AUTH_SECRET` | | Session secret (`openssl rand -base64 32`) |
| `OLLAMA_URL` | `http://localhost:11434` | |
| `AVATAR_ENGINE` | `local` | `local` (our three.js VRM avatar) or `perxona` (Perxona Connect Kit, not integrated yet) |
| `LLM_PROVIDER` | `ollama` | `ollama` (local) or `openai-compatible` (LiteLLM gateway, Alibaba Qwen, OpenAI, DeepSeek, OpenRouter…) |
| `LLM_BASE_URL` / `LLM_API_KEY` / `LLM_MODEL` | — | For `openai-compatible`: base URL incl. `/v1`, API key, model name |
| `QWEN_MODEL` | `qwen3:8b` | `qwen3:30b-a3b` gives better corrections if you have the RAM |
| `TTS_PROVIDER` | `say` | `say` (macOS, offline) or `edge` (online; falls back to `say`) |
| `SAY_VOICE` / `EDGE_VOICE` | `Kyoko` / `ja-JP-NanamiNeural` | Japanese voice. `"Kyoko (Enhanced)"` is much more natural (download it in Manage Voices → Japanese) |
| `RHUBARB_BIN` | `tools/rhubarb/rhubarb` | Rhubarb Lip Sync binary for timed mouth shapes |
| `SAY_RATE_JA` | `80` | Native speaking rate of the Japanese voice (170 = default; lower = slower syllables, Enhanced voices go down to ~60) |
| `SAY_PAUSE_MS` | `300` | Pause after 。！？ (half after 、) for a calmer pace without stretching the voice |
| `SAY_TEMPO_JA` / `SAY_PITCH_JA` | `1` / `1.12` | Japanese voice stretch (< 1 slower, but sounds synthetic) and pitch (> 1 higher; 1.12 ≈ +2 semitones), ffmpeg rubberband |
| `SAY_VOICE_EN` / `EDGE_VOICE_EN` | `Samantha` / `en-US-AriaNeural` | English voice for Sakura's pattern explanations. Download a natural one first (System Settings → Accessibility → Spoken Content → Manage Voices), e.g. `"Noelle (Enhanced)"` |

## Changing the avatar

Replace `public/models/avatar.vrm` with any VRM 0.x or 1.0 model, for example one made in [VRoid Studio](https://vroid.com/studio). The bundled sample is pixiv's `VRM1_Constraint_Twist_Sample` (VRM Public License 1.0: free to use, no credit required).

## Project structure

```
app/
  login/, register/          auth pages
  api/auth/                  NextAuth + register
  api/me, api/settings       user + display settings
  api/conversations, api/chat   conversations stored in DB; Sakura replies via Qwen
  api/phrases/…              pattern list/detail, drill, check, explain
  api/words, api/tts, api/health
components/
  AppShell.tsx               header/tabs, avatar, settings panel, speech
  ConversationView.tsx, PhrasesView.tsx, WordsView.tsx
  Avatar.tsx                 three.js/VRM: pose, blink, expressions, lip-sync
  JpText.tsx                 renders Japanese per script settings
data/                        seed content (patterns, verbs, nouns)
lib/
  phrases.ts                 fill templates, build drills, check answers
  japanese.ts                kuromoji furigana/romaji + reading fixes
  prompts.ts, ollama.ts, tutor.ts   LLM prompts and calls
  settings.ts, auth.ts, db.ts, tts.ts, speech.ts
prisma/schema.prisma, prisma/seed.ts
proxy.ts                     redirects signed-out users to /login
```

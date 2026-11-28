import { toHiragana } from "./japanese";

/** Kana-level comparison of what the learner said with a target sentence (for shadowing and "almost" feedback) */
export type MatchResult = {
  /** 0..1 — share of the target's kana the learner got right */
  score: number;
  heardKana: string;
  targetKana: string;
  /** The target split into runs the learner said correctly or not (for highlighting) */
  marks: { text: string; ok: boolean }[];
};

const KANA_ONLY = /[^ぁ-ゖーー]/g;

export async function kanaOf(text: string) {
  return (await toHiragana(text)).replace(KANA_ONLY, "");
}

export async function matchSpeech(target: string, heard: string): Promise<MatchResult> {
  const [t, h] = await Promise.all([kanaOf(target), kanaOf(heard)]);
  if (!t) return { score: 0, heardKana: h, targetKana: t, marks: [] };
  // Levenshtein with backtrace: which target characters were matched exactly
  const n = t.length, m = h.length;
  const d = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (t[i - 1] === h[j - 1] ? 0 : 1));
  const ok = new Array<boolean>(n).fill(false);
  for (let i = n, j = m; i > 0 && j >= 0; ) {
    if (j > 0 && d[i][j] === d[i - 1][j - 1] + (t[i - 1] === h[j - 1] ? 0 : 1)) {
      ok[i - 1] = t[i - 1] === h[j - 1];
      i--;
      j--;
    } else if (d[i][j] === d[i - 1][j] + 1) i--;
    else j--;
  }
  const marks: MatchResult["marks"] = [];
  for (let i = 0; i < n; i++) {
    const last = marks[marks.length - 1];
    if (last && last.ok === ok[i]) last.text += t[i];
    else marks.push({ text: t[i], ok: ok[i] });
  }
  const score = Math.max(0, 1 - d[n][m] / n);
  return { score: Math.round(score * 100) / 100, heardKana: h, targetKana: t, marks };
}

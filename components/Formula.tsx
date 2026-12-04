import { SLOT_LABELS, type Rendered } from "@/lib/phraseTypes";
import type { Settings } from "@/lib/settings";
import { Kana } from "./MixedText";

/**
 * A pattern template as a formula: [て-form] + ください (placeholders as blue chips).
 * With `parts` and `settings`, the fixed Japanese parts follow the script settings and show romaji underneath.
 */
export default function Formula({
  template,
  parts,
  settings,
  small,
}: {
  template: string;
  parts?: Record<string, Rendered>;
  settings?: Pick<Settings, "scriptMode" | "showKanji">;
  /** Inline size (the other-register line in the 💡 tip) */
  small?: boolean;
}) {
  const pieces = template.split(/(\{\w+\})/).filter(Boolean);
  const showJp = settings?.scriptMode !== "romaji";
  const showRomaji = !!settings && settings.scriptMode !== "kana";
  return (
    <span className={`jp inline-flex flex-wrap items-center gap-1.5 ${small ? "text-base" : "text-lg"}`}>
      {pieces.map((part, i) => {
        const slot = part.match(/^\{(\w+)\}$/)?.[1];
        const r = parts?.[part];
        return (
          <span key={i} className="inline-flex items-center gap-1.5">
            {i > 0 && <span className="text-[var(--muted)]">+</span>}
            {slot ? (
              <span className="rounded-full border-[1.5px] border-[var(--outline)]/60 bg-[var(--sky)] px-2.5 py-0.5 text-sm font-semibold text-[var(--fg)]">
                {SLOT_LABELS[slot] ?? slot}
              </span>
            ) : r && settings ? (
              <span className="inline-flex flex-col leading-tight">
                {showJp && (
                  <b className={settings.showKanji ? "leading-[2.1]" : ""}>
                    <Kana ruby={r.ruby} settings={settings} />
                  </b>
                )}
                {showRomaji && r.romaji && <i className={showJp ? "text-xs font-normal text-[var(--muted)]" : "font-bold"}>{r.romaji}</i>}
              </span>
            ) : (
              <b>{part}</b>
            )}
          </span>
        );
      })}
    </span>
  );
}

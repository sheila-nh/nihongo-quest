"use client";

import { avatarUrl } from "@/lib/avatars";

/** Round profile icon, or the name's initial on a pink circle when no icon is chosen */
export default function UserAvatar({ avatar, name, className = "h-10 w-10 text-lg" }: { avatar: string | null | undefined; name?: string; className?: string }) {
  if (avatar)
    return (
      // eslint-disable-next-line @next/next/no-img-element -- small static icon
      <img src={avatarUrl(avatar)} alt="" className={`${className} shrink-0 rounded-full bg-white object-cover`} />
    );
  return (
    <span className={`${className} grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#fbd3df] to-[#f6a9bf] font-extrabold text-white`}>
      {(name ?? "?").slice(0, 1).toUpperCase()}
    </span>
  );
}

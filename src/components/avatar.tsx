import { avatars, isAvatarKey } from "@/lib/avatars";

export function Avatar({
  avatarKey,
  size = "md",
  className = "",
  decorative = false,
}: {
  avatarKey: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  decorative?: boolean;
}) {
  const avatar = avatars[isAvatarKey(avatarKey) ? avatarKey : "nova"];
  const sizes = { sm: "size-8 text-xs rounded-lg", md: "size-11 text-sm rounded-xl", lg: "size-16 text-xl rounded-2xl" };

  return (
    <span
      className={`inline-grid shrink-0 place-items-center bg-gradient-to-br font-semibold text-black shadow-inner shadow-white/20 ${avatar.gradient} ${sizes[size]} ${className}`}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : `${avatar.label} avatar`}
      role={decorative ? undefined : "img"}
    >
      {avatar.glyph}
    </span>
  );
}

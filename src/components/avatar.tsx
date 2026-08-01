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
  const sizes = {
    sm: "size-8 text-xs rounded-[0.625rem]",
    md: "size-11 text-sm rounded-[0.875rem]",
    lg: "size-16 text-xl rounded-[1.125rem]",
  };

  return (
    <span
      className={`inline-grid shrink-0 place-items-center bg-gradient-to-br font-semibold text-black shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_6px_16px_rgba(0,0,0,0.2)] ${avatar.gradient} ${sizes[size]} ${className}`}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : `${avatar.label} avatar`}
      role={decorative ? undefined : "img"}
    >
      {avatar.glyph}
    </span>
  );
}

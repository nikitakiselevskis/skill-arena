export const avatarKeys = ["nova", "echo", "vanta", "flux", "orbit", "apex"] as const;

export type AvatarKey = (typeof avatarKeys)[number];

export const avatars: Record<AvatarKey, { label: string; gradient: string; glyph: string }> = {
  nova: { label: "Nova", gradient: "from-lime-200 to-emerald-500", glyph: "N" },
  echo: { label: "Echo", gradient: "from-cyan-200 to-blue-500", glyph: "E" },
  vanta: { label: "Vanta", gradient: "from-zinc-200 to-zinc-600", glyph: "V" },
  flux: { label: "Flux", gradient: "from-violet-200 to-fuchsia-500", glyph: "F" },
  orbit: { label: "Orbit", gradient: "from-amber-200 to-orange-500", glyph: "O" },
  apex: { label: "Apex", gradient: "from-rose-200 to-red-500", glyph: "A" },
};

export function isAvatarKey(value: string): value is AvatarKey {
  return avatarKeys.includes(value as AvatarKey);
}

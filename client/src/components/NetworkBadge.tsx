import type { Network } from "../api/types";

export function NetworkBadge({
  network,
  size = "md",
}: {
  network: Pick<Network, "name" | "color" | "logoText">;
  size?: "sm" | "md" | "lg";
}) {
  const dims =
    size === "lg" ? "h-12 w-12 text-base" : size === "sm" ? "h-8 w-8 text-[10px]" : "h-10 w-10 text-xs";
  return (
    <span
      className={`flex ${dims} shrink-0 items-center justify-center rounded-xl font-bold text-white shadow-sm`}
      style={{ backgroundColor: network.color }}
    >
      {network.logoText ?? network.name.slice(0, 3).toUpperCase()}
    </span>
  );
}

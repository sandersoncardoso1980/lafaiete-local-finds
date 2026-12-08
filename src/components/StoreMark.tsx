import { Crown } from "lucide-react";
import { cn } from "@/lib/utils";
import { gemIndex } from "@/lib/mall";

export function StoreMark({
  name,
  seed = name,
  className,
}: {
  name: string;
  seed?: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center font-display font-semibold text-gem-foreground ring-1 ring-black/5",
        className,
      )}
      style={{ background: `var(--gem-${gemIndex(seed)})` }}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}

export function VipBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-gold/80 px-2.5 py-1 text-xs font-bold tracking-wide text-gold-foreground shadow-soft ring-1 ring-white/40 backdrop-blur-md",
        className,
      )}
    >
      <Crown className="h-3 w-3" aria-hidden="true" />
      VIP
    </span>
  );
}

import { Link } from "@tanstack/react-router";
import { ArrowUpRight, MapPin } from "lucide-react";
import { StoreMark, VipBadge } from "@/components/StoreMark";
import { MerchantImage } from "@/components/MerchantImage";

type S = {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  neighborhood: string | null;
  is_vip: boolean | null;
  cover_path?: string | null;
  categories: { name: string } | null;
};

export function StoreCard({ s }: { s: S }) {
  return (
    <Link
      to="/lojas/$slug"
      params={{ slug: s.slug }}
      className="glass group flex min-w-0 flex-col gap-0 overflow-hidden rounded-3xl border shopping-tile"
    >
      <div className="relative h-28 overflow-hidden bg-surface sm:h-32">
        {s.cover_path ? (
          <MerchantImage path={s.cover_path} alt={s.name} className="h-full w-full rounded-none" />
        ) : (
          <div className="flex h-full w-full items-end justify-between bg-gradient-to-br from-secondary via-surface to-blush p-4">
            <StoreMark
              name={s.name}
              seed={s.slug}
              className="h-14 w-14 rounded-2xl text-2xl shadow-soft sm:h-16 sm:w-16"
            />
            <span
              className="glass grid h-9 w-9 place-items-center rounded-full border text-muted-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
              aria-hidden="true"
            >
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
        )}
        {s.is_vip && (
          <span className="absolute left-3 top-3">
            <VipBadge className="shadow-soft" />
          </span>
        )}
        {s.cover_path && (
          <span
            className="glass absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border text-muted-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
            aria-hidden="true"
          >
            <ArrowUpRight className="h-4 w-4" />
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1 p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 min-w-0 break-words font-display text-lg font-semibold leading-snug sm:text-xl">
            {s.name}
          </h3>
        </div>
        {s.tagline && (
          <p className="mt-1 line-clamp-2 break-words text-sm leading-relaxed text-muted-foreground">
            {s.tagline}
          </p>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          {s.neighborhood && (
            <p className="flex min-w-0 items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
              <span className="min-w-0 break-words">{s.neighborhood}</span>
            </p>
          )}
          {s.categories?.name && (
            <span className="glass rounded-full border px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
              {s.categories.name}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

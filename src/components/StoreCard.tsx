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
      className="group flex min-w-0 gap-3 rounded-lg border bg-card p-5 shadow-soft shopping-tile sm:gap-4"
    >
      {s.cover_path ? <MerchantImage path={s.cover_path} alt={s.name} className="h-12 w-12 shrink-0 rounded-lg sm:h-14 sm:w-14" /> : <StoreMark
        name={s.name}
        seed={s.slug}
        className="h-12 w-12 rounded-lg text-lg sm:h-14 sm:w-14 sm:text-xl"
      />}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 min-w-0 break-words text-base font-semibold leading-snug sm:text-lg">
            {s.name}
          </h3>
          {s.is_vip ? <VipBadge className="shrink-0" /> : <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" aria-hidden="true" />}
        </div>
        {s.tagline && (
          <p className="mt-0.5 line-clamp-2 break-words text-sm text-muted-foreground">
            {s.tagline}
          </p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          {s.neighborhood && (
            <p className="flex min-w-0 items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="min-w-0 break-words">{s.neighborhood}</span>
            </p>
          )}
          {s.categories?.name && (
            <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
              {s.categories.name}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
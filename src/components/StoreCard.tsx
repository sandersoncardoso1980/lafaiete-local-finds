import { Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { StoreMark, VipBadge } from "@/components/StoreMark";

type S = {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  neighborhood: string | null;
  is_vip: boolean | null;
  categories: { name: string } | null;
};

export function StoreCard({ s }: { s: S }) {
  return (
    <Link
      to="/lojas/$slug"
      params={{ slug: s.slug }}
      className="group flex gap-4 rounded-3xl border bg-card p-4 shadow-soft transition-[border-color,box-shadow] hover:border-primary/40 hover:shadow-lift"
    >
      <StoreMark name={s.name} seed={s.slug} className="h-14 w-14 rounded-2xl text-xl" />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate text-lg font-semibold leading-snug">{s.name}</h3>
          {s.is_vip && <VipBadge className="shrink-0" />}
        </div>
        {s.tagline && (
          <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{s.tagline}</p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          {s.neighborhood && (
            <p className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {s.neighborhood}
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

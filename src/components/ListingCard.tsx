import { Link } from "@tanstack/react-router";
import { Store } from "lucide-react";
import { discountPercent, formatPrice, kindLabel, type Kind } from "@/lib/mall";
import { MerchantImage } from "@/components/MerchantImage";

type L = {
  id: string;
  kind: string;
  title: string;
  description: string;
  price_cents: number | null;
  old_price_cents: number | null;
  image_path?: string | null;
  stores?: { name: string; slug: string } | null;
};

export function ListingCard({ l }: { l: L }) {
  const price = formatPrice(l.price_cents);
  const old = formatPrice(l.old_price_cents);
  const off = discountPercent(l.price_cents, l.old_price_cents);
  const promo = l.kind === "promocao";
  return (
    <article className="glass group flex min-w-0 flex-1 flex-col overflow-hidden rounded-3xl border shopping-tile">
      {l.image_path && (
        <div className="relative">
          <MerchantImage
            path={l.image_path}
            alt={l.title}
            className="aspect-[4/3] w-full rounded-none"
          />
          {off !== null && (
            <span className="absolute left-3 top-3 rounded-full bg-promo px-3 py-1 text-xs font-bold text-promo-foreground shadow-soft">
              -{off}%
            </span>
          )}
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`glass rounded-full border px-2.5 py-1 text-xs font-semibold ${promo ? "text-promo" : "text-secondary-foreground"}`}
          >
            {kindLabel[l.kind as Kind] ?? l.kind}
          </span>
          {off !== null && !l.image_path && (
            <span className="glass rounded-full border px-2.5 py-1 text-xs font-semibold text-promo">
              {off}% de desconto
            </span>
          )}
        </div>
        <h3 className="mt-3 break-words font-display text-lg font-semibold leading-snug sm:text-xl">
          {l.title}
        </h3>
        <p className="mt-1.5 line-clamp-3 flex-1 break-words text-sm leading-relaxed text-muted-foreground">
          {l.description}
        </p>
        {(price || l.stores) && (
          <div className="mt-5 border-t pt-4">
            {old && <p className="text-sm text-muted-foreground line-through">{old}</p>}
            {price && (
              <p className="font-display text-2xl font-bold leading-none tracking-normal text-primary">
                {price}
              </p>
            )}
            {l.stores && (
              <Link
                to="/lojas/$slug"
                params={{ slug: l.stores.slug }}
                className={`flex min-w-0 items-start gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-primary ${price ? "mt-3" : ""}`}
              >
                <Store className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span className="line-clamp-2 min-w-0 break-words">{l.stores.name}</span>
              </Link>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

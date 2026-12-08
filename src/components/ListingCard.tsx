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
    <article className="flex min-w-0 flex-1 flex-col rounded-lg border bg-card p-5 shadow-soft shopping-tile sm:p-6">
      {l.image_path && <MerchantImage path={l.image_path} alt={l.title} className="mb-4 aspect-square w-full rounded-lg" />}
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${promo ? "bg-blush text-promo" : "bg-secondary text-secondary-foreground"}`}
        >
          {kindLabel[l.kind as Kind] ?? l.kind}
        </span>
        {off !== null && (
          <span className="rounded-full bg-promo/10 px-2.5 py-0.5 text-xs font-semibold text-promo">
            {off}% de desconto
          </span>
        )}
      </div>
      <h3 className="mt-4 break-words text-lg font-semibold leading-snug">{l.title}</h3>
      <p className="mt-1.5 line-clamp-3 flex-1 break-words text-sm leading-relaxed text-muted-foreground">
        {l.description}
      </p>
      {(price || l.stores) && (
        <div className="mt-5 border-t pt-4">
          {old && <p className="text-sm text-muted-foreground line-through">{old}</p>}
          {price && (
            <p className="font-display text-2xl font-semibold leading-none tracking-normal text-primary">
              {price}
            </p>
          )}
          {l.stores && (
            <Link
              to="/lojas/$slug"
              params={{ slug: l.stores.slug }}
              className={`flex min-w-0 items-start gap-1.5 text-sm font-medium text-foreground hover:text-primary ${price ? "mt-3" : ""}`}
            >
              <Store className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="line-clamp-2 min-w-0 break-words">{l.stores.name}</span>
            </Link>
          )}
        </div>
      )}
    </article>
  );
}
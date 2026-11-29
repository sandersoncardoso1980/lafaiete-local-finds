import { Link } from "@tanstack/react-router";
import { formatPrice, kindLabel, type Kind } from "@/lib/mall";

type L = { id: string; kind: string; title: string; description: string; price_cents: number | null; old_price_cents: number | null; stores?: { name: string; slug: string } | null };

export function ListingCard({ l }: { l: L }) {
  const price = formatPrice(l.price_cents);
  const old = formatPrice(l.old_price_cents);
  const promo = l.kind === "promocao";
  return (
    <article className="flex flex-col rounded-xl border bg-card p-5 transition-shadow hover:shadow-elegant">
      <span className={`w-fit rounded-full px-2.5 py-0.5 text-xs font-semibold ${promo ? "bg-promo text-promo-foreground" : "bg-secondary text-secondary-foreground"}`}>{kindLabel[l.kind as Kind] ?? l.kind}</span>
      <h3 className="mt-3 font-semibold text-card-foreground">{l.title}</h3>
      <p className="mt-1 flex-1 text-sm text-muted-foreground">{l.description}</p>
      <div className="mt-4 flex items-baseline gap-2">
        {price && <span className="text-lg font-bold text-primary">{price}</span>}
        {old && <span className="text-sm text-muted-foreground line-through">{old}</span>}
      </div>
      {l.stores && <Link to="/lojas/$slug" params={{ slug: l.stores.slug }} className="mt-2 text-sm font-medium text-foreground underline-offset-4 hover:underline">{l.stores.name}</Link>}
    </article>
  );
}

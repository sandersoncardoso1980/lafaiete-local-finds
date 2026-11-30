import { Link } from "@tanstack/react-router";
import { Gem } from "lucide-react";

const links = [
  { href: "/#promocoes", label: "Promoções" },
  { href: "/#lojas", label: "Lojas" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Gem className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-semibold leading-none tracking-tight">
            Lafaiete
            <span className="ml-1.5 hidden font-medium text-muted-foreground sm:inline">
              Shopping Virtual
            </span>
          </span>
        </Link>
        <div className="flex items-center gap-1.5">
          <nav aria-label="Principal" className="hidden items-center sm:flex">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <a
            href="/#anuncie"
            className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-ink-foreground transition-opacity hover:opacity-90"
          >
            Anuncie sua loja
          </a>
        </div>
      </div>
    </header>
  );
}

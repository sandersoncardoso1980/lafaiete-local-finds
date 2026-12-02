import { Link } from "@tanstack/react-router";

const links = [
  { href: "/#promocoes", label: "Promoções" },
  { href: "/#lojas", label: "Lojas" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link
          to="/"
          aria-label="LAF360 — Lafaiete Shopping Virtual"
          className="flex min-w-0 items-center gap-2.5"
        >
          <img
            src="/logo-laf360.png"
            alt="LAF360"
            width={48}
            height={48}
            className="h-12 w-12 shrink-0 object-contain"
          />
          <span className="hidden truncate font-display text-sm font-medium leading-none tracking-tight text-muted-foreground sm:inline">
            Shopping Virtual
          </span>
        </Link>
        <div className="flex shrink-0 items-center gap-1.5">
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
          <Link
            to="/painel"
            className="whitespace-nowrap rounded-full bg-ink px-3.5 py-2 text-sm font-semibold text-ink-foreground transition-opacity hover:opacity-90 sm:px-4"
          >
            Área<span className="hidden sm:inline"> do lojista</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
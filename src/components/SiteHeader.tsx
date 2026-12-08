import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, Menu, X } from "lucide-react";

const links = [
  { href: "/", label: "Início" },
  { href: "/#destaques", label: "Destaques" },
  { href: "/#promocoes", label: "Promoções" },
  { href: "/#lojas", label: "Lojas" },
  { href: "/#anuncie", label: "Anuncie" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="glass-strong sticky top-0 z-30 border-b shadow-[0_1px_0_color-mix(in_oklab,var(--primary)_8%,transparent)]">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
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
            className="glass h-12 w-12 shrink-0 rounded-2xl object-contain"
          />
          <span className="hidden min-w-0 flex-col leading-none sm:flex">
            <span className="font-display text-lg font-bold tracking-tight text-foreground">
              LAF360<span className="text-primary">.</span>
            </span>
            <span className="truncate text-xs font-medium text-muted-foreground">
              Shopping Virtual
            </span>
          </span>
        </Link>
        <div className="flex shrink-0 items-center gap-1.5">
          <nav aria-label="Principal" className="hidden items-center lg:flex">
            {links.map((l) =>
              l.href === "/" ? (
                <Link
                  key={l.href}
                  to="/"
                  className="rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  {l.label}
                </Link>
              ) : (
                <a
                  key={l.href}
                  href={l.href}
                  className="rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  {l.label}
                </a>
              ),
            )}
          </nav>
          <Button
            asChild
            className="hidden h-10 rounded-full bg-primary px-4 font-semibold text-primary-foreground shadow-glow hover:bg-primary/90 sm:inline-flex"
          >
            <Link to="/painel">
              Área do lojista <ArrowUpRight aria-hidden="true" />
            </Link>
          </Button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            className="glass grid h-10 w-10 place-items-center rounded-full border text-foreground transition-colors hover:bg-white/40 lg:hidden"
          >
            {open ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
      {open && (
        <nav
          id="menu-mobile"
          aria-label="Menu mobile"
          className="glass-strong border-t px-4 pb-5 pt-3 lg:hidden"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-1">
            {links.map((l) =>
              l.href === "/" ? (
                <Link
                  key={l.href}
                  to="/"
                  onClick={() => setOpen(false)}
                  className="rounded-2xl px-4 py-3 text-base font-medium text-foreground transition-colors hover:bg-accent"
                >
                  {l.label}
                </Link>
              ) : (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="rounded-2xl px-4 py-3 text-base font-medium text-foreground transition-colors hover:bg-accent"
                >
                  {l.label}
                </a>
              ),
            )}
            <Button
              asChild
              className="mt-3 h-11 rounded-full bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <Link to="/painel" onClick={() => setOpen(false)}>
                Área do lojista <ArrowUpRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </nav>
      )}
    </header>
  );
}

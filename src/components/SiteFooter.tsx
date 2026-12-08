import { Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";

const navLinks = [
  { href: "/", label: "Início" },
  { href: "/#destaques", label: "Destaques" },
  { href: "/#promocoes", label: "Promoções" },
  { href: "/#lojas", label: "Lojas" },
  { href: "/#anuncie", label: "Anuncie" },
];

export function SiteFooter() {
  return (
    <footer className="glass mt-16 border-t sm:mt-24">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src="/logo-laf360.png"
              alt="LAF360"
              width={56}
              height={56}
              loading="lazy"
              className="glass h-14 w-14 shrink-0 rounded-2xl object-contain"
            />
            <div className="min-w-0">
              <p className="font-display text-lg font-bold leading-tight">
                LAF360<span className="text-primary">.</span>
              </p>
              <p className="text-sm font-medium text-muted-foreground">Lafaiete Shopping Virtual</p>
            </div>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            O comércio de Conselheiro Lafaiete, MG, num só lugar.
          </p>
          <p className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            Conselheiro Lafaiete • MG
          </p>
        </div>

        <nav aria-label="Navegação do rodapé">
          <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
            Navegação
          </p>
          <ul className="mt-4 space-y-2.5 text-sm font-medium text-muted-foreground">
            {navLinks.map((l) => (
              <li key={l.label}>
                {l.href === "/" ? (
                  <Link to="/" className="transition-colors hover:text-primary">
                    {l.label}
                  </Link>
                ) : (
                  <a href={l.href} className="transition-colors hover:text-primary">
                    {l.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Para lojistas">
          <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
            Para lojistas
          </p>
          <ul className="mt-4 space-y-2.5 text-sm font-medium text-muted-foreground">
            <li>
              <Link to="/painel" className="transition-colors hover:text-primary">
                Área do lojista
              </Link>
            </li>
            <li>
              <a href="/#anuncie" className="transition-colors hover:text-primary">
                Anuncie
              </a>
            </li>
            <li>
              <a href="/#lojas" className="transition-colors hover:text-primary">
                Ver lojas
              </a>
            </li>
          </ul>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Cadastre seu estabelecimento e divulgue produtos, serviços e promoções para Lafaiete.
          </p>
        </nav>
      </div>
      <div className="border-t border-white/30">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs text-muted-foreground sm:px-6">
          <p>LAF360 — Lafaiete Shopping Virtual</p>
          <p>Feito em Conselheiro Lafaiete, MG</p>
        </div>
      </div>
    </footer>
  );
}

import { Link } from "@tanstack/react-router";
import { Gem } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Gem className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display font-semibold leading-tight">Lafaiete Shopping Virtual</p>
            <p className="text-sm text-muted-foreground">
              O comércio de Conselheiro Lafaiete, MG, num só lugar.
            </p>
          </div>
        </div>
        <nav aria-label="Rodapé" className="flex gap-5 text-sm font-medium text-muted-foreground">
          <Link to="/" className="hover:text-foreground">
            Início
          </Link>
          <a href="/#promocoes" className="hover:text-foreground">
            Promoções
          </a>
          <a href="/#lojas" className="hover:text-foreground">
            Lojas
          </a>
          <a href="/#anuncie" className="hover:text-foreground">
            Anuncie
          </a>
        </nav>
      </div>
    </footer>
  );
}

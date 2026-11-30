import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t sm:mt-24">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-2.5">
          <img
            src="/logo-laf360.png"
            alt="LAF360"
            width={56}
            height={56}
            loading="lazy"
            className="h-14 w-14 shrink-0 object-contain"
          />
          <div className="min-w-0">
            <p className="font-display font-semibold leading-tight">Lafaiete Shopping Virtual</p>
            <p className="text-sm text-muted-foreground">
              O comércio de Conselheiro Lafaiete, MG, num só lugar.
            </p>
          </div>
        </div>
        <nav
          aria-label="Rodapé"
          className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-muted-foreground"
        >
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
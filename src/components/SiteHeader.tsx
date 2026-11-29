import { Link } from "@tanstack/react-router";
import { ShoppingBag } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link to="/" className="flex items-center gap-2">
          <span className="rounded-lg bg-primary p-1.5 text-primary-foreground"><ShoppingBag className="h-5 w-5" /></span>
          <span className="font-display text-xl text-foreground">Lafaiete <span className="text-primary">Shopping Virtual</span></span>
        </Link>
        <nav className="hidden gap-6 text-sm font-medium text-muted-foreground sm:flex">
          <a href="/#promocoes" className="hover:text-foreground">Promoções</a>
          <a href="/#lojas" className="hover:text-foreground">Lojas</a>
          <a href="/#anuncie" className="hover:text-foreground">Anuncie</a>
        </nav>
      </div>
    </header>
  );
}

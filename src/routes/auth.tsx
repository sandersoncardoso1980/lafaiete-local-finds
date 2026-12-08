import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/SiteHeader";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Acesso do lojista — Lafaiete Shopping Virtual" },
      {
        name: "description",
        content:
          "Entre para gerenciar seu estabelecimento e anúncios no Lafaiete Shopping Virtual.",
      },
      { property: "og:title", content: "Acesso do lojista — Lafaiete Shopping Virtual" },
      {
        property: "og:description",
        content: "Sua área para gerenciar lojas, produtos, serviços e promoções.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // /~oauth/initiate (Lovable Cloud Auth) só existe quando o site está hospedado
  // no Lovable; em qualquer outro host (ex.: Vercel) o login precisa do Supabase.
  const [isLovableHost, setIsLovableHost] = useState(false);
  useEffect(() => {
    setIsLovableHost(window.location.hostname.endsWith(".lovable.app"));
  }, []);
  const { data: user } = useQuery({
    queryKey: ["auth-user"],
    queryFn: async () => (await supabase.auth.getUser()).data.user,
  });
  useEffect(() => {
    if (user) void navigate({ to: "/painel", replace: true });
  }, [user, navigate]);
  async function signIn(provider: "google" | "lovable") {
    setBusy(true);
    setError("");
    try {
      if (provider === "google" && !isLovableHost) {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo: `${window.location.origin}/auth` },
        });
        if (error) throw error;
        return; // redirecionado para o Google
      }
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: `${window.location.origin}/auth`,
      });
      if (result.error) throw result.error;
      if (result.redirected) return;
      const { data } = await supabase.auth.getUser();
      if (data.user) await navigate({ to: "/painel", replace: true });
    } catch {
      setError("Não foi possível entrar. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-md px-5 py-16 sm:py-24">
        <img
          src="/logo-laf360.png"
          alt="Lafaiete Shopping Virtual"
          className="mb-6 h-24 w-24 object-contain"
        />
        <p className="text-sm font-medium text-primary">Lafaiete Shopping Virtual</p>
        <h1 className="mt-2 text-3xl font-semibold">Área do lojista</h1>
        <div className="mt-8 space-y-3">
          <Button
            variant="outline"
            className="google-sign-in h-12 w-full"
            disabled={busy}
            onClick={() => void signIn("google")}
          >
            <svg
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              className="size-[18px]"
            >
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
              />
            </svg>
            Continuar com Google
          </Button>
          {isLovableHost && (
            <Button
              variant="outline"
              className="h-12 w-full"
              disabled={busy}
              onClick={() => void signIn("lovable")}
            >
              <LovableMark />
              Continuar com Lovable
            </Button>
          )}
        </div>
        {error && (
          <p role="alert" className="mt-4 text-sm text-destructive">
            {error}
          </p>
        )}
        <Button variant="link" asChild className="mt-6 px-0">
          <Link to="/">Voltar ao shopping</Link>
        </Button>
      </main>
    </div>
  );
}

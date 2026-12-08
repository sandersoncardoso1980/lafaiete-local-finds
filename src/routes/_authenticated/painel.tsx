import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { CreditCard, LogOut, Pencil, Plus, RefreshCw, Settings, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { merchantQuery, merchantSlug, parseMerchantPrice, removeMerchantImage, uploadMerchantImage } from "@/lib/merchant";
import { formatPrice, kindLabel, type Kind } from "@/lib/mall";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MerchantPhotoField } from "@/components/MerchantPhotoField";
import { MerchantImage } from "@/components/MerchantImage";
import { createMerchantCheckout, createMerchantPortal } from "@/lib/stripe.functions";
import { formatSubscriptionDate, MERCHANT_PLAN, type MerchantSubscription } from "@/lib/subscription";

export const Route = createFileRoute("/_authenticated/painel")({
  head: () => ({ meta: [{ title: "Painel do lojista — Lafaiete Shopping Virtual" }, { name: "robots", content: "noindex" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(merchantQuery),
  component: Painel,
  errorComponent: () => <main className="p-10 text-center">Não foi possível carregar seu painel. Recarregue a página.</main>,
  notFoundComponent: () => <main className="p-10 text-center">Painel não encontrado.</main>,
});

type Data = Awaited<ReturnType<NonNullable<typeof merchantQuery.queryFn>>>;
type Store = Data["stores"][number];
type Listing = Store["listings"][number];
const field = "space-y-1.5 text-sm font-medium";
const val = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

function Painel() {
  const { data } = useSuspenseQuery({ ...merchantQuery, refetchInterval: 60_000, refetchOnWindowFocus: true });
  const [storeId, setStoreId] = useState<string | null>(data.stores[0]?.id ?? null);
  const [editingStore, setEditingStore] = useState(data.stores.length === 0);
  const navigate = useNavigate();
  const store = data.stores.find((s) => s.id === storeId) ?? data.stores[0];
  return <div className="min-h-screen bg-background">
    <header className="border-b bg-card"><div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4"><Link to="/" className="flex items-center gap-2"><img src="/logo-laf360.png" alt="LAF360" className="h-11 w-11 object-contain" /><span className="font-semibold">Painel do lojista</span></Link><Button variant="ghost" onClick={async () => { await supabase.auth.signOut(); await navigate({ to: "/" }); }}><LogOut />Sair</Button></div></header>
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <SubscriptionCard subscription={data.subscription} />
      {data.subscription.subscribed ? <>
        <div className="flex flex-wrap items-center gap-2">{data.stores.map((s) => <Button key={s.id} variant={s.id === store?.id ? "default" : "outline"} onClick={() => { setStoreId(s.id); setEditingStore(false); }}>{s.name}</Button>)}<Button variant="outline" onClick={() => { setStoreId(null); setEditingStore(true); }}><Plus />Novo estabelecimento</Button></div>
        {editingStore || !store ? <StoreForm key={storeId ?? "new"} data={data} store={storeId ? store : undefined} onSaved={(id) => { setStoreId(id); setEditingStore(false); }} onCancel={data.stores.length ? () => setEditingStore(false) : undefined} /> : <>
          <section className="overflow-hidden rounded-lg border bg-card">{store.cover_path && <MerchantImage path={store.cover_path} alt={`Foto de ${store.name}`} className="aspect-[16/5] w-full" />}<div className="flex flex-wrap items-start justify-between gap-4 p-5"><div><h1 className="text-3xl font-semibold">{store.name}</h1><p className="mt-1 text-muted-foreground">{store.tagline}</p></div><div className="flex gap-2"><Button variant="outline" asChild><Link to="/lojas/$slug" params={{ slug: store.slug }}>Ver página</Link></Button><Button onClick={() => setEditingStore(true)}><Pencil />Editar loja</Button></div></div></section>
          <Listings store={store} userId={data.userId} />
        </>}
      </> : <section className="rounded-lg border border-dashed p-8 text-center"><h2 className="text-xl font-semibold">Seu espaço de divulgação está pronto</h2><p className="mx-auto mt-2 max-w-xl text-muted-foreground">Assine para cadastrar seu estabelecimento e publicar produtos, serviços e promoções. Seus clientes navegam e entram em contato gratuitamente, sem precisar de assinatura.</p></section>}
    </main>
  </div>;
}

function SubscriptionCard({ subscription }: { subscription: MerchantSubscription }) {
  const qc = useQueryClient();
  const checkoutFn = useServerFn(createMerchantCheckout);
  const portalFn = useServerFn(createMerchantPortal);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<"checkout" | "portal" | "refresh" | null>(null);
  const renewal = formatSubscriptionDate(subscription.currentPeriodEnd);
  const open = (url: string) => { const opened = window.open(url, "_blank", "noopener,noreferrer"); if (!opened) window.location.assign(url); };
  const run = async (action: "checkout" | "portal") => {
    setBusy(action); setError("");
    try { const { url } = action === "checkout" ? await checkoutFn() : await portalFn(); open(url); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Não foi possível abrir o Stripe. Tente novamente."); }
    finally { setBusy(null); }
  };
  const refresh = async () => { setBusy("refresh"); setError(""); try { await qc.invalidateQueries({ queryKey: ["merchant"] }); } catch { setError("Não foi possível atualizar a assinatura."); } finally { setBusy(null); } };
  return <section className={`rounded-lg border p-5 ${subscription.subscribed ? "border-primary/40 bg-primary/5" : "border-gold/50 bg-gold/15"}`}>
    <div className="flex flex-wrap items-start justify-between gap-4"><div>
      <p className="text-sm font-medium text-primary">{MERCHANT_PLAN.name}</p>
      <h1 className="mt-1 text-2xl font-semibold">{subscription.subscribed ? subscription.source === "cortesia" ? "Assinatura ativa por cortesia" : "Assinatura ativa" : subscription.status === "past_due" ? "Pagamento pendente" : "Divulgue seu negócio em Lafaiete"}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{subscription.subscribed ? subscription.source === "cortesia" ? "Seu acesso de lojista está liberado, sem cobrança." : `R$ 49,90 por mês${renewal ? ` · Próxima renovação: ${renewal}` : ""}` : "R$ 49,90 por mês · cancele quando quiser pelo Stripe."}</p>
    </div><div className="flex flex-wrap gap-2">
      {!subscription.subscribed && <Button disabled={busy !== null} onClick={() => void run("checkout")}><CreditCard />{busy === "checkout" ? "Abrindo..." : subscription.status === "past_due" ? "Regularizar assinatura" : "Assinar por R$ 49,90/mês"}</Button>}
      {subscription.hasStripeCustomer && <Button variant="outline" disabled={busy !== null} onClick={() => void run("portal")}><Settings />{busy === "portal" ? "Abrindo..." : "Gerenciar assinatura"}</Button>}
      <Button variant="ghost" disabled={busy !== null} onClick={() => void refresh()}><RefreshCw className={busy === "refresh" ? "animate-spin" : ""} />Atualizar status</Button>
    </div></div>
    {!subscription.subscribed && <p className="mt-3 text-sm">Após concluir o pagamento na aba do Stripe, volte aqui e toque em “Atualizar status”.</p>}
    {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
  </section>;
}

function StoreForm({ data, store, onSaved, onCancel }: { data: Data; store: Store | undefined; onSaved: (id: string) => void; onCancel: (() => void) | undefined }) {
  const qc = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const save = useMutation({ mutationFn: async (f: FormData) => {
    const name = val(f, "name"); if (!name) throw new Error("Informe o nome do estabelecimento.");
    const cover = file ? await uploadMerchantImage(file, data.userId) : removePhoto ? null : store?.cover_path ?? null;
    const logo = logoFile ? await uploadMerchantImage(logoFile, data.userId) : removeLogo ? null : store?.logo_path ?? null;
    const row = { name, category_id: val(f, "category_id"), tagline: val(f, "tagline"), description: val(f, "description"), address: val(f, "address"), neighborhood: val(f, "neighborhood"), phone: val(f, "phone"), whatsapp: val(f, "whatsapp").replace(/\D/g, ""), hours: val(f, "hours"), cover_path: cover, logo_path: logo };
    const result = store ? await supabase.from("stores").update(row).eq("id", store.id).select("id").single() : await supabase.from("stores").insert({ ...row, owner_id: data.userId, slug: `${merchantSlug(name)}-${crypto.randomUUID().slice(0, 6)}` }).select("id").single();
    if (result.error) { if (file) await removeMerchantImage(cover); if (logoFile) await removeMerchantImage(logo); throw new Error("Não foi possível salvar o estabelecimento."); }
    if (store?.cover_path && store.cover_path !== cover) await removeMerchantImage(store.cover_path);
    if (store?.logo_path && store.logo_path !== logo) await removeMerchantImage(store.logo_path);
    return result.data.id;
  }, onSuccess: async (id) => { await Promise.all([qc.invalidateQueries({ queryKey: ["merchant"] }), qc.invalidateQueries({ queryKey: ["home"] }), qc.invalidateQueries({ queryKey: ["store"] })]); onSaved(id); } });
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); save.mutate(new FormData(e.currentTarget)); };
  return <form onSubmit={submit} className="space-y-6 rounded-lg border bg-card p-5 sm:p-7"><h1 className="text-2xl font-semibold">{store ? "Editar estabelecimento" : "Cadastrar estabelecimento"}</h1>
    <MerchantPhotoField label="Foto da loja" path={removePhoto ? null : store?.cover_path ?? null} file={file} onChange={(f) => { setFile(f); setRemovePhoto(false); }} onRemove={() => { setFile(null); setRemovePhoto(true); }} />
    <MerchantPhotoField label="Logo da loja" path={removeLogo ? null : store?.logo_path ?? null} file={logoFile} onChange={(f) => { setLogoFile(f); setRemoveLogo(false); }} onRemove={() => { setLogoFile(null); setRemoveLogo(true); }} />
    <div className="grid gap-4 sm:grid-cols-2"><label className={field}>Nome<Input name="name" required defaultValue={store?.name} /></label><label className={field}>Categoria<select name="category_id" required defaultValue={store?.category_id ?? data.categories[0]?.id} className="h-9 w-full rounded-md border bg-background px-3">{data.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label className={`${field} sm:col-span-2`}>Frase curta<Input name="tagline" defaultValue={store?.tagline} /></label><label className={`${field} sm:col-span-2`}>Descrição<Textarea name="description" defaultValue={store?.description} /></label><label className={field}>Endereço<Input name="address" defaultValue={store?.address} /></label><label className={field}>Bairro<Input name="neighborhood" defaultValue={store?.neighborhood} /></label><label className={field}>Telefone<Input name="phone" defaultValue={store?.phone} /></label><label className={field}>WhatsApp<Input name="whatsapp" placeholder="5531999999999" defaultValue={store?.whatsapp} /></label><label className={`${field} sm:col-span-2`}>Horário<Input name="hours" defaultValue={store?.hours} /></label></div>
    {save.error && <p role="alert" className="text-sm text-destructive">{save.error.message}</p>}<div className="flex gap-2"><Button disabled={save.isPending}>{save.isPending ? "Salvando..." : "Salvar estabelecimento"}</Button>{onCancel && <Button type="button" variant="outline" onClick={onCancel}>Cancelar</Button>}</div></form>;
}

function Listings({ store, userId }: { store: Store; userId: string }) {
  const [editing, setEditing] = useState<Listing | "new" | null>(null);
  const qc = useQueryClient();
  const remove = useMutation({ mutationFn: async (l: Listing) => { const { error } = await supabase.from("listings").delete().eq("id", l.id); if (error) throw error; await removeMerchantImage(l.image_path); }, onSuccess: () => Promise.all([qc.invalidateQueries({ queryKey: ["merchant"] }), qc.invalidateQueries({ queryKey: ["home"] }), qc.invalidateQueries({ queryKey: ["store"] })]) });
  return <section className="space-y-4"><div className="flex items-center justify-between"><h2 className="text-2xl font-semibold">Produtos, serviços e promoções</h2><Button onClick={() => setEditing("new")}><Plus />Novo anúncio</Button></div>
    {editing && <ListingForm key={editing === "new" ? "new" : editing.id} store={store} userId={userId} listing={editing === "new" ? undefined : editing} onDone={() => setEditing(null)} />}
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{store.listings.map((l) => <article key={l.id} className="rounded-lg border bg-card p-4">{l.image_path && <MerchantImage path={l.image_path} alt={l.title} className="mb-3 aspect-square w-full rounded-md" />}<p className="text-xs font-semibold text-primary">{kindLabel[l.kind as Kind]}</p><h3 className="mt-1 font-semibold">{l.title}</h3><p className="text-sm text-muted-foreground">{formatPrice(l.price_cents) ?? "Sem preço"}</p><div className="mt-3 flex gap-2"><Button size="sm" variant="outline" onClick={() => setEditing(l)}><Pencil />Editar</Button><Button size="sm" variant="ghost" disabled={remove.isPending} onClick={() => { if (window.confirm(`Excluir “${l.title}”?`)) remove.mutate(l); }}><Trash2 />Excluir</Button></div></article>)}</div>
    {store.listings.length === 0 && !editing && <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">Nenhum anúncio cadastrado ainda.</p>}
  </section>;
}

function ListingForm({ store, userId, listing, onDone }: { store: Store; userId: string; listing: Listing | undefined; onDone: () => void }) {
  const qc = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const save = useMutation({ mutationFn: async (f: FormData) => {
    const title = val(f, "title"); if (!title) throw new Error("Informe o título.");
    const price = parseMerchantPrice(val(f, "price")); const old = parseMerchantPrice(val(f, "old_price"));
    const image = file ? await uploadMerchantImage(file, userId) : removePhoto ? null : listing?.image_path ?? null;
    const row = { kind: val(f, "kind"), title, description: val(f, "description"), price_cents: price, old_price_cents: old, image_path: image };
    const result = listing ? await supabase.from("listings").update(row).eq("id", listing.id) : await supabase.from("listings").insert({ ...row, store_id: store.id });
    if (result.error) { if (file) await removeMerchantImage(image); throw new Error("Não foi possível salvar o anúncio."); }
    if (listing?.image_path && listing.image_path !== image) await removeMerchantImage(listing.image_path);
  }, onSuccess: async () => { await Promise.all([qc.invalidateQueries({ queryKey: ["merchant"] }), qc.invalidateQueries({ queryKey: ["home"] }), qc.invalidateQueries({ queryKey: ["store"] })]); onDone(); } });
  const p = (c: number | null | undefined) => c == null ? "" : (c / 100).toFixed(2).replace(".", ",");
  return <form onSubmit={(e) => { e.preventDefault(); save.mutate(new FormData(e.currentTarget)); }} className="space-y-5 rounded-lg border bg-card p-5"><h3 className="text-xl font-semibold">{listing ? "Editar anúncio" : "Novo anúncio"}</h3>
    <MerchantPhotoField label="Imagem do anúncio" path={removePhoto ? null : listing?.image_path ?? null} file={file} onChange={(f) => { setFile(f); setRemovePhoto(false); }} onRemove={() => { setFile(null); setRemovePhoto(true); }} />
    <div className="grid gap-4 sm:grid-cols-2"><label className={field}>Tipo<select name="kind" defaultValue={listing?.kind ?? "produto"} className="h-9 w-full rounded-md border bg-background px-3"><option value="produto">Produto</option><option value="servico">Serviço</option><option value="promocao">Promoção</option></select></label><label className={field}>Título<Input name="title" required defaultValue={listing?.title} /></label><label className={`${field} sm:col-span-2`}>Descrição<Textarea name="description" defaultValue={listing?.description} /></label><label className={field}>Preço (R$)<Input name="price" inputMode="decimal" defaultValue={p(listing?.price_cents)} /></label><label className={field}>Preço anterior (R$)<Input name="old_price" inputMode="decimal" defaultValue={p(listing?.old_price_cents)} /></label></div>
    {save.error && <p role="alert" className="text-sm text-destructive">{save.error.message}</p>}<div className="flex gap-2"><Button disabled={save.isPending}>{save.isPending ? "Salvando..." : "Salvar anúncio"}</Button><Button type="button" variant="outline" onClick={onDone}>Cancelar</Button></div></form>;
}
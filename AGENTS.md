<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Public mall reads use the read-only `public_store_directory` projection, categories and listings in `src/lib/mall.ts`; full store rows are owner-only. Why: expose commercial contact fields without exposing merchant account identifiers.
- VIP advertisers are `stores.is_vip = true`; the home carousel lists only those. Why: single flag keeps VIP placement easy to manage.
- Listing kinds are `produto`, `servico`, `promocao`. Why: one table covers products, services and promotions.
- Merchant ownership uses a nullable `stores.owner_id`; keep legacy demo stores unowned. Why: existing public listings remain intact while merchant accounts are introduced.
- Store covers and listing images use single Storage paths in the private merchant-images bucket; direct reads are owner-bound, and `public-images.functions.ts` verifies exact public row references using a publishable client before privileged short-lived URL signing. Why: visitors see published images without storage access to unlinked uploads.
- Merchant accounts use Cloud Auth with Google and Lovable sign-in and no profiles table; store ownership is the only merchant record. Why: the user wants only establishment data stored.
- Merchants cannot set `is_vip` or `owner_id` after creation; column grants and RLS enforce this. Why: VIP placement is a paid/admin decision.
- Merchant subscriptions use the connected Stripe account through authenticated server functions, with access synchronized to `merchant_subscriptions`; no webhook is used unless explicitly requested. Why: subscription checks must be server-verified while courtesy access and free customer browsing remain intact.

import Stripe from "stripe";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import {
  hasMerchantAccess,
  MERCHANT_PLAN,
  type MerchantSubscription,
} from "@/lib/subscription";

function stripeClient() {
  const key = process.env["STRIPE_SECRET_KEY"];
  if (!key) throw new Error("Stripe não configurado.");
  return new Stripe(key, { httpClient: Stripe.createFetchHttpClient() });
}

export async function findStripeCustomer(email: string) {
  const customers = await stripeClient().customers.list({ email, limit: 1 });
  return customers.data[0] ?? null;
}

function subscriptionStatus(status: Stripe.Subscription.Status) {
  if (status === "active" || status === "trialing" || status === "past_due") {
    return status;
  }
  if (status === "canceled") return "canceled";
  return "inactive";
}

export async function syncMerchantSubscription(
  userId: string,
  email: string,
): Promise<MerchantSubscription> {
  const { data: existing, error: existingError } = await supabaseAdmin
    .from("merchant_subscriptions")
    .select("status, access_source, current_period_end")
    .eq("user_id", userId)
    .maybeSingle();
  if (existingError) throw new Error("Não foi possível consultar a assinatura.");

  if (existing?.access_source === "cortesia" && existing.status === "active") {
    return {
      subscribed: true,
      status: "active",
      source: "cortesia",
      currentPeriodEnd: null,
      hasStripeCustomer: false,
    };
  }

  const customer = await findStripeCustomer(email);
  const subscriptions = customer
    ? await stripeClient().subscriptions.list({ customer: customer.id, status: "all", limit: 20 })
    : { data: [] };
  const planSubscriptions = subscriptions.data.filter((subscription) =>
    subscription.items.data.some((item) => item.price.id === MERCHANT_PLAN.priceId),
  );
  const subscription =
    planSubscriptions.find((item) => ["active", "trialing"].includes(item.status)) ??
    planSubscriptions[0] ??
    null;
  const currentPeriodEnd = subscription?.items.data[0]?.current_period_end;
  const periodEnd = currentPeriodEnd
    ? new Date(currentPeriodEnd * 1000).toISOString()
    : null;
  const status = subscription ? subscriptionStatus(subscription.status) : "inactive";

  const { error: saveError } = await supabaseAdmin
    .from("merchant_subscriptions")
    .upsert(
      {
        user_id: userId,
        status,
        access_source: "stripe",
        stripe_customer_id: customer?.id ?? null,
        stripe_subscription_id: subscription?.id ?? null,
        current_period_end: periodEnd,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    );
  if (saveError) throw new Error("Não foi possível atualizar a assinatura.");

  return {
    subscribed: hasMerchantAccess({
      status,
      accessSource: "stripe",
      currentPeriodEnd: periodEnd,
    }),
    status,
    source: "stripe",
    currentPeriodEnd: periodEnd,
    hasStripeCustomer: customer !== null,
  };
}

export async function createMerchantCheckoutSession(
  userId: string,
  email: string,
  origin: string,
) {
  const current = await syncMerchantSubscription(userId, email);
  if (current.subscribed) throw new Error("Sua assinatura já está ativa.");

  const customer = await findStripeCustomer(email);
  const customerFields = customer ? { customer: customer.id } : { customer_email: email };
  const session = await stripeClient().checkout.sessions.create({
    ...customerFields,
    line_items: [{ price: MERCHANT_PLAN.priceId, quantity: 1 }],
    mode: "subscription",
    allow_promotion_codes: true,
    success_url: `${origin}/painel?assinatura=confirmada`,
    cancel_url: `${origin}/painel?assinatura=cancelada`,
    metadata: { user_id: userId },
  });
  if (!session.url) throw new Error("Não foi possível abrir o pagamento.");
  return session.url;
}

export async function createMerchantPortalSession(email: string, origin: string) {
  const customer = await findStripeCustomer(email);
  if (!customer) throw new Error("Nenhuma assinatura Stripe foi encontrada.");
  const session = await stripeClient().billingPortal.sessions.create({
    customer: customer.id,
    return_url: `${origin}/painel`,
  });
  return session.url;
}

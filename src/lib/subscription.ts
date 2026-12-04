export const MERCHANT_PLAN = {
  name: "Assinatura Lojista",
  priceId: "price_1UinxQ2eZ5RGKQoz7axC8igl",
  priceCents: 4990,
  interval: "month",
} as const;

export type MerchantSubscription = {
  subscribed: boolean;
  status: string;
  source: "stripe" | "cortesia";
  currentPeriodEnd: string | null;
  hasStripeCustomer: boolean;
};

export type SubscriptionRecord = {
  status: string;
  accessSource: "stripe" | "cortesia";
  currentPeriodEnd: string | null;
};

export function hasMerchantAccess(
  subscription: SubscriptionRecord,
  now = new Date(),
) {
  if (subscription.accessSource === "cortesia") {
    return subscription.status === "active";
  }

  return (
    ["active", "trialing"].includes(subscription.status) &&
    subscription.currentPeriodEnd !== null &&
    new Date(subscription.currentPeriodEnd).getTime() > now.getTime()
  );
}

export function formatSubscriptionDate(value: string | null) {
  if (!value) return null;
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "long" }).format(
    new Date(value),
  );
}

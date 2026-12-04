import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  createMerchantCheckoutSession,
  createMerchantPortalSession,
  syncMerchantSubscription,
} from "@/lib/stripe.server";

export const getMerchantSubscription = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.auth.getUser();
    if (error || !data.user?.email) throw new Error("Não foi possível identificar sua conta.");
    return syncMerchantSubscription(context.userId, data.user.email);
  });

export const createMerchantCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.auth.getUser();
    if (error || !data.user?.email) throw new Error("Não foi possível identificar sua conta.");
    const origin = new URL(getRequest().url).origin;
    const url = await createMerchantCheckoutSession(context.userId, data.user.email, origin);
    return { url };
  });

export const createMerchantPortal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.auth.getUser();
    if (error || !data.user?.email) throw new Error("Não foi possível identificar sua conta.");
    const origin = new URL(getRequest().url).origin;
    const url = await createMerchantPortalSession(data.user.email, origin);
    return { url };
  });

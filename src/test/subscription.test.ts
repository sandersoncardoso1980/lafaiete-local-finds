import { describe, expect, it } from "vitest";
import { hasMerchantAccess, MERCHANT_PLAN } from "@/lib/subscription";

const now = new Date("2026-12-04T12:00:00.000Z");

describe("Assinatura do lojista", () => {
  it("mantém o plano mensal de R$ 49,90", () => {
    expect(MERCHANT_PLAN.priceCents).toBe(4990);
    expect(MERCHANT_PLAN.interval).toBe("month");
  });

  it("mantém a cortesia ativa do Sanderson sem exigir pagamento ou validade", () => {
    expect(
      hasMerchantAccess(
        { status: "active", accessSource: "cortesia", currentPeriodEnd: null },
        now,
      ),
    ).toBe(true);
  });

  it("libera uma assinatura Stripe ativa dentro do período pago", () => {
    expect(
      hasMerchantAccess(
        {
          status: "active",
          accessSource: "stripe",
          currentPeriodEnd: "2027-01-04T12:00:00.000Z",
        },
        now,
      ),
    ).toBe(true);
  });

  it("bloqueia uma assinatura Stripe vencida", () => {
    expect(
      hasMerchantAccess(
        {
          status: "active",
          accessSource: "stripe",
          currentPeriodEnd: "2026-12-03T12:00:00.000Z",
        },
        now,
      ),
    ).toBe(false);
  });

  it("bloqueia pagamentos pendentes ou assinaturas canceladas", () => {
    for (const status of ["inactive", "past_due", "canceled"]) {
      expect(
        hasMerchantAccess(
          {
            status,
            accessSource: "stripe",
            currentPeriodEnd: "2027-01-04T12:00:00.000Z",
          },
          now,
        ),
      ).toBe(false);
    }
  });
});

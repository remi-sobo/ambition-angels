import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { NextRequest } from "next/server";

// save-donation asks Stripe before anything reaches BloomOS or a receipt goes
// out. The amount and the receipt address come from Stripe, never the browser.

vi.mock("server-only", () => ({}));

const sent: { kind: string; fields: Record<string, unknown> }[] = [];
vi.mock("@/lib/site/bloomos", () => ({
  sendToBloomOS: vi.fn(async (kind: string, fields: Record<string, unknown>) => {
    sent.push({ kind, fields });
    return { outcome: "delivered", body: { ok: true } };
  }),
}));

const emails: { to: string; html: string }[] = [];
vi.mock("resend", () => ({
  Resend: class {
    emails = { send: async (m: { to: string; html: string }) => void emails.push(m) };
  },
}));

type PI = { id: string; status: string; amount_received: number; receipt_email: string | null; metadata: Record<string, string>; customer: string | null; created?: number };
type Sub = { id: string; customer: unknown; metadata: Record<string, string>; latest_invoice: unknown; created?: number };
let stripeDown = false;
const outage = () => Object.assign(new Error("connection reset"), { type: "StripeConnectionError" });
const pis = new Map<string, PI>();
const subs = new Map<string, Sub>();
vi.mock("stripe", () => ({
  default: class {
    paymentIntents = {
      retrieve: async (id: string) => {
        if (stripeDown) throw outage();
        const pi = pis.get(id);
        if (!pi) throw Object.assign(new Error("No such payment_intent"), { type: "StripeInvalidRequestError" });
        return pi;
      },
      update: async (id: string, p: { metadata: Record<string, string> }) => {
        const pi = pis.get(id)!;
        pi.metadata = { ...pi.metadata, ...p.metadata };
        return pi;
      },
    };
    subscriptions = {
      retrieve: async (id: string) => {
        if (stripeDown) throw outage();
        const s = subs.get(id);
        if (!s) throw new Error("No such subscription");
        return s;
      },
      update: async (id: string, p: { metadata: Record<string, string> }) => {
        const s = subs.get(id)!;
        s.metadata = { ...s.metadata, ...p.metadata };
        return s;
      },
    };
  },
}));

const post = (body: unknown) =>
  new NextRequest("https://www.ambitionangels.org/api/save-donation", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "x-forwarded-for": `10.1.0.${Math.floor(Math.random() * 250)}` },
  });

beforeEach(() => {
  vi.stubEnv("RESEND_API_KEY", "re_test");
  vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_unit");
  stripeDown = false;
  sent.length = 0;
  emails.length = 0;
  pis.clear();
  subs.clear();
  pis.set("pi_good", {
    id: "pi_good", status: "succeeded", amount_received: 5000,
    receipt_email: "donor@example.com", metadata: { type: "one-time" }, customer: null,
  });
  pis.set("pi_pending", {
    id: "pi_pending", status: "requires_payment_method", amount_received: 0,
    receipt_email: "donor@example.com", metadata: { type: "one-time" }, customer: null,
  });
});
afterEach(() => vi.unstubAllEnvs());

describe("save-donation", () => {
  test("a made-up payment id is refused and nothing reaches BloomOS", async () => {
    const { POST } = await import("@/app/api/save-donation/route");
    const res = await POST(post({ stripePaymentId: "pi_madeup", amount: 1000000, email: "victim@example.com" }));
    expect(res.status).toBe(400);
    expect(sent).toHaveLength(0);
    expect(emails).toHaveLength(0);
  });

  test("a payment that has not succeeded is refused", async () => {
    const { POST } = await import("@/app/api/save-donation/route");
    const res = await POST(post({ stripePaymentId: "pi_pending", amount: 50 }));
    expect(res.status).toBe(400);
    expect(sent).toHaveLength(0);
  });

  test("a real one-time gift records Stripe's amount and emails Stripe's address", async () => {
    const { POST } = await import("@/app/api/save-donation/route");
    const res = await POST(post({
      stripePaymentId: "pi_good", amount: 999999, email: "someone-else@example.com",
      firstName: "<b>Pat</b>", lastName: "Lee",
    }));
    expect(res.status).toBe(200);
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({
      kind: "donation",
      fields: { amount: 50, recurring: false, stripePaymentId: "pi_good", email: "donor@example.com" },
    });
    expect(emails.map((e) => e.to)).toEqual(["donor@example.com"]);
    expect(emails[0].html).toContain("&lt;b&gt;Pat&lt;/b&gt;");
    expect(emails[0].html).not.toContain("<b>Pat</b>");
  });

  test("a monthly gift is checked against its subscription and customer", async () => {
    pis.set("pi_sub", {
      id: "pi_sub", status: "succeeded", amount_received: 2500,
      receipt_email: null, metadata: {}, customer: "cus_1", created: 1_800_000_100,
    });
    subs.set("sub_1", {
      id: "sub_1", customer: { id: "cus_1", email: "monthly@example.com" }, metadata: { type: "recurring" },
      latest_invoice: { status: "open", amount_paid: 0, amount_due: 2500 }, created: 1_800_000_000,
    });
    const { POST } = await import("@/app/api/save-donation/route");
    const res = await POST(post({ stripePaymentId: "pi_sub", subscriptionId: "sub_1", amount: 1 }));
    expect(res.status).toBe(200);
    expect(sent[0].fields).toMatchObject({ amount: 25, recurring: true, subscriptionId: "sub_1", email: "monthly@example.com" });
  });

  test("a real payment paired with someone else's subscription is refused", async () => {
    subs.set("sub_other", {
      id: "sub_other", customer: { id: "cus_other", email: "x@example.com" }, metadata: { type: "recurring" },
      latest_invoice: { status: "paid", amount_paid: 2500, amount_due: 2500 }, created: 1,
    });
    const { POST } = await import("@/app/api/save-donation/route");
    const res = await POST(post({ stripePaymentId: "pi_good", subscriptionId: "sub_other" }));
    expect(res.status).toBe(400);
    expect(sent).toHaveLength(0);
  });

  test("a subscription id alone needs a paid invoice", async () => {
    subs.set("sub_unpaid", {
      id: "sub_unpaid", customer: { id: "cus_2", email: "y@example.com" }, metadata: { type: "recurring" },
      latest_invoice: { status: "open", amount_paid: 0, amount_due: 2500 }, created: 1,
    });
    const { POST } = await import("@/app/api/save-donation/route");
    const res = await POST(post({ stripePaymentId: "sub_unpaid", subscriptionId: "sub_unpaid" }));
    expect(res.status).toBe(400);
    expect(sent).toHaveLength(0);
  });
});

describe("save-donation guards", () => {
  test("a succeeded payment that did not come from the donate form is refused", async () => {
    pis.set("pi_other_product", {
      id: "pi_other_product", status: "succeeded", amount_received: 9900,
      receipt_email: "buyer@example.com", metadata: {}, customer: null,
    });
    const { POST } = await import("@/app/api/save-donation/route");
    const res = await POST(post({ stripePaymentId: "pi_other_product" }));
    expect(res.status).toBe(400);
    expect(sent).toHaveLength(0);
    expect(emails).toHaveLength(0);
  });

  test("an older payment from the same customer can't stand in for the subscription's", async () => {
    pis.set("pi_old", {
      id: "pi_old", status: "succeeded", amount_received: 10000,
      receipt_email: null, metadata: {}, customer: "cus_1", created: 1_700_000_000,
    });
    subs.set("sub_1", {
      id: "sub_1", customer: { id: "cus_1", email: "monthly@example.com" }, metadata: { type: "recurring" },
      latest_invoice: { status: "open", amount_paid: 0, amount_due: 2500 }, created: 1_800_000_000,
    });
    const { POST } = await import("@/app/api/save-donation/route");
    const res = await POST(post({ stripePaymentId: "pi_old", subscriptionId: "sub_1" }));
    expect(res.status).toBe(400);
    expect(sent).toHaveLength(0);
  });

  test("posting the same payment twice sends one receipt", async () => {
    const { POST } = await import("@/app/api/save-donation/route");
    const first = await POST(post({ stripePaymentId: "pi_good", firstName: "Pat" }));
    const second = await POST(post({ stripePaymentId: "pi_good", firstName: "Pat" }));
    expect(await first.json()).toMatchObject({ ok: true, receipt: "sent" });
    expect(await second.json()).toMatchObject({ ok: true, receipt: "already_sent" });
    expect(emails).toHaveLength(1);
  });

  test("a Stripe outage answers 503 so the gift isn't treated as fake", async () => {
    stripeDown = true;
    const { POST } = await import("@/app/api/save-donation/route");
    const res = await POST(post({ stripePaymentId: "pi_good" }));
    expect(res.status).toBe(503);
    expect(sent).toHaveLength(0);
  });

  test("a missing Stripe key answers 503, not a crash", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "");
    const { POST } = await import("@/app/api/save-donation/route");
    const res = await POST(post({ stripePaymentId: "pi_good" }));
    expect(res.status).toBe(503);
  });

  test("a failed receipt is reported back to the page", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    const { POST } = await import("@/app/api/save-donation/route");
    const res = await POST(post({ stripePaymentId: "pi_good" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, receipt: "failed" });
    expect(pis.get("pi_good")!.metadata.receipt_sent_at).toBeUndefined();
  });
});

describe("send-receipt", () => {
  test("is retired and answers 404", async () => {
    const { POST } = await import("@/app/api/send-receipt/route");
    const res = await POST();
    expect(res.status).toBe(404);
    expect(emails).toHaveLength(0);
  });
});

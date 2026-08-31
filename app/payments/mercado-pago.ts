import { env } from "cloudflare:workers";
import { deactivateSubscriber, saveSubscriber } from "../membership";

const MERCADO_PAGO_API = "https://api.mercadopago.com";
const MONTHLY_AMOUNT = 400;
const CURRENCY = "UYU";
const ACCESS_GRACE_MS = 3 * 24 * 60 * 60 * 1000;

type MercadoPagoPreapproval = {
  id: string;
  status: "pending" | "authorized" | "paused" | "cancelled";
  external_reference?: string;
  next_payment_date?: string;
  date_created?: string;
  auto_recurring?: {
    frequency?: number;
    frequency_type?: string;
    transaction_amount?: number;
    currency_id?: string;
  };
};

type MercadoPagoPayment = {
  id: number | string;
  status?: string;
  external_reference?: string;
  transaction_amount?: number;
  currency_id?: string;
};

function optionalRuntimeValue(name: string): string | null {
  return (env as unknown as Record<string, string | undefined>)[name] || null;
}

function runtimeValue(name: string): string {
  const value = optionalRuntimeValue(name);
  if (value) return value;
  throw new Error(`Falta la configuración segura ${name}.`);
}

export function mercadoPagoAutomationReady(): boolean {
  return Boolean(optionalRuntimeValue("MERCADOPAGO_ACCESS_TOKEN") && optionalRuntimeValue("MERCADOPAGO_WEBHOOK_SECRET"));
}

async function mercadoPagoGet<T>(path: string): Promise<T> {
  const response = await fetch(`${MERCADO_PAGO_API}${path}`, {
    headers: { Authorization: `Bearer ${runtimeValue("MERCADOPAGO_ACCESS_TOKEN")}` },
  });
  if (!response.ok) throw new Error("Mercado Pago no pudo confirmar la suscripción.");
  return (await response.json()) as T;
}

function normalizedEmail(value?: string): string | null {
  const email = (value ?? "").trim().toLocaleLowerCase("en");
  return email.includes("@") ? email : null;
}

function monthlyExpiry(nextPaymentDate?: string): string {
  const base = nextPaymentDate
    ? new Date(nextPaymentDate).getTime()
    : Date.now() + 31 * 24 * 60 * 60 * 1000;
  return new Date(base + ACCESS_GRACE_MS).toISOString();
}

export async function createMercadoPagoSubscription(email: string) {
  const response = await fetch(`${MERCADO_PAGO_API}/preapproval`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${runtimeValue("MERCADOPAGO_ACCESS_TOKEN")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      reason: "Ifá para la vida — Suscripción Premium",
      external_reference: email.trim().toLocaleLowerCase("en"),
      payer_email: email.trim().toLocaleLowerCase("en"),
      auto_recurring: {
        frequency: 1,
        frequency_type: "months",
        transaction_amount: MONTHLY_AMOUNT,
        currency_id: CURRENCY,
      },
      back_url: "https://ifaparalavida.com/?suscripcion=confirmando#suscripcion",
      status: "pending",
    }),
  });
  const data = (await response.json()) as { id?: string; init_point?: string; message?: string };
  if (!response.ok || !data.init_point) throw new Error(data.message || "Mercado Pago no pudo iniciar la suscripción.");
  return { id: data.id ?? null, initPoint: data.init_point };
}

export async function getMercadoPagoPreapproval(id: string): Promise<MercadoPagoPreapproval> {
  return mercadoPagoGet<MercadoPagoPreapproval>(`/preapproval/${encodeURIComponent(id)}`);
}

export async function syncMercadoPagoPreapproval(preapproval: MercadoPagoPreapproval) {
  const recurring = preapproval.auto_recurring;
  if (
    recurring?.transaction_amount !== MONTHLY_AMOUNT ||
    recurring.currency_id !== CURRENCY ||
    recurring.frequency !== 1 ||
    recurring.frequency_type !== "months"
  ) {
    throw new Error("La suscripción de Mercado Pago no coincide con el plan Premium.");
  }
  const email = normalizedEmail(preapproval.external_reference);
  if (!email) throw new Error("Mercado Pago no proporcionó el correo de acceso.");

  if (preapproval.status === "authorized") {
    const expiresAt = monthlyExpiry(preapproval.next_payment_date);
    await saveSubscriber(email, expiresAt);
    return { active: true, email, expiresAt };
  }
  if (["paused", "cancelled"].includes(preapproval.status)) {
    await deactivateSubscriber(email);
  }
  return { active: false, email, expiresAt: null };
}

export async function syncMercadoPagoPayment(id: string) {
  const payment = await mercadoPagoGet<MercadoPagoPayment>(`/v1/payments/${encodeURIComponent(id)}`);
  if (payment.transaction_amount !== MONTHLY_AMOUNT || payment.currency_id !== CURRENCY) return null;
  const email = normalizedEmail(payment.external_reference);
  if (!email) return null;
  if (payment.status === "approved") {
    const expiresAt = monthlyExpiry();
    await saveSubscriber(email, expiresAt);
    return { active: true, email, expiresAt };
  }
  if (["refunded", "charged_back", "cancelled"].includes(payment.status ?? "")) {
    await deactivateSubscriber(email);
  }
  return { active: false, email, expiresAt: null };
}

export async function preapprovalIdFromAuthorizedPayment(id: string): Promise<string | null> {
  const payment = await mercadoPagoGet<{ preapproval_id?: string }>(`/authorized_payments/${encodeURIComponent(id)}`);
  return payment.preapproval_id ?? null;
}

function hex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let index = 0; index < a.length; index += 1) result |= a.charCodeAt(index) ^ b.charCodeAt(index);
  return result === 0;
}

export async function verifyMercadoPagoWebhook(request: Request, dataId: string): Promise<boolean> {
  const signature = request.headers.get("x-signature") ?? "";
  const requestId = request.headers.get("x-request-id") ?? "";
  const parts = Object.fromEntries(signature.split(",").map((part) => part.trim().split("=", 2)));
  const ts = parts.ts;
  const received = parts.v1;
  if (!ts || !received || !requestId || !dataId) return false;
  const manifest = `id:${dataId};request-id:${requestId};ts:${ts};`;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(runtimeValue("MERCADOPAGO_WEBHOOK_SECRET")),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const expected = hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(manifest)));
  return constantTimeEqual(expected, received);
}

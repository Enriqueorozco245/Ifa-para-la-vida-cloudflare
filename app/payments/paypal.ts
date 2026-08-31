import { env } from "cloudflare:workers";
import { deactivateSubscriber, saveSubscriber } from "../membership";

export const PAYPAL_CLIENT_ID = "BAAFU_FAX8PrC1ifm6EWoCjauAOei_ALqBxtAW9KgYi7uI6IKRisL2g1Be6zBwelNnjnNi0-_VGCb_j4NY";
export const PAYPAL_PLAN_ID = "P-9EC11337U3469282YNKJZSNA";

const PAYPAL_API = "https://api-m.paypal.com";
const ACCESS_GRACE_MS = 3 * 24 * 60 * 60 * 1000;

export type PayPalSubscription = {
  id: string;
  plan_id: string;
  status: "APPROVAL_PENDING" | "APPROVED" | "ACTIVE" | "SUSPENDED" | "CANCELLED" | "EXPIRED";
  custom_id?: string;
  create_time?: string;
  status_update_time?: string;
  subscriber?: { email_address?: string };
  billing_info?: {
    next_billing_time?: string;
    last_payment?: { time?: string };
  };
};

type PayPalWebhookEvent = {
  event_type?: string;
  resource?: Record<string, unknown>;
};

function optionalRuntimeValue(name: string): string | null {
  return (env as unknown as Record<string, string | undefined>)[name] || null;
}

function runtimeValue(name: string): string {
  const value = optionalRuntimeValue(name);
  if (value) return value;
  throw new Error(`Falta la configuración segura ${name}.`);
}

export function paypalAutomationReady(): boolean {
  return Boolean(optionalRuntimeValue("PAYPAL_CLIENT_SECRET") && optionalRuntimeValue("PAYPAL_WEBHOOK_ID"));
}

async function paypalAccessToken(): Promise<string> {
  const secret = runtimeValue("PAYPAL_CLIENT_SECRET");
  const authorization = btoa(`${PAYPAL_CLIENT_ID}:${secret}`);
  const response = await fetch(`${PAYPAL_API}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${authorization}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  const data = (await response.json()) as { access_token?: string };
  if (!response.ok || !data.access_token) throw new Error("PayPal no pudo validar la cuenta comercial.");
  return data.access_token;
}

export async function getPayPalSubscription(subscriptionId: string): Promise<PayPalSubscription> {
  if (!/^I-[A-Z0-9]+$/i.test(subscriptionId)) throw new Error("Identificador de suscripción inválido.");
  const token = await paypalAccessToken();
  const response = await fetch(`${PAYPAL_API}/v1/billing/subscriptions/${encodeURIComponent(subscriptionId)}`, {
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });
  if (!response.ok) throw new Error("PayPal no confirmó la suscripción.");
  return (await response.json()) as PayPalSubscription;
}

function subscriberEmail(subscription: PayPalSubscription, fallback?: string): string | null {
  const candidate = subscription.custom_id || fallback || subscription.subscriber?.email_address || "";
  const email = candidate.trim().toLocaleLowerCase("en");
  return email.includes("@") ? email : null;
}

function expiryFor(subscription: PayPalSubscription): string {
  const nextBilling = subscription.billing_info?.next_billing_time;
  const base = nextBilling ? new Date(nextBilling).getTime() : Date.now() + 31 * 24 * 60 * 60 * 1000;
  return new Date(base + ACCESS_GRACE_MS).toISOString();
}

export async function syncPayPalSubscription(subscription: PayPalSubscription, fallbackEmail?: string) {
  if (subscription.plan_id !== PAYPAL_PLAN_ID) throw new Error("La suscripción no pertenece al plan Premium autorizado.");
  const email = subscriberEmail(subscription, fallbackEmail);
  if (!email) throw new Error("PayPal no proporcionó un correo válido para el acceso.");

  if (subscription.status === "ACTIVE") {
    const expiresAt = expiryFor(subscription);
    await saveSubscriber(email, expiresAt);
    return { active: true, email, expiresAt };
  }

  if (["SUSPENDED", "CANCELLED", "EXPIRED"].includes(subscription.status)) {
    await deactivateSubscriber(email);
    return { active: false, email, expiresAt: null };
  }

  return { active: false, email, expiresAt: null };
}

export async function verifyPayPalWebhook(request: Request, event: PayPalWebhookEvent): Promise<boolean> {
  const webhookId = runtimeValue("PAYPAL_WEBHOOK_ID");
  const token = await paypalAccessToken();
  const response = await fetch(`${PAYPAL_API}/v1/notifications/verify-webhook-signature`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      auth_algo: request.headers.get("paypal-auth-algo"),
      cert_url: request.headers.get("paypal-cert-url"),
      transmission_id: request.headers.get("paypal-transmission-id"),
      transmission_sig: request.headers.get("paypal-transmission-sig"),
      transmission_time: request.headers.get("paypal-transmission-time"),
      webhook_id: webhookId,
      webhook_event: event,
    }),
  });
  if (!response.ok) return false;
  const result = (await response.json()) as { verification_status?: string };
  return result.verification_status === "SUCCESS";
}

export function subscriptionIdFromPayPalEvent(event: PayPalWebhookEvent): string | null {
  const resource = event.resource ?? {};
  const id = typeof resource.id === "string" ? resource.id : null;
  const billingAgreementId = typeof resource.billing_agreement_id === "string" ? resource.billing_agreement_id : null;
  if (event.event_type?.startsWith("BILLING.SUBSCRIPTION.")) return id;
  if (event.event_type?.startsWith("PAYMENT.SALE.")) return billingAgreementId;
  return null;
}

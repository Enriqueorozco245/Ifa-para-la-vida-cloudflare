import { NextResponse } from "next/server";
import {
  getPayPalSubscription,
  subscriptionIdFromPayPalEvent,
  syncPayPalSubscription,
  verifyPayPalWebhook,
} from "../../../payments/paypal";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const event = (await request.json()) as { event_type?: string; resource?: Record<string, unknown> };
    if (!(await verifyPayPalWebhook(request, event))) {
      return NextResponse.json({ error: "Firma inválida." }, { status: 401 });
    }
    const subscriptionId = subscriptionIdFromPayPalEvent(event);
    if (!subscriptionId) return NextResponse.json({ received: true });
    await syncPayPalSubscription(await getPayPalSubscription(subscriptionId));
    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "No fue posible procesar la notificación." }, { status: 503 });
  }
}


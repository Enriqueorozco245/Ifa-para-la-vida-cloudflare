import { NextResponse } from "next/server";
import {
  getMercadoPagoPreapproval,
  preapprovalIdFromAuthorizedPayment,
  syncMercadoPagoPayment,
  syncMercadoPagoPreapproval,
  verifyMercadoPagoWebhook,
} from "../../../payments/mercado-pago";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const url = new URL(request.url);
    const body = (await request.json()) as { type?: string; data?: { id?: string | number } };
    const dataId = String(url.searchParams.get("data.id") || body.data?.id || "");
    if (!(await verifyMercadoPagoWebhook(request, dataId))) {
      return NextResponse.json({ error: "Firma inválida." }, { status: 401 });
    }

    if (body.type === "payment") {
      await syncMercadoPagoPayment(dataId);
    } else if (body.type === "subscription_authorized_payment") {
      const preapprovalId = await preapprovalIdFromAuthorizedPayment(dataId);
      if (preapprovalId) await syncMercadoPagoPreapproval(await getMercadoPagoPreapproval(preapprovalId));
    } else if (body.type === "subscription_preapproval") {
      await syncMercadoPagoPreapproval(await getMercadoPagoPreapproval(dataId));
    }
    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "No fue posible procesar la notificación." }, { status: 503 });
  }
}


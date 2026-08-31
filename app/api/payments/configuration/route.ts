import { NextResponse } from "next/server";
import { mercadoPagoAutomationReady } from "../../../payments/mercado-pago";
import { paypalAutomationReady } from "../../../payments/paypal";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    paypal: paypalAutomationReady(),
    mercadoPago: mercadoPagoAutomationReady(),
  });
}


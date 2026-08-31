import { NextResponse } from "next/server";
import { getChatGPTUser } from "../../../../chatgpt-auth";
import { createMercadoPagoSubscription } from "../../../../payments/mercado-pago";

export const dynamic = "force-dynamic";

export async function POST() {
  const user = await getChatGPTUser();
  if (!user) return NextResponse.json({ error: "Debe ingresar con ChatGPT antes de suscribirse." }, { status: 401 });
  try {
    return NextResponse.json(await createMercadoPagoSubscription(user.email));
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "No fue posible iniciar Mercado Pago." },
      { status: 503 },
    );
  }
}


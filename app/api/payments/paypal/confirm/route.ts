import { NextResponse } from "next/server";
import { getChatGPTUser } from "../../../../chatgpt-auth";
import { getPayPalSubscription, syncPayPalSubscription } from "../../../../payments/paypal";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return NextResponse.json({ error: "Debe ingresar con ChatGPT antes de suscribirse." }, { status: 401 });

  try {
    const body = (await request.json()) as { subscriptionId?: string };
    const subscription = await getPayPalSubscription(body.subscriptionId ?? "");
    if (subscription.custom_id && subscription.custom_id.toLocaleLowerCase("en") !== user.email.toLocaleLowerCase("en")) {
      return NextResponse.json({ error: "El correo de la suscripción no coincide con la sesión actual." }, { status: 409 });
    }
    const result = await syncPayPalSubscription(subscription, user.email);
    if (!result.active) return NextResponse.json({ error: "PayPal todavía no informa la suscripción como activa." }, { status: 409 });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "No fue posible confirmar la suscripción." },
      { status: 503 },
    );
  }
}


"use client";

import { useState } from "react";

export default function MercadoPagoSubscribeButton() {
  const [state, setState] = useState<"ready" | "loading" | "error">("ready");
  const [message, setMessage] = useState("");

  async function subscribe() {
    setState("loading");
    setMessage("");
    try {
      const response = await fetch("/api/payments/mercadopago/create", { method: "POST" });
      const data = (await response.json()) as { initPoint?: string; error?: string };
      if (!response.ok || !data.initPoint) throw new Error(data.error || "No fue posible iniciar Mercado Pago.");
      window.location.assign(data.initPoint);
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "No fue posible iniciar Mercado Pago.");
    }
  }

  return (
    <div>
      <button className="membership-action mercado-pago-action" type="button" onClick={subscribe} disabled={state === "loading"}>
        {state === "loading" ? "Abriendo Mercado Pago…" : "Pagar con Mercado Pago"}
      </button>
      {state === "error" && <p className="payment-error">{message}</p>}
    </div>
  );
}


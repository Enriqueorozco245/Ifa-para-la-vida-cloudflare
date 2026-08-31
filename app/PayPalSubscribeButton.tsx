"use client";

import { useEffect, useRef, useState } from "react";

const PAYPAL_CLIENT_ID = "BAAFU_FAX8PrC1ifm6EWoCjauAOei_ALqBxtAW9KgYi7uI6IKRisL2g1Be6zBwelNnjnNi0-_VGCb_j4NY";
const PAYPAL_PLAN_ID = "P-9EC11337U3469282YNKJZSNA";
const PAYPAL_CONTAINER_ID = "paypal-button-container-P-9EC11337U3469282YNKJZSNA";
const PAYPAL_SCRIPT_ID = "paypal-subscriptions-sdk-P-9EC11337U3469282YNKJZSNA";

type PayPalActions = {
  subscription: {
    create: (options: { plan_id: string; custom_id?: string }) => Promise<string>;
  };
};

type PayPalButtonInstance = {
  render: (container: HTMLElement | string) => Promise<void>;
  close?: () => Promise<void>;
};

type PayPalNamespace = {
  Buttons: (options: {
    style: { shape: string; color: string; layout: string; label: string };
    createSubscription: (data: unknown, actions: PayPalActions) => Promise<string>;
    onApprove: (data: { subscriptionID: string }) => void | Promise<void>;
    onError: () => void;
  }) => PayPalButtonInstance;
};

declare global {
  interface Window {
    paypal?: PayPalNamespace;
  }
}

function loadPayPal() {
  if (window.paypal) return Promise.resolve();

  const existing = document.getElementById(PAYPAL_SCRIPT_ID) as HTMLScriptElement | null;
  if (existing) {
    return new Promise<void>((resolve, reject) => {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("PayPal no pudo cargarse.")), { once: true });
    });
  }

  return new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.id = PAYPAL_SCRIPT_ID;
    script.src = `https://www.paypal.com/sdk/js?client-id=${PAYPAL_CLIENT_ID}&vault=true&intent=subscription`;
    script.dataset.sdkIntegrationSource = "button-factory";
    script.async = true;
    script.addEventListener("load", () => resolve(), { once: true });
    script.addEventListener("error", () => reject(new Error("PayPal no pudo cargarse.")), { once: true });
    document.head.appendChild(script);
  });
}

export default function PayPalSubscribeButton({
  subscriberEmail,
  automatic,
  onActivated,
  onPending,
}: {
  subscriberEmail: string;
  automatic: boolean;
  onActivated: (membership: { active: boolean; email: string; expiresAt: string | null }) => void;
  onPending: (subscriptionId: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "verifying" | "approved" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    let buttons: PayPalButtonInstance | null = null;

    void loadPayPal()
      .then(async () => {
        if (!active || !containerRef.current || !window.paypal) return;
        containerRef.current.replaceChildren();
        buttons = window.paypal.Buttons({
          style: { shape: "rect", color: "gold", layout: "vertical", label: "subscribe" },
          createSubscription: (_data, actions) => actions.subscription.create({
            plan_id: PAYPAL_PLAN_ID,
            ...(subscriberEmail ? { custom_id: subscriberEmail } : {}),
          }),
          onApprove: async (data) => {
            if (!active) return;
            if (!automatic) {
              setState("approved");
              onPending(data.subscriptionID);
              return;
            }
            setState("verifying");
            try {
              const response = await fetch("/api/payments/paypal/confirm", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ subscriptionId: data.subscriptionID }),
              });
              const result = (await response.json()) as { active?: boolean; email?: string; expiresAt?: string | null; error?: string };
              if (!response.ok || !result.active || !result.email) {
                setMessage(result.error || "PayPal todavía no pudo confirmar la suscripción.");
                setState("error");
                onPending(data.subscriptionID);
                return;
              }
              setState("approved");
              onActivated({ active: true, email: result.email, expiresAt: result.expiresAt ?? null });
            } catch {
              setMessage("El pago fue aprobado, pero la activación automática continúa en proceso.");
              setState("error");
              onPending(data.subscriptionID);
            }
          },
          onError: () => {
            if (active) setState("error");
          },
        });
        await buttons.render(`#${PAYPAL_CONTAINER_ID}`);
        if (active) setState("ready");
      })
      .catch(() => {
        if (active) setState("error");
      });

    return () => {
      active = false;
      void buttons?.close?.();
    };
  }, [automatic, onActivated, onPending, subscriberEmail]);

  return (
    <div className="paypal-subscription">
      {state === "loading" && <span className="payment-loading">Cargando PayPal…</span>}
      <div
        id={PAYPAL_CONTAINER_ID}
        ref={containerRef}
        aria-label="Suscripción internacional de 10 USD mensuales mediante PayPal"
      />
      {state === "approved" && (
        <p className="payment-success">
          {automatic
            ? "Suscripción confirmada. Su acceso Premium ya está activo."
            : subscriberEmail
              ? "Suscripción creada. Use el enlace de ayuda para solicitar la activación durante esta transición."
              : "Suscripción creada. Para entrar al contenido Premium, use el mismo correo de su cuenta de PayPal."}
        </p>
      )}
      {state === "verifying" && <span className="payment-loading">Confirmando y activando su acceso…</span>}
      {state === "error" && (
        <p className="payment-error">{message || "No fue posible cargar PayPal. Actualice la página e inténtelo nuevamente."}</p>
      )}
    </div>
  );
}

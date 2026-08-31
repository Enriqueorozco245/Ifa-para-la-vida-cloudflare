"use client";

import { useEffect, useState } from "react";
import MercadoPagoSubscribeButton from "./MercadoPagoSubscribeButton";
import PayPalSubscribeButton from "./PayPalSubscribeButton";

type Status = {
  authenticated: boolean;
  active: boolean;
  owner: boolean;
  email: string | null;
  displayName: string | null;
  expiresAt: string | null;
};

type PaymentConfiguration = {
  paypal: boolean;
  mercadoPago: boolean;
};

export default function MembershipPanel() {
  const [status, setStatus] = useState<Status | null>(null);
  const [paymentConfiguration, setPaymentConfiguration] = useState<PaymentConfiguration | null>(null);
  const [pendingReference, setPendingReference] = useState<string | null>(null);
  const [confirmationMessage, setConfirmationMessage] = useState(() =>
    typeof window !== "undefined" && new URLSearchParams(window.location.search).get("suscripcion") === "confirmando"
      ? "Estamos confirmando su pago y activando el acceso…"
      : "",
  );

  useEffect(() => {
    let attempts = 0;
    let timer: number | null = null;
    const returningFromPayment = new URLSearchParams(window.location.search).get("suscripcion") === "confirmando";

    const refresh = async () => {
      try {
        const response = await fetch("/api/membership", { cache: "no-store" });
        const nextStatus = (await response.json()) as Status;
        setStatus(nextStatus);
        if (nextStatus.active) {
          setConfirmationMessage("Pago confirmado. Su acceso Premium ya está activo.");
          if (timer) window.clearInterval(timer);
        }
      } catch {
        setStatus(null);
      }
    };

    void refresh();
    fetch("/api/payments/configuration", { cache: "no-store" })
      .then((response) => response.json())
      .then((configuration: PaymentConfiguration) => setPaymentConfiguration(configuration))
      .catch(() => setPaymentConfiguration({ paypal: false, mercadoPago: false }));
    if (returningFromPayment) {
      timer = window.setInterval(() => {
        attempts += 1;
        void refresh();
        if (attempts >= 24 && timer) {
          window.clearInterval(timer);
          setConfirmationMessage("La confirmación continúa en proceso. Puede actualizar esta página en unos minutos.");
        }
      }, 2500);
    }
    return () => {
      if (timer) window.clearInterval(timer);
    };
  }, []);

  const helpBody = status?.email
    ? `Necesito ayuda con mi suscripción de Ifá para la vida. Mi correo de acceso es: ${status.email}${pendingReference ? `. Identificador de suscripción: ${pendingReference}` : ""}`
    : "Necesito ayuda con mi suscripción de Ifá para la vida.";
  const helpHref = `mailto:enriqueorozcorubio245@gmail.com?subject=${encodeURIComponent("Ayuda con suscripción a Ifá para la vida")}&body=${encodeURIComponent(helpBody)}`;

  function activate(next: { active: boolean; email: string; expiresAt: string | null }) {
    setStatus((current) => current ? { ...current, ...next } : current);
    setConfirmationMessage("Pago confirmado. Su acceso Premium ya está activo.");
  }

  const automaticPayPalConfirmation = Boolean(status?.authenticated && paymentConfiguration?.paypal);

  return (
    <div className="membership-card">
      <span className="membership-badge">
        {status?.active ? "Membresía activa" : "Acceso por suscripción"}
      </span>
      <h3>IFÁ PARA LA VIDA</h3>
      <ul>
        <li>Todos los refranes asociados a los 256 Odù</li>
        <li>Primeras 12 páginas de cada libro disponible</li>
        <li>Biblioteca gratuita de hasta 100 libros seleccionados</li>
        <li>Interpretaciones extensas y nuevas publicaciones</li>
        <li>Contenidos culturales y colecciones privadas</li>
        <li>Acceso personal identificado por correo electrónico</li>
      </ul>

      {!status?.active && (
        <div className="membership-plan-summary" aria-label="Planes de suscripción">
          <div><span>Uruguay</span><strong>$400 UYU</strong><small>por mes</small></div>
          <div><span>Internacional</span><strong>$10 USD</strong><small>por mes</small></div>
        </div>
      )}

      {!status && <div className="membership-loading">Comprobando acceso…</div>}

      {status && !status.active && (
        <>
          {status.authenticated ? (
            <div className="membership-account">
              <span>Correo de acceso</span>
              <strong>{status.email}</strong>
            </div>
          ) : (
            <p className="membership-access-note">
              Elija su medio de pago. La suscripción se abrirá directamente, sin enviarlo primero a ChatGPT.
            </p>
          )}
          <div className="payment-options">
            <section className="payment-option">
              <div className="payment-option-heading">
                <span>Uruguay</span>
                <strong>$400 UYU mensuales</strong>
              </div>
              {status.authenticated && paymentConfiguration?.mercadoPago ? (
                <MercadoPagoSubscribeButton />
              ) : (
                <a
                  className="membership-action mercado-pago-action"
                  href="https://mpago.la/32rk275"
                  target="_blank"
                  rel="noreferrer"
                >
                  Pagar con Mercado Pago
                </a>
              )}
            </section>

            <div className="payment-divider"><span>o</span></div>

            <section className="payment-option">
              <div className="payment-option-heading">
                <span>Plan internacional</span>
                <strong>10 USD mensuales</strong>
              </div>
              <PayPalSubscribeButton
                subscriberEmail={status.email ?? ""}
                automatic={automaticPayPalConfirmation}
                onActivated={activate}
                onPending={setPendingReference}
              />
            </section>
          </div>
          {confirmationMessage && <p className="payment-success">{confirmationMessage}</p>}
          <a className="membership-confirm" href={helpHref}>Necesito ayuda con mi pago</a>
          {!status.authenticated && (
            <a className="membership-confirm" href="/signin-with-chatgpt?return_to=%2F%23suscripcion">
              Ya pagué: entrar al contenido Premium
            </a>
          )}
          <small>
            {status.authenticated
              ? "Utilice solo uno de los dos métodos. Cuando la verificación automática esté disponible, el sistema activará este mismo correo y actualizará el vencimiento con cada renovación."
              : "Utilice solo uno de los dos métodos. Después del pago, ingrese al contenido Premium con el mismo correo que utilizó para pagar."}
          </small>
        </>
      )}

      {status?.active && (
        <>
          <div className="active-membership-actions">
            <a className="membership-action" href="#refranes">Leer todos los refranes</a>
            <a className="membership-action membership-secondary-action" href="/biblioteca-premium">Entrar a la biblioteca premium</a>
            <a className="membership-action membership-secondary-action" href="#libros">Consultar 12 páginas de los libros</a>
          </div>
          <small>Sesión activa como {status.email}</small>
          {status.owner && <a className="membership-admin" href="/admin/suscriptores">Administrar suscriptores</a>}
        </>
      )}
    </div>
  );
}

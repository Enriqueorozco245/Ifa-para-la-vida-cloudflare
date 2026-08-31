"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

type Subscriber = {
  email: string;
  status: string;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
};

export default function AdminSubscribers() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [email, setEmail] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [message, setMessage] = useState("Cargando suscriptores…");

  const load = useCallback(async () => {
    const response = await fetch("/api/admin/subscribers", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error ?? "No fue posible cargar la lista.");
    setSubscribers(data.subscribers);
    setMessage(data.subscribers.length ? "" : "Todavía no hay suscriptores registrados.");
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/subscribers", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "No fue posible cargar la lista.");
        return data.subscribers as Subscriber[];
      })
      .then((records) => {
        if (cancelled) return;
        setSubscribers(records);
        setMessage(records.length ? "" : "Todavía no hay suscriptores registrados.");
      })
      .catch((error) => {
        if (!cancelled) setMessage(error.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function activate(event: FormEvent) {
    event.preventDefault();
    setMessage("Guardando…");
    const response = await fetch("/api/admin/subscribers", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, expiresAt: expiresAt ? new Date(`${expiresAt}T23:59:59Z`).toISOString() : null }),
    });
    const data = await response.json();
    if (!response.ok) return setMessage(data.error ?? "No fue posible activar el acceso.");
    setEmail("");
    setExpiresAt("");
    setMessage("Suscriptor activado correctamente.");
    await load();
  }

  async function deactivate(targetEmail: string) {
    setMessage("Actualizando…");
    const response = await fetch("/api/admin/subscribers", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: targetEmail }),
    });
    const data = await response.json();
    if (!response.ok) return setMessage(data.error ?? "No fue posible desactivar el acceso.");
    setMessage("Acceso desactivado.");
    await load();
  }

  return (
    <div className="admin-panel">
      <form onSubmit={activate}>
        <label>Correo del suscriptor<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label>Vencimiento opcional<input type="date" value={expiresAt} onChange={(event) => setExpiresAt(event.target.value)} /></label>
        <button type="submit">Activar acceso</button>
      </form>
      {message && <p className="admin-message">{message}</p>}
      <div className="subscriber-list">
        {subscribers.map((subscriber) => (
          <article key={subscriber.email}>
            <div>
              <strong>{subscriber.email}</strong>
              <span>
                {subscriber.status === "active" ? "Activo" : "Inactivo"}
                {` · activado ${new Date(subscriber.created_at).toLocaleString("es-UY")}`}
                {subscriber.expires_at ? ` · vigente hasta ${new Date(subscriber.expires_at).toLocaleString("es-UY")}` : " · sin vencimiento"}
              </span>
            </div>
            {subscriber.status === "active" && <button type="button" onClick={() => deactivate(subscriber.email)}>Desactivar</button>}
          </article>
        ))}
      </div>
    </div>
  );
}

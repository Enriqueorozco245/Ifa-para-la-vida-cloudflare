"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function AdminSubscriberCounter() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/admin/subscribers/count", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) return null;
        return response.json() as Promise<{ activeSubscribers?: number }>;
      })
      .then((data) => {
        if (typeof data?.activeSubscribers === "number") {
          setCount(data.activeSubscribers);
        }
      })
      .catch(() => undefined);

    return () => controller.abort();
  }, []);

  if (count === null) return null;

  return (
    <Link
      className="admin-subscriber-counter"
      href="/admin/suscriptores"
      aria-label={`${count} suscriptores activos. Abrir administración de suscriptores.`}
      title="Visible solo para el administrador"
    >
      <span>Suscriptores</span>
      <strong>{count}</strong>
    </Link>
  );
}

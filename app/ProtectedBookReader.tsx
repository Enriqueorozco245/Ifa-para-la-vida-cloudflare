"use client";

import { useEffect, useState } from "react";

type Props = {
  slug: string;
  title: string;
  edition: "introduccion" | "premium";
  pageCount: number;
};

export default function ProtectedBookReader({ slug, title, edition, pageCount }: Props) {
  const [page, setPage] = useState(1);

  useEffect(() => {
    const preventProtectedActions = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && ["p", "s"].includes(event.key.toLowerCase())) {
        event.preventDefault();
      }
    };

    document.addEventListener("keydown", preventProtectedActions);
    return () => document.removeEventListener("keydown", preventProtectedActions);
  }, []);

  const imageUrl = `/api/books/${slug}/page/${page}?edicion=${edition}`;

  return (
    <section
      className="protected-reader"
      aria-label={`Lector protegido de ${title}`}
      onContextMenu={(event) => event.preventDefault()}
    >
      <div className="protected-reader-notice" role="note">
        <span aria-hidden="true">◇</span>
        <div>
          <strong>Lectura protegida dentro de Ifá para la vida</strong>
          <p>La descarga, la impresión y el enlace directo al archivo están desactivados.</p>
        </div>
      </div>

      <div className="protected-reader-toolbar" aria-label="Navegación del libro">
        <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1}>
          ← Página anterior
        </button>
        <span aria-live="polite">Página <strong>{page}</strong> de {pageCount}</span>
        <button type="button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page === pageCount}>
          Página siguiente →
        </button>
      </div>

      <div className="protected-reader-page">
        <img
          key={imageUrl}
          src={imageUrl}
          alt={`Página ${page} de ${title}`}
          draggable={false}
        />
        <span className="protected-reader-watermark" aria-hidden="true">
          IFÁ PARA LA VIDA · SOLO LECTURA
        </span>
      </div>

      <div className="protected-reader-toolbar bottom" aria-hidden="true">
        <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1} tabIndex={-1}>
          ← Anterior
        </button>
        <span>{page} / {pageCount}</span>
        <button type="button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page === pageCount} tabIndex={-1}>
          Siguiente →
        </button>
      </div>
    </section>
  );
}

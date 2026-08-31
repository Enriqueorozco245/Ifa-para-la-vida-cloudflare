"use client";

import { Fragment, useEffect, useMemo, useState } from "react";

export type Category = {
  id: string;
  label: string;
  description: string;
};

export type RitualEntry = {
  id: string;
  order: number;
  sourceIndex: number;
  title: string;
  category: string;
  categoryLabel: string;
  subcategory: string;
  kind: string;
  context: string[];
  excerpt: string;
  content: string[];
};

export type CatalogueData = {
  source: string;
  access: string;
  categories: Category[];
  entries: RitualEntry[];
};

const pageSize = 24;
const kinds = ["Todos", "Rezo", "Canto", "Rezo y canto", "Oríkì", "Àkóṣe"];

function fold(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[şṣ]/giu, "s")
    .replace(/[’‘']/gu, "")
    .toLocaleLowerCase("es");
}

function paragraphClass(text: string) {
  if (/^(Nota|Ingredientes|Preparación|Encantamiento):/i.test(text)) return "ritual-note";
  if (/^(Rezo|Iy[eè]r[eè]|L[ií]der|Coro|Awo|Llamada|Canto)[.:]/i.test(text)) return "ritual-voice";
  return "";
}

function RitualParagraph({ text, index }: { text: string; index: number }) {
  const translation = text.match(/^En español[.:]?\s*(.*)$/i);
  if (translation) {
    const translatedText = translation[1].replace(/^En español[.:]?\s*/i, "").trim();
    return (
      <Fragment key={index}>
        <h3 className="ritual-language">En español</h3>
        {translatedText && <p>{translatedText}</p>}
      </Fragment>
    );
  }

  return <p className={paragraphClass(text)}>{text}</p>;
}

export default function RezosCantosCatalogue({ data }: { data: CatalogueData }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todos");
  const [kind, setKind] = useState("Todos");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<RitualEntry | null>(null);
  const [copied, setCopied] = useState(false);

  const searchableEntries = useMemo(
    () =>
      data.entries.map((entry) => ({
        entry,
        haystack: fold(
          `${entry.title} ${entry.categoryLabel} ${entry.subcategory} ${entry.kind} ${entry.context.join(" ")} ${entry.content.join(" ")}`,
        ),
      })),
    [data.entries],
  );

  const normalizedQuery = fold(query.trim());
  const filtered = useMemo(
    () =>
      searchableEntries
        .filter(({ entry, haystack }) => {
          const categoryMatch = category === "Todos" || entry.category === category;
          const kindMatch = kind === "Todos" || entry.kind === kind;
          return categoryMatch && kindMatch && (!normalizedQuery || haystack.includes(normalizedQuery));
        })
        .map(({ entry }) => entry),
    [category, kind, normalizedQuery, searchableEntries],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    if (!selected) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [selected]);

  function selectCategory(value: string) {
    setCategory(value);
    setPage(1);
  }

  function selectKind(value: string) {
    setKind(value);
    setPage(1);
  }

  async function shareEntry(entry: RitualEntry) {
    const shareText = `${entry.title}\n${entry.categoryLabel} · ${entry.kind}\nIfá para la vida`;
    try {
      if (navigator.share) {
        await navigator.share({ title: entry.title, text: shareText, url: `${location.origin}/rezos-y-cantos` });
      } else {
        await navigator.clipboard.writeText(`${shareText}\n${location.origin}/rezos-y-cantos`);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      // El diálogo nativo puede cerrarse sin compartir.
    }
  }

  return (
    <>
      <div className="ritual-search-panel">
        <label>
          <span>Buscar por divinidad, Odù, elemento, ceremonia o palabra</span>
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Ej.: Òrúnmìlà, agua, Orí, miel, canto…"
          />
        </label>

        <div className="family-scroll">
          <div className="theme-list" aria-label="Filtrar rezos y cantos por categoría">
            <button
              type="button"
              className={category === "Todos" ? "active" : ""}
              onClick={() => selectCategory("Todos")}
            >
              Todos
            </button>
            {data.categories.map((item) => (
              <button
                type="button"
                key={item.id}
                className={category === item.id ? "active" : ""}
                onClick={() => selectCategory(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="ritual-kind-filter" aria-label="Filtrar por tipo de contenido">
          <span>Tipo</span>
          {kinds.map((item) => (
            <button
              type="button"
              key={item}
              className={kind === item ? "active" : ""}
              onClick={() => selectKind(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="result-line ritual-result-line">
        <span>{filtered.length} {filtered.length === 1 ? "ficha encontrada" : "fichas encontradas"}</span>
        <span>Acceso premium confirmado</span>
      </div>

      <div className="ritual-grid">
        {visible.map((entry) => (
          <article className="ritual-card" id={entry.id} key={entry.id}>
            <div className="ritual-card-number">{String(entry.order).padStart(3, "0")}</div>
            <div className="ritual-card-meta">
              <span>{entry.kind}</span>
              <small>Premium</small>
            </div>
            <h3>{entry.title}</h3>
            <p className="ritual-card-category">{entry.categoryLabel} · {entry.subcategory}</p>
            <p className="ritual-card-excerpt">{entry.excerpt}</p>
            <div className="ritual-card-footer">
              <span>{entry.content.length} párrafos</span>
              <button type="button" onClick={() => setSelected(entry)}>Abrir ficha</button>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="empty-state">
          <strong>No encontramos coincidencias.</strong>
          <span>Pruebe con otra escritura, divinidad, elemento ritual o palabra.</span>
        </div>
      )}

      {filtered.length > pageSize && (
        <nav className="pagination" aria-label="Páginas del catálogo de rezos y cantos">
          <button
            type="button"
            disabled={page === 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Anterior
          </button>
          <span>Página {page} de {totalPages}</span>
          <button
            type="button"
            disabled={page === totalPages}
            onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
          >
            Siguiente
          </button>
        </nav>
      )}

      {selected && (
        <div className="odu-dialog-backdrop" role="presentation" onMouseDown={() => setSelected(null)}>
          <section
            className="odu-dialog ritual-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ritual-dialog-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header>
              <div>
                <p>{selected.categoryLabel} · {selected.subcategory}</p>
                <h2 id="ritual-dialog-title">{selected.title}</h2>
                <span>{selected.kind} · contenido premium</span>
              </div>
              <button type="button" aria-label="Cerrar ficha" onClick={() => setSelected(null)}>×</button>
            </header>

            {selected.context.length > 0 && (
              <aside className="ritual-context">
                {selected.context.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
              </aside>
            )}

            <div className="ritual-dialog-content">
              <h3 className="ritual-language">Texto ritual y cantos</h3>
              {selected.content.map((paragraph, index) => (
                <RitualParagraph key={`${selected.id}-${index}`} text={paragraph} index={index} />
              ))}
            </div>

            <div className="ritual-dialog-footer">
              <span>Transcripción organizada a partir del documento aportado por el autor.</span>
              <button type="button" onClick={() => shareEntry(selected)}>
                {copied ? "Enlace copiado" : "Compartir ficha"}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}

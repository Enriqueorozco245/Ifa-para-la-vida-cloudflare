"use client";

import { useEffect, useMemo, useState } from "react";
import importedCorpus from "./refranes-publicos.json";

type OduRecord = {
  orden: number;
  nombre: string;
  titulo: string;
  familia: string;
  esMeji: boolean;
  refranes: string[];
  totalRefranes: number;
};

type Membership = {
  authenticated: boolean;
  active: boolean;
  owner: boolean;
  email: string | null;
};

const publicCorpus = importedCorpus as OduRecord[];
const pageSize = 24;
const familyOrder = [
  "Todos",
  "MÉJÌ",
  "OGBÈ",
  "ÒYÈKÚ",
  "ÌWÒRÌ",
  "ÒDÍ",
  "ÌRÒSÙN",
  "ÒWÒNRÍN",
  "ÒBÀRÀ",
  "ÒKÀNRÀN",
  "ÒGÚNDÁ",
  "ÒSÁ",
  "ÒTURA",
  "ÌRÈTÈ",
  "ÌKÁ",
  "ÒTÚRÚPÒN",
  "ÒŞÉ",
  "ÒFÚN",
];

function fold(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[şṣ]/giu, "s")
    .replace(/[’‘']/gu, "")
    .toLocaleLowerCase("es");
}

export default function OduCatalogue() {
  const [corpus, setCorpus] = useState<OduRecord[]>(publicCorpus);
  const [membership, setMembership] = useState<Membership | null>(null);
  const [query, setQuery] = useState("");
  const [family, setFamily] = useState("Todos");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<OduRecord | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/corpus", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => {
        if (Array.isArray(data.records)) setCorpus(data.records);
        if (data.membership) setMembership(data.membership);
      })
      .catch(() => setMembership(null));
  }, []);

  const normalizedQuery = fold(query.trim());
  const filtered = useMemo(
    () =>
      corpus.filter((odu) => {
        const familyMatch = family === "Todos" || odu.familia === family;
        if (!familyMatch) return false;
        if (!normalizedQuery) return true;
        return fold(`${odu.titulo} ${odu.refranes.join(" ")}`).includes(normalizedQuery);
      }),
    [corpus, family, normalizedQuery],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);
  const matchingRefrains = useMemo(() => {
    if (!normalizedQuery) {
      return filtered.reduce((sum, odu) => sum + odu.totalRefranes, 0);
    }
    return filtered.reduce(
      (sum, odu) =>
        sum + odu.refranes.filter((text) => fold(text).includes(normalizedQuery)).length,
      0,
    );
  }, [filtered, normalizedQuery]);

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

  function chooseFamily(value: string) {
    setFamily(value);
    setPage(1);
  }

  async function shareRefran(odu: OduRecord, text: string, index: number) {
    const key = `${odu.orden}-${index}`;
    const shareText = `${odu.nombre}\n«${text}»\nDr. C. Enrique Orozco`;
    try {
      if (navigator.share) {
        await navigator.share({ title: odu.nombre, text: shareText, url: location.href });
      } else {
        await navigator.clipboard.writeText(`${shareText}\n${location.href}`);
        setCopied(key);
        window.setTimeout(() => setCopied(null), 1800);
      }
    } catch {
      // El diálogo nativo puede cerrarse sin compartir.
    }
  }

  return (
    <section className="catalogue" id="refranes">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Corpus documental completo</p>
          <h2>Los 256 Odù</h2>
        </div>
        <p>
          Consulte dos refranes gratuitos de cada signo. Los suscriptores acceden
          al corpus completo de 1.281 refranes, respetando la transcripción de la
          fuente original.
        </p>
      </div>

      <div className="corpus-summary" aria-label="Resumen del corpus">
        <div><strong>256</strong><span>Odù organizados</span></div>
        <div><strong>2</strong><span>Refranes libres por Odù</span></div>
        <div><strong>17</strong><span>Grupos de navegación</span></div>
      </div>

      <div className="search-panel">
        <label>
          <span>Buscar por Odù, variante o palabra del refrán</span>
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Ej.: Ìwòrì, paciencia, cabeza, verdad…"
          />
        </label>
        <div className="family-scroll">
          <div className="theme-list" aria-label="Filtrar por familia de Odù">
            {familyOrder.map((item) => (
              <button
                type="button"
                key={item}
                className={family === item ? "active" : ""}
                onClick={() => chooseFamily(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="result-line">
        <span>{filtered.length} {filtered.length === 1 ? "Odù encontrado" : "Odù encontrados"}</span>
        <span>{matchingRefrains} {normalizedQuery ? "refranes libres coincidentes" : "refranes registrados"}</span>
      </div>

      <div className="odu-grid">
        {visible.map((odu) => (
          <article className="odu-card" id={`odu-${odu.orden}`} key={odu.orden}>
            <div className="odu-order">{String(odu.orden).padStart(3, "0")}</div>
            <div className="odu-family">{odu.familia}</div>
            <h3>{odu.nombre}</h3>
            <p className="odu-aliases">{odu.titulo}</p>
            <blockquote>«{odu.refranes[0]}»</blockquote>
            <div className="odu-card-footer">
              <span>{odu.totalRefranes} {odu.totalRefranes === 1 ? "refrán" : "refranes"}</span>
              <button type="button" onClick={() => setSelected(odu)}>
                Abrir Odù
              </button>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="empty-state">
          <strong>No encontramos coincidencias.</strong>
          <span>Pruebe con otra escritura del Odù o con una palabra del refrán.</span>
        </div>
      )}

      {filtered.length > pageSize && (
        <nav className="pagination" aria-label="Páginas del refranero">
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
            className="odu-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="odu-dialog-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header>
              <div>
                <p>Odù {String(selected.orden).padStart(3, "0")} · {selected.familia}</p>
                <h2 id="odu-dialog-title">{selected.nombre}</h2>
                <span>{selected.titulo}</span>
              </div>
              <button type="button" onClick={() => setSelected(null)} aria-label="Cerrar Odù">×</button>
            </header>

            <div className="odu-dialog-intro">
              <strong>{selected.totalRefranes}</strong>
              <span>{selected.totalRefranes === 1 ? "refrán registrado" : "refranes registrados"}</span>
              <small>{membership?.active ? "Lectura completa habilitada" : "Dos lecturas gratuitas"}</small>
            </div>

            <ol className="odu-refran-list">
              {selected.refranes.map((text, index) => (
                <li key={`${selected.orden}-${index}`}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <blockquote>«{text}»</blockquote>
                  <button type="button" onClick={() => shareRefran(selected, text, index)}>
                    {copied === `${selected.orden}-${index}` ? "Copiado" : "Compartir"}
                  </button>
                </li>
              ))}
            </ol>

            {selected.totalRefranes > selected.refranes.length && (
              <aside className="odu-paywall">
                <span aria-hidden="true">◆</span>
                <div>
                  <strong>{selected.totalRefranes - selected.refranes.length} refranes reservados para suscriptores</strong>
                  <p>Identifíquese y active la membresía para continuar la lectura de este Odù.</p>
                </div>
                <a href={membership?.authenticated ? "/#suscripcion" : "/signin-with-chatgpt?return_to=%2F%23refranes"}>
                  {membership?.authenticated ? "Activar suscripción" : "Ingresar para suscribirme"}
                </a>
              </aside>
            )}

            {selected.refranes.some((text) => /\[[123]\]/u.test(text)) && (
              <aside className="source-footnotes">
                <strong>Notas de la fuente</strong>
                <p>[1] Árbol usado como altar de los Antepasados (Egún e Iyáàmi).</p>
                <p>[2] La última Fuente de Ser. El sol.</p>
                <p>[3] Las nueces sagradas de palma usadas en la adivinación de Ifá.</p>
              </aside>
            )}

            <div className="odu-dialog-footer">
              <span>Dr. C. Enrique Orozco</span>
              <button type="button" onClick={() => setSelected(null)}>Cerrar lectura</button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}

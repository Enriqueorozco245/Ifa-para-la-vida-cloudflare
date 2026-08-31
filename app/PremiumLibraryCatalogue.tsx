"use client";

import { useMemo, useState } from "react";

export type PremiumLibraryBook = {
  slug: string;
  title: string;
  author: string;
  category: string;
  year?: string;
  cover?: string;
  href?: string;
  details?: string;
  status?: string;
  chapters?: string[];
};

type Props = {
  books: PremiumLibraryBook[];
};

const categories = [
  "Todos",
  "Ifá",
  "Òrìṣà",
  "Ritual",
  "Medicina",
  "Antropología",
  "Filosofía",
  "Ética",
  "Literatura",
];

export default function PremiumLibraryCatalogue({ books }: Props) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todos");

  const filteredBooks = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("es");
    return books.filter((book) => {
      const matchesCategory = category === "Todos" || book.category === category;
      const text = `${book.title} ${book.author} ${book.category}`.toLocaleLowerCase("es");
      return matchesCategory && (!normalizedQuery || text.includes(normalizedQuery));
    });
  }, [books, category, query]);

  return (
    <section className="premium-catalogue" aria-labelledby="premium-catalogue-title">
      <div className="premium-catalogue-heading">
        <div>
          <p className="eyebrow">Colección privada</p>
          <h2 id="premium-catalogue-title">Catálogo de lectura</h2>
        </div>
        <div className="premium-capacity">
          <strong>{books.length}</strong>
          <span>títulos incorporados de 100 previstos</span>
        </div>
      </div>

      <div className="premium-search-panel">
        <label>
          <span>Buscar por título, autor o tema</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Escriba una palabra…"
          />
        </label>
        <div className="premium-category-list" aria-label="Categorías de la biblioteca">
          {categories.map((item) => (
            <button
              className={item === category ? "active" : ""}
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              aria-pressed={item === category}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {filteredBooks.length > 0 ? (
        <div className="premium-book-grid">
          {filteredBooks.map((book) => (
            <article className="premium-book-card" key={book.slug}>
              {book.cover ? (
                <img src={book.cover} alt={`Portada de ${book.title}`} />
              ) : (
                <div className="premium-book-placeholder" aria-hidden="true">IFÁ</div>
              )}
              <div>
                <span>{book.category}{book.year ? ` · ${book.year}` : ""}</span>
                <h3>{book.title}</h3>
                <p>{book.author}</p>
                {book.details && <small>{book.details}</small>}
                {book.href ? (
                  <>
                    <a href={book.href}>Leer dentro de la página</a>
                    <em className="premium-read-only">Solo lectura · descarga desactivada</em>
                  </>
                ) : (
                  <strong className="premium-book-status">{book.status ?? "Lectura en preparación"}</strong>
                )}
                {book.chapters && book.chapters.length > 0 && (
                  <details className="premium-book-chapters">
                    <summary>Ver {book.chapters.length} tomos recibidos</summary>
                    <ol>
                      {book.chapters.map((chapter) => <li key={chapter}>{chapter}</li>)}
                    </ol>
                  </details>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="premium-library-empty">
          <span aria-hidden="true">◇</span>
          <div>
            <h3>{books.length === 0 ? "La colección está en preparación" : "No encontramos coincidencias"}</h3>
            <p>
              {books.length === 0
                ? "Los primeros títulos se incorporarán progresivamente y aparecerán aquí, organizados para facilitar su lectura."
                : "Pruebe con otra palabra o seleccione la categoría Todos."}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

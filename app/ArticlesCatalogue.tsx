"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export type ArticleSummary = {
  order: number;
  slug: string;
  title: string;
  subtitle?: string;
  category: string;
  excerpt: string;
  readingMinutes: number;
  image: string;
  author: string;
};

export default function ArticlesCatalogue({ articles }: { articles: ArticleSummary[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todos");

  const categories = useMemo(
    () => ["Todos", ...Array.from(new Set(articles.map((article) => article.category))).sort((a, b) => a.localeCompare(b, "es"))],
    [articles],
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("es");
    return articles.filter((article) => {
      const matchesCategory = category === "Todos" || article.category === category;
      const haystack = `${article.title} ${article.subtitle ?? ""} ${article.category} ${article.excerpt}`.toLocaleLowerCase("es");
      return matchesCategory && (!term || haystack.includes(term));
    });
  }, [articles, category, query]);

  return (
    <div className="article-catalogue">
      <div className="article-search-panel">
        <label>
          <span>Buscar en los artículos</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Destino, ética, historia, Òrìṣà…"
          />
        </label>
        <div className="article-category-list" aria-label="Filtrar por categoría">
          {categories.map((item) => (
            <button
              className={category === item ? "active" : ""}
              type="button"
              key={item}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="article-results-line" aria-live="polite">
        <strong>{filtered.length}</strong>
        <span>{filtered.length === 1 ? "artículo encontrado" : "artículos encontrados"}</span>
      </div>

      {filtered.length > 0 ? (
        <div className="article-grid">
          {filtered.map((article) => (
            <article className="article-card" key={article.slug}>
              <div className="article-card-number">{String(article.order).padStart(2, "0")}</div>
              <span className="article-category">{article.category}</span>
              <h2>{article.title}</h2>
              {article.subtitle && <p className="article-card-subtitle">{article.subtitle}</p>}
              <p className="article-card-excerpt">{article.excerpt}</p>
              <div className="article-card-footer">
                <span>{article.readingMinutes} min de lectura</span>
                <Link href={`/articulos/${article.slug}`}>Leer artículo →</Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="article-empty">
          <strong>No encontramos coincidencias.</strong>
          <p>Pruebe con otra palabra o seleccione la categoría «Todos».</p>
        </div>
      )}
    </div>
  );
}

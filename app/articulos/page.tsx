import type { Metadata } from "next";
import Link from "next/link";
import ArticlesCatalogue, { type ArticleSummary } from "../ArticlesCatalogue";
import SiteBrandLink from "../SiteBrandLink";
import articleSummaries from "../article-summaries.json";

export const metadata: Metadata = {
  title: "Artículos y ensayos | Ifá para la vida",
  description:
    "Artículos sobre Ifá, Òrìṣà, historia, antropología, ética, destino y sociedad, con una colección homenaje al maestro Víctor Betancourt Estrada Omolofaoro, Ògúndá Ìwòrì.",
  alternates: { canonical: "/articulos" },
  openGraph: {
    title: "Artículos y ensayos | Ifá para la vida",
    description: "Pensamiento, investigación y reflexión para comprender la tradición y el presente.",
    url: "/articulos",
    images: ["/articles/consejo-mayores-yoruba.webp"],
  },
};

export default function ArticlesPage() {
  const articles = articleSummaries as ArticleSummary[];
  const victorAuthor = "Víctor Betancourt Estrada Omolofaoro, Ògúndá Ìwòrì";
  const victorArticles = articles.filter((article) => article.author === victorAuthor);
  const generalArticles = articles.filter((article) => article.author !== victorAuthor);

  return (
    <main className="articles-page">
      <header className="premium-library-header articles-header">
        <SiteBrandLink />
        <Link className="premium-library-back" href="/">← Volver a la página principal</Link>
      </header>

      <section className="articles-hero">
        <div className="articles-hero-copy">
          <p className="eyebrow">Archivo editorial</p>
          <h1>Artículos y ensayos</h1>
          <p>
            Pensamiento, investigación y reflexión sobre Ifá, Òrìṣà, cultura,
            psicología, historia y sociedad. Una colección organizada para estudiar
            con serenidad y regresar a cada tema cuando sea necesario.
          </p>
          <div className="articles-hero-stats" aria-label="Datos de la colección">
            <div><strong>{articles.length}</strong><span>artículos publicados</span></div>
            <div><strong>{new Set(articles.map((article) => article.category)).size}</strong><span>áreas temáticas</span></div>
            <div><strong>Completa</strong><span>lectura abierta</span></div>
          </div>
        </div>
        <figure className="articles-hero-image">
          <img
            src="/articles/consejo-mayores-yoruba.webp"
            alt="Consejo tradicional yorùbá reunido bajo un gran árbol"
          />
          <figcaption>Conocimiento, memoria y diálogo entre generaciones.</figcaption>
        </figure>
      </section>

      <section className="victor-archive" aria-labelledby="victor-archive-title">
        <div className="victor-archive-intro">
          <figure className="victor-archive-portrait">
            <img
              src="/articles/victor-betancourt.webp"
              alt="Retrato de Víctor Betancourt Estrada Omolofaoro, Ògúndá Ìwòrì"
            />
          </figure>
          <div className="victor-archive-copy">
            <p className="eyebrow">Homenaje al gran maestro</p>
            <h2 id="victor-archive-title">
              Víctor Betancourt Estrada Omolofaoro,
              <span>Ògúndá Ìwòrì</span>
            </h2>
            <p className="victor-archive-description">
              Esta colección reúne sus escritos para preservar y compartir su
              pensamiento dentro del archivo de Artículos de Ifá para la vida.
              Los textos se publican con autorización y se identifican con su
              retrato y su nombre completo.
            </p>
            <div className="victor-archive-count">
              <strong>{victorArticles.length}</strong>
              <span>escritos en esta colección</span>
            </div>
          </div>
        </div>

        <div className="victor-writing-grid">
          {victorArticles.map((article) => (
            <article className="victor-writing-card" key={article.slug}>
              <div>
                <span>Escrito {String(article.order - generalArticles.length).padStart(2, "0")}</span>
                <h3>{article.title}</h3>
                {article.subtitle && <p>{article.subtitle}</p>}
              </div>
              <div className="victor-writing-card-footer">
                <span>{article.readingMinutes} min de lectura</span>
                <Link href={`/articulos/${article.slug}`}>Leer escrito →</Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="articles-catalogue-section">
        <div className="articles-catalogue-heading">
          <div>
            <p className="eyebrow">Archivo general</p>
            <h2>Explore por tema<br />o por palabra.</h2>
          </div>
          <p>
            Cada ficha conduce a una página de lectura individual, preparada para
            incorporar también su publicación original de Facebook.
          </p>
        </div>
        <ArticlesCatalogue articles={generalArticles} />
      </section>

      <footer className="premium-library-footer">
        <div className="footer-brand">IFÁ PARA LA VIDA</div>
        <p>Archivo editorial de Ifá para la vida.</p>
        <Link href="/">Página principal ↑</Link>
      </footer>
    </main>
  );
}

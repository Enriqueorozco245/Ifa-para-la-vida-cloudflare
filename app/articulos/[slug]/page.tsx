import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteBrandLink from "../../SiteBrandLink";
import articlesData from "../../articles-data.json";

type Article = {
  order: number;
  slug: string;
  title: string;
  subtitle?: string;
  category: string;
  excerpt: string;
  readingMinutes: number;
  image: string;
  imageAlt?: string;
  author: string;
  authorNote?: string;
  facebookUrl?: string;
  body: string[];
};

const articles = articlesData as Article[];

export function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = articles.find((item) => item.slug === slug);
  if (!article) return {};

  return {
    title: `${article.title} | Ifá para la vida`,
    description: article.excerpt,
    alternates: { canonical: `/articulos/${article.slug}` },
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: "article",
      url: `/articulos/${article.slug}`,
      authors: [article.author],
      images: [article.image],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.excerpt,
      images: [article.image],
    },
  };
}

function isHeading(block: string) {
  const letters = block.replace(/[^A-Za-zÀ-ÿ]/g, "");
  const editorialHeadings = /^(prólogo|introducción|conclusión|referencias|conceptos fundamentales|historia y evolución|paso a paso|análisis de|el destino como|el río del destino|los odù|mecanismos de|impacto en|afrodescendencia sin|el papel de|el àṣẹ|la lucha debe ser integral|el discurso oracular|religiones para la vida|la trampa de la superioridad)/i;
  return (
    (block.length < 120 && letters.length > 3 && letters === letters.toUpperCase()) ||
    (block.length < 150 && editorialHeadings.test(block))
  );
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const articleIndex = articles.findIndex((item) => item.slug === slug);
  if (articleIndex === -1) notFound();
  const article = articles[articleIndex];
  const previous = articles[articleIndex - 1];
  const next = articles[articleIndex + 1];

  return (
    <main className="article-reader-page">
      <header className="premium-library-header articles-header">
        <SiteBrandLink />
        <Link className="premium-library-back" href="/articulos">← Todos los artículos</Link>
      </header>

      <article>
        <header className="article-reader-hero">
          <div>
            <span className="article-category">{article.category}</span>
            <h1>{article.title}</h1>
            {article.subtitle && <p className="article-reader-subtitle">{article.subtitle}</p>}
            <div className="article-reader-meta">
              <strong>{article.author}</strong>
              <span>{article.readingMinutes} min de lectura</span>
              <span>Artículo {String(article.order).padStart(2, "0")} de {articles.length}</span>
            </div>
          </div>
          <figure>
            <img
              src={article.image}
              alt={article.imageAlt ?? "Consejo tradicional yorùbá reunido bajo un árbol sagrado"}
            />
          </figure>
        </header>

        <div className="article-reader-body">
          {article.body.map((block, index) => {
            if (isHeading(block)) return <h2 key={`${index}-${block}`}>{block}</h2>;
            if (/^[-•]\s+/.test(block)) return <p className="article-reader-bullet" key={`${index}-${block}`}>{block.replace(/^[-•]\s+/, "")}</p>;
            return <p className={index === 0 ? "article-reader-opening" : ""} key={`${index}-${block}`}>{block}</p>;
          })}

          <div className="article-reader-author">
            <span>Autor</span>
            <strong>{article.author}</strong>
            <p>
              {article.authorNote ??
                "Psicólogo, etnólogo, doctor en Ciencias Sociológicas y Oluwo Ifayemi."}
            </p>
          </div>

          {article.facebookUrl && (
            <a className="article-facebook-link" href={article.facebookUrl} target="_blank" rel="noreferrer">
              Ver publicación original en Facebook ↗
            </a>
          )}
        </div>
      </article>

      <nav className="article-reader-navigation" aria-label="Navegación entre artículos">
        {previous ? <Link href={`/articulos/${previous.slug}`}><span>Anterior</span><strong>{previous.title}</strong></Link> : <span />}
        {next ? <Link href={`/articulos/${next.slug}`}><span>Siguiente</span><strong>{next.title}</strong></Link> : <span />}
      </nav>

      <footer className="premium-library-footer">
        <div className="footer-brand">IFÁ PARA LA VIDA</div>
        <p>Archivo editorial de Ifá para la vida.</p>
        <Link href="/articulos">Volver al archivo ↑</Link>
      </footer>
    </main>
  );
}

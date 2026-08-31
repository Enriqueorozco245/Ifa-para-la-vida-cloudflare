import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteBrandLink from "../../SiteBrandLink";
import ProtectedBookReader from "../../ProtectedBookReader";
import { getChatGPTUser } from "../../chatgpt-auth";
import { getMembership } from "../../membership";

export const dynamic = "force-dynamic";

type BookReaderConfig = {
  title: string;
  subtitle: string;
  introductionPages: number;
  premiumPages?: number;
};

const books: Record<string, BookReaderConfig> = {
  "voces-sagradas": {
    title: "Voces sagradas",
    subtitle: "Cantos a los Òrìṣà en la tradición Lukumí",
    introductionPages: 3,
    premiumPages: 12,
  },
  "secretos-de-osun": {
    title: "Los secretos de Òsùn",
    subtitle: "El árbol de la vida",
    introductionPages: 2,
    premiumPages: 12,
  },
  "256-refranes-tomo-i": {
    title: "256 refranes que conectan a Ifá con la sabiduría popular",
    subtitle: "Tomo I",
    introductionPages: 3,
    premiumPages: 12,
  },
  "256-refranes-tomo-ii": {
    title: "256 refranes que conectan a Ifá con la sabiduría popular",
    subtitle: "Tomo II",
    introductionPages: 3,
    premiumPages: 12,
  },
  "ogboni-huellas-historia": {
    title: "Ògbóni, tras las huellas de la historia",
    subtitle: "Apuntes históricos antropológicos",
    introductionPages: 2,
    premiumPages: 12,
  },
  "psicohermeneutica-ifa": {
    title: "Psicohermenéutica Ifá",
    subtitle: "El arte de descifrar los signos del destino · Dice Ifá",
    introductionPages: 3,
  },
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const book = books[slug];
  if (!book) return {};

  return {
    title: `Leer ${book.title} | Ifá para la vida`,
    description: `Lector protegido de ${book.title}, por el Dr. C. Enrique Orozco Rubio.`,
    robots: { index: false, follow: false, nocache: true },
  };
}

export default async function BookReaderPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ edicion?: string | string[] }>;
}) {
  const { slug } = await params;
  const book = books[slug];
  if (!book) notFound();

  const query = await searchParams;
  const requestedEdition = Array.isArray(query.edicion) ? query.edicion[0] : query.edicion;
  const edition = requestedEdition === "premium" ? "premium" : "introduccion";
  if (edition === "premium" && !book.premiumPages) notFound();

  const user = edition === "premium" ? await getChatGPTUser() : null;
  const membership = edition === "premium" ? await getMembership(user?.email ?? null) : null;
  const pageCount = edition === "premium" ? book.premiumPages! : book.introductionPages;

  return (
    <main className="book-reader-page">
      <header className="premium-library-header">
        <SiteBrandLink subtitle="Lector protegido" />
        <Link className="premium-library-back" href="/#libros">Volver a los libros</Link>
      </header>

      <section className="book-reader-heading">
        <p className="eyebrow">{edition === "premium" ? "Muestra premium · 12 páginas" : "Introducción pública"}</p>
        <h1>{book.title}</h1>
        <p>{book.subtitle}</p>
        <span>Dr. C. Enrique Orozco Rubio</span>
      </section>

      {edition === "premium" && !membership?.authenticated && (
        <section className="premium-access-card locked reader-access-card">
          <span className="premium-access-icon" aria-hidden="true">◇</span>
          <div>
            <p className="eyebrow">Acceso reservado</p>
            <h2>Identifíquese para leer.</h2>
            <p>Las primeras 12 páginas están disponibles únicamente para suscriptores premium.</p>
            <a className="primary-button" href={`/signin-with-chatgpt?return_to=${encodeURIComponent(`/leer/${slug}?edicion=premium`)}`}>
              Ingresar con ChatGPT
            </a>
          </div>
        </section>
      )}

      {edition === "premium" && membership?.authenticated && !membership.active && (
        <section className="premium-access-card locked reader-access-card">
          <span className="premium-access-icon" aria-hidden="true">◇</span>
          <div>
            <p className="eyebrow">Suscripción necesaria</p>
            <h2>Active su membresía premium.</h2>
            <p>Su sesión está identificada, pero no tiene una suscripción activa.</p>
            <Link className="primary-button" href="/#suscripcion">Ver planes de suscripción</Link>
          </div>
        </section>
      )}

      {(edition === "introduccion" || membership?.active) && (
        <ProtectedBookReader
          slug={slug}
          title={book.title}
          edition={edition}
          pageCount={pageCount}
        />
      )}

      <section className="book-reader-purchase">
        <strong>¿Desea continuar leyendo?</strong>
        <p>La suscripción permite consultar hasta la página 12. Para acceder al resto de la obra es necesario comprarla.</p>
        <Link href="/#libros">Consultar precio y comprar</Link>
      </section>

      <footer className="premium-library-footer">
        <div className="footer-brand">IFÁ PARA LA VIDA</div>
        <p>Lectura protegida · Sin descarga ni impresión.</p>
        <Link href="/">Página principal</Link>
      </footer>
    </main>
  );
}

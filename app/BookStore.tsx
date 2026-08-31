"use client";

import { useEffect, useState } from "react";

type MembershipStatus = {
  active: boolean;
};

const books = [
  {
    slug: "voces-sagradas",
    title: "Voces sagradas",
    subtitle: "Cantos a los Òrìṣà en la tradición Lukumí",
    author: "Dr. C. Enrique Orozco Rubio",
    year: "2025",
    pages: "213 páginas",
    price: 65,
    cover: "/books/voces-sagradas.jpg",
    publicPages: 3,
    premiumPreview: true,
    highlight: "Libro destacado",
    description:
      "Un recorrido por los cantos rituales lukumí como lenguaje espiritual, memoria histórica y patrimonio vivo de la diáspora africana.",
  },
  {
    slug: "secretos-de-osun",
    title: "Los secretos de Òsùn",
    subtitle: "El árbol de la vida",
    author: "Dr. C. Enrique Orozco Rubio",
    year: "2026",
    pages: "140 páginas",
    price: 50,
    cover: "/books/secretos-de-osun.jpg",
    publicPages: 2,
    premiumPreview: true,
    highlight: "Selección del autor",
    description:
      "Estudio ritual, antropológico y afrodiaspórico sobre Òsùn como fundamento vivo de Ifá, símbolo de vigilancia, firmeza y equilibrio.",
  },
  {
    slug: "256-refranes-tomo-i",
    title: "256 refranes que conectan a Ifá con la sabiduría popular",
    subtitle: "Tomo I",
    author: "Dr. C. Enrique Orozco Rubio",
    year: "2025",
    pages: "601 páginas",
    price: 50,
    cover: "/books/256-refranes-tomo-i.jpg",
    publicPages: 3,
    premiumPreview: true,
    highlight: "Lectura recomendada",
    description:
      "Una lectura profunda del refranero de Ifá y de su capacidad para transmitir valores, memoria cultural y orientación ética para la vida.",
  },
  {
    slug: "256-refranes-tomo-ii",
    title: "256 refranes que conectan a Ifá con la sabiduría popular",
    subtitle: "Tomo II",
    author: "Dr. C. Enrique Orozco Rubio",
    year: "2025",
    pages: "568 páginas",
    price: 50,
    cover: "/books/256-refranes-tomo-ii.jpg",
    publicPages: 3,
    premiumPreview: true,
    highlight: "Continuación esencial",
    description:
      "Continuación de la colección, con interpretaciones que relacionan la enseñanza de cada Odù con problemas humanos, sociales y espirituales contemporáneos.",
  },
  {
    slug: "ogboni-huellas-historia",
    title: "Ògbóni, tras las huellas de la historia",
    subtitle: "Apuntes históricos antropológicos",
    author: "Dr. C. Enrique Orozco Rubio y Erick Gómez Rodríguez",
    year: "2026",
    pages: "240 páginas",
    price: 65,
    cover: "/books/ogboni-huellas-historia.jpg",
    publicPages: 2,
    premiumPreview: true,
    highlight: "Investigación especializada",
    description:
      "Una investigación histórica y antropológica sobre la fraternidad Ògbóni, su memoria sagrada, sus instituciones y su presencia en la diáspora.",
  },
  {
    slug: "psicohermeneutica-ifa",
    title: "Psicohermenéutica Ifá",
    subtitle: "El arte de descifrar los signos del destino · Dice Ifá",
    author: "Dr. C. Enrique Orozco Rubio",
    year: "2025",
    pages: "62 páginas",
    price: 125,
    cover: "/books/psicohermeneutica-ifa.jpg",
    publicPages: 3,
    premiumPreview: false,
    highlight: "Obra de consulta",
    description:
      "Una propuesta para interpretar los signos de Ifá mediante el diálogo entre la sabiduría oracular, la psicología y las ciencias sociales.",
  },
];

function purchaseLink(title: string, subtitle: string, price: number) {
  const subject = `Compra del libro: ${title} — ${subtitle}`;
  const body = [
    "Estimado Dr. C. Enrique Orozco Rubio:",
    "",
    `Deseo comprar el libro \"${title} — ${subtitle}\" por $${price} USD.`,
    "Por favor, indíqueme cómo completar el pago y recibir la edición digital.",
    "",
    "Nombre:",
    "País:",
  ].join("\n");

  return `mailto:enriqueorozcorubio245@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export default function BookStore() {
  const [membership, setMembership] = useState<MembershipStatus | null>(null);

  useEffect(() => {
    let mounted = true;
    fetch("/api/membership", { cache: "no-store" })
      .then((response) => response.json())
      .then((status: MembershipStatus) => {
        if (mounted) setMembership(status);
      })
      .catch(() => {
        if (mounted) setMembership({ active: false });
      });

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section className="bookstore" id="libros">
      <div className="section-heading bookstore-heading">
        <div>
          <p className="eyebrow">Librería Ifá para la vida</p>
          <h2>Libros para estudiar,<br />comprender y preservar.</h2>
        </div>
        <p>
          Obras digitales del Dr. C. Enrique Orozco Rubio sobre Ifá, Òrìṣà,
          tradición Lukumí y Ògbóni. La introducción es pública; los suscriptores
          premium pueden consultar las primeras 12 páginas antes de comprar.
        </p>
      </div>

      <div className="bookstore-summary" aria-label="Información del catálogo">
        <div><strong>6</strong><span>obras en el catálogo</span></div>
        <div><strong>PDF</strong><span>ediciones digitales</span></div>
        <div><strong>6</strong><span>precios publicados</span></div>
      </div>

      <div className="books-grid">
        {books.map((book) => (
          <article className="book-card" key={`${book.title}-${book.subtitle}`}>
            <div className="book-cover">
              <img src={book.cover} alt={`Portada de ${book.title}, ${book.subtitle}`} />
              <span className="book-format">Edición digital</span>
            </div>
            <div className="book-details">
              <div className="book-meta">
                <span>{book.year}</span>
                <span>{book.pages}</span>
              </div>
              <h3>{book.title}</h3>
              <p className="book-subtitle">{book.subtitle}</p>
              <p className="book-author">{book.author}</p>
              <p className="book-description">{book.description}</p>
              <div className="book-price">
                <span>Precio</span>
                {book.price === null ? (
                  <strong className="coming-price">Por confirmar</strong>
                ) : (
                  <strong>${book.price} <small>USD</small></strong>
                )}
              </div>
              <div className="book-actions">
                {book.publicPages ? (
                  <a href={`/leer/${book.slug}?edicion=introduccion`}>
                    Leer introducción
                  </a>
                ) : (
                  <button type="button" disabled>Vista previa en preparación</button>
                )}
                {membership === null ? (
                  <button type="button" disabled>Comprobando acceso premium…</button>
                ) : book.premiumPreview && membership.active ? (
                  <a
                    className="premium-preview"
                    href={`/leer/${book.slug}?edicion=premium`}
                  >
                    Leer primeras 12 páginas
                  </a>
                ) : book.premiumPreview ? (
                  <a className="subscribe-preview" href="#suscripcion">
                    Suscríbete para leer 12 páginas
                  </a>
                ) : (
                  <button type="button" disabled>
                    Vista premium en preparación
                  </button>
                )}
                <a
                  className="buy-book"
                  href={book.slug === "voces-sagradas"
                    ? "https://www.paypal.com/ncp/payment/F6N8K6G3X2T96"
                    : purchaseLink(book.title, book.subtitle, book.price)}
                >
                  Comprar libro · ${book.price} USD
                </a>
              </div>
              <div className="book-highlight" aria-label={`Distinción editorial: ${book.highlight}`}>
                <span aria-hidden="true">◆</span>
                <strong>{book.highlight}</strong>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="preview-policy">
        <span aria-hidden="true">◈</span>
        <p>
          <strong>Lectura por niveles.</strong> La introducción es pública. Una
          suscripción premium activa habilita solamente las primeras 12 páginas de
          cada libro disponible; para continuar desde la página 13 es necesario
          comprar la obra completa. Las muestras se consultan en un lector protegido,
          sin descarga ni impresión del archivo.
        </p>
      </div>
    </section>
  );
}

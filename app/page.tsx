"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import AdminSubscriberCounter from "./AdminSubscriberCounter";
import BookStore from "./BookStore";
import InstallAppButton from "./InstallAppButton";
import MembershipPanel from "./MembershipPanel";
import OduCatalogue from "./OduCatalogue";
import SiteBrandLink from "./SiteBrandLink";
import articleSummaries from "./article-summaries.json";

type Refran = {
  odu: string;
  texto: string;
  tema: string;
  acceso: "Abierto" | "Suscriptores";
};

const refranes: Refran[] = [
  {
    odu: "ÌWÒRÌ ABOGBÈ",
    texto: "Las hojas del árbol caído, juguetes del viento son.",
    tema: "Criterio",
    acceso: "Abierto",
  },
  {
    odu: "ÒYÈKÚ BIKA LOMÍ",
    texto: "Más vale muchos pocos que pocos muchos.",
    tema: "Relaciones",
    acceso: "Abierto",
  },
  {
    odu: "ÌWÒRÌ ÒYÈKÚ",
    texto: "En boca cerrada no entran moscas.",
    tema: "Prudencia",
    acceso: "Abierto",
  },
  {
    odu: "ÌWÒRÌ ÒDÍ",
    texto:
      "No hay ninguna mujer embarazada que no pueda dar a luz a un sacerdote de Ifá.",
    tema: "Maternidad",
    acceso: "Suscriptores",
  },
  {
    odu: "ÌWÒRÌ ÌRÒSÙN",
    texto: "El caído follaje provee de alimentos a la tierra.",
    tema: "Transformación",
    acceso: "Suscriptores",
  },
  {
    odu: "ÌWÒRÌ ÒWÒNRÍN",
    texto: "El que canta espanta sus males.",
    tema: "Carácter",
    acceso: "Suscriptores",
  },
  {
    odu: "ÌWÒRÌ ÒBÀRÀ",
    texto: "Por tener buen corazón pierde.",
    tema: "Límites",
    acceso: "Suscriptores",
  },
  {
    odu: "ÌWÒRÌ ÒKÀNRÀN",
    texto: "Un Bàbálawo no puede ser charlatán.",
    tema: "Ética",
    acceso: "Suscriptores",
  },
  {
    odu: "ÒYÈKÚ ÌRÈTÈ",
    texto: "Cosa porfiada, cosa perdida.",
    tema: "Decisiones",
    acceso: "Suscriptores",
  },
  {
    odu: "ÒYÈKÚ ÒFÚN",
    texto: "No dejes lo cierto por lo dudoso.",
    tema: "Decisiones",
    acceso: "Suscriptores",
  },
];

const interpretacion = [
  "Este refrán nos ofrece una imagen tan sencilla como contundente: mientras el árbol permanece en pie, sus hojas están unidas a un tronco y sostenidas por raíces. El viento puede agitarlas, pero no decide su destino. Cuando el árbol cae, esa estructura desaparece y las hojas quedan expuestas a cualquier corriente. Ya no tienen dirección propia: van hacia donde una fuerza ajena las empuja.",
  "Así sucede con quienes no desarrollan criterio propio. Cuando una persona no sabe qué piensa, por qué lo piensa ni cuáles son los principios que orientan su conducta, termina viviendo bajo la voluntad de otros. Tal vez crea que decide libremente, pero muchas de sus opiniones, enemistades, entusiasmos y rechazos han sido colocados en su mente por alguien más.",
  "El manipulador no siempre da órdenes. A veces halaga, asusta, promete, victimiza, repite una mentira o provoca la necesidad de pertenecer. Su mayor ventaja no es su inteligencia, sino encontrar a alguien sin raíces interiores. Donde no existe reflexión, cualquier rumor parece una verdad; donde falta seguridad, cualquier aprobación parece amor; donde no hay convicciones, la presión del grupo se convierte en conciencia.",
  "Por eso, quien carece de criterio cambia según el viento que sople. Hoy defiende con vehemencia aquello que ayer condenaba. Repite palabras que no ha examinado, participa en conflictos que no comprende y termina pagando las consecuencias de decisiones que, en realidad, otros tomaron por él. Puede incluso sentirse protagonista cuando apenas está representando un guion ajeno.",
  "Sin embargo, tener criterio propio no significa ser terco, rechazar consejos o creer que siempre se tiene la razón. El criterio verdadero también sabe escuchar, aprender y rectificar. La diferencia está en que no entrega su juicio. Pregunta, contrasta, observa los hechos, examina las intenciones y decide de acuerdo con principios que puede explicar y consecuencias que está dispuesto a asumir.",
  "ÌWÒRÌ ABOGBÈ nos advierte que la libertad no consiste solamente en que nadie nos encadene físicamente. También exige que nadie piense en nuestro lugar. Una persona puede caminar libremente y, sin embargo, ser prisionera de la opinión ajena, del miedo al rechazo, de la adulación o de la propaganda. La peor dependencia es aquella que se confunde con voluntad propia.",
  "El árbol en pie no es el que jamás se mueve, sino el que puede resistir el movimiento sin perder sus raíces. Del mismo modo, una persona firme no es impermeable a las ideas de los demás: las escucha sin dejar que la arranquen de sí misma. Sabe que cambiar por comprensión es crecimiento, pero cambiar por presión es sometimiento.",
  "Este refrán nos invita a cultivar raíces: conocimiento, reflexión, dignidad, experiencia y valores. Porque quien no construye una conciencia propia será utilizado por la conciencia de otro. Y cuando dejamos que cualquier viento determine lo que creemos, sentimos o hacemos, dejamos de conducir nuestra vida para convertirnos en juguetes de intereses ajenos.",
];

type ArticleSummary = {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  readingMinutes: number;
};

const featuredArticleSlugs = [
  "ifa-camino-decisiones-destino",
  "reflejo-divinizado-humanidad",
  "tabu-en-ifa",
  "restos-esclavizados-uruguay",
  "codigos-del-destino",
  "comerciantes-traficantes-fe",
];

const featuredArticles = (articleSummaries as ArticleSummary[]).filter((article) =>
  featuredArticleSlugs.includes(article.slug),
);

const consultationHref =
  "https://wa.me/59897846821?text=Hola%20Dr.%20Enrique%2C%20deseo%20realizar%20una%20consulta%20personal.";

const initiationHref =
  "https://wa.me/59897846821?text=Hola%20Dr.%20Enrique%2C%20deseo%20realizar%20una%20consulta%20sobre%20las%20iniciaciones.";

const osanyinCourseHref =
  "https://wa.me/59897846821?text=Hola%20Dr.%20Enrique%2C%20deseo%20recibir%20informaci%C3%B3n%20sobre%20el%20curso%20de%20%C3%92s%C3%A1ny%C3%ACn.";

const songsCourseHref =
  "https://wa.me/59897846821?text=Hola%20Dr.%20Enrique%2C%20deseo%20recibir%20informaci%C3%B3n%20sobre%20el%20curso%20Cantos%20a%20los%20%C3%92r%C3%AC%E1%B9%A3%C3%A0.";

const psychohermeneuticsCourseHref =
  "https://wa.me/59897846821?text=Hola%20Dr.%20Enrique%2C%20deseo%20recibir%20informaci%C3%B3n%20sobre%20el%20curso%20Fundamentos%20de%20la%20Psicohermen%C3%A9utica%20de%20If%C3%A1.";

export default function Home() {
  const [lecturaCompleta, setLecturaCompleta] = useState(false);
  const [copiado, setCopiado] = useState<string | null>(null);
  const [ambiente, setAmbiente] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  async function compartir(item: Refran) {
    const texto = `${item.odu}\n«${item.texto}»\nDr. C. Enrique Orozco`;
    try {
      if (navigator.share) {
        await navigator.share({ title: item.odu, text: texto, url: location.href });
      } else {
        await navigator.clipboard.writeText(`${texto}\n${location.href}`);
        setCopiado(item.odu);
        window.setTimeout(() => setCopiado(null), 1800);
      }
    } catch {
      // La persona puede cancelar el diálogo nativo sin producir un error visible.
    }
  }

  async function alternarAmbiente() {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
      return;
    }

    audio.volume = 0.16;
    try {
      await audio.play();
    } catch {
      setAmbiente(false);
    }
  }

  function pausarAmbienteParaVideo() {
    audioRef.current?.pause();
    setAmbiente(false);
  }

  return (
    <main>
      <header className="site-header">
        <SiteBrandLink />
        <nav aria-label="Navegación principal">
          <a href="#suscripcion">Suscripción</a>
          <a href="#biblioteca-premium">Biblioteca</a>
          <a href="#refranes">Refranes</a>
          <Link href="/rezos-y-cantos">Rezos y cantos prácticos</Link>
          <a href="#libros">Libros</a>
          <a href="#musica">Música</a>
          <a href="#articulos">Artículos</a>
          <a href="#servicios">Servicios</a>
          <a href="#autor">Autor</a>
        </nav>
        <div className="top-actions">
          <AdminSubscriberCounter />
          <a className="courses-top-button" href="#cursos" aria-label="Abrir el servicio independiente de cursos">
            Cursos
          </a>
        </div>
        <audio
          ref={audioRef}
          src="/audio/iba-ile-ogere-a-foko-yeri.mp3"
          preload="none"
          loop
          onPlay={() => setAmbiente(true)}
          onPause={() => setAmbiente(false)}
        />
        <button
          className="sound-button"
          type="button"
          onClick={alternarAmbiente}
          aria-pressed={ambiente}
          aria-label={`${ambiente ? "Pausar" : "Activar"} la música ambiental ÌBÀ ILẸ̀ Ọ̀GẸ́RẸ́ A FỌKỌ́ YẸRÍ`}
          title="Música ambiental: ÌBÀ ILẸ̀ Ọ̀GẸ́RẸ́ A FỌKỌ́ YẸRÍ"
        >
          <span className="sound-indicator" aria-hidden="true">{ambiente ? "Ⅱ" : "▶"}</span>
          <span className="sound-copy">
            <strong>{ambiente ? "Pausar ambiente" : "Activar ambiente"}</strong>
            <small>ÌBÀ ILẸ̀ Ọ̀GẸ́RẸ́ A FỌKỌ́ YẸRÍ</small>
          </span>
        </button>
      </header>

      <section className="hero" id="inicio">
        <div className="hero-copy">
          <p className="eyebrow">Conocimiento · Cultura · Orientación</p>
          <h1>Ifá para la vida:<br /><em>un espacio vivo y plural.</em></h1>
          <div className="hero-author-identity">
            <figure>
              <img
                className="hero-brand-logo"
                src="/ifa-para-la-vida-logo-colibri-hombro.png"
                alt="Logo de Ifá para la vida con el Dr. C. Enrique Orozco Rubio, un colibrí y un leopardo"
              />
            </figure>
            <div>
              <span>Fundador y autor</span>
              <strong>Dr. C. Enrique Orozco Rubio</strong>
              <small>Psicólogo · Etnólogo · Doctor en Ciencias Sociológicas · Oluwo Ifayemi</small>
            </div>
          </div>
          <p className="hero-lead">
            Libros, refranes, rezos y cantos, música, artículos, consultas especializadas e información
            responsable sobre iniciaciones, reunidos en una plataforma seria para estudiar,
            comprender y preservar la tradición.
          </p>
          <div className="hero-actions">
            <a className="primary-button" href="#suscripcion">Suscribirme ahora</a>
            <a className="secondary-button" href="/biblioteca-premium">Biblioteca premium</a>
            <InstallAppButton />
          </div>
          <div className="source-note">
            <span>Una sola plataforma</span>
            <strong>256 Odù</strong>
            <i aria-hidden="true" />
            <strong>6 libros</strong>
            <i aria-hidden="true" />
            <strong>Rezos y cantos premium · Biblioteca premium · Música · Servicios</strong>
          </div>
        </div>

        <div className="hero-membership" id="suscripcion">
          <div className="hero-membership-intro">
            <span>Suscripción premium</span>
            <strong>Todo lo necesario para comenzar, desde la primera pantalla.</strong>
          </div>
          <MembershipPanel />
        </div>
      </section>

      <section className="offerings" id="propuesta">
        <div className="section-heading offerings-heading">
          <div>
            <p className="eyebrow">La propuesta completa</p>
            <h2>Más que una librería.<br />Una casa de conocimiento.</h2>
          </div>
          <p>
            Ifá para la vida reúne producción intelectual, patrimonio musical y
            orientación profesional y religiosa bajo la dirección del Dr. C. Enrique Orozco Rubio.
          </p>
        </div>

        <div className="offerings-grid">
          <article>
            <span>01</span><h3>Libros y refranes</h3>
            <p>Obras especializadas, introducciones públicas, muestras premium de 12 páginas y el refranero de los 256 Odù.</p>
            <div><a href="#libros">Ver libros</a><a href="#refranes">Explorar refranes</a></div>
          </article>
          <article>
            <span>02</span><h3>Rezos y cantos prácticos</h3>
            <p>Colección premium de rezos, cantos, oríkì y contenidos prácticos para rituales, clasificada para suscriptores activos.</p>
            <div><Link href="/rezos-y-cantos">Entrar a la colección premium</Link></div>
          </article>
          <article>
            <span>03</span><h3>Música</h3>
            <p>Cantos, producciones y discografía del autor, con acceso futuro desde las principales plataformas musicales.</p>
            <div><a href="#musica">Conocer el espacio musical</a></div>
          </article>
          <article>
            <span>04</span><h3>Artículos</h3>
            <p>Interpretaciones, ensayos y reflexiones sobre Ifá, Òrìṣà, cultura, psicología y sociedad.</p>
            <div><a href="#articulos">Leer artículos</a></div>
          </article>
          <article>
            <span>05</span><h3>Cursos</h3>
            <p>Formación especializada en Ifá, Òrìṣà, cantos, plantas, interpretación y conocimiento tradicional.</p>
            <div><a href="#cursos">Ver cursos y promociones</a></div>
          </article>
          <article>
            <span>06</span><h3>Consultas</h3>
            <p>Solicitud privada de orientación psicológica, social, cultural o religiosa, según la naturaleza de cada caso.</p>
            <div><a href={consultationHref} target="_blank" rel="noreferrer">Solicitar una consulta</a></div>
          </article>
          <article>
            <span>07</span><h3>Iniciaciones</h3>
            <p>Información responsable sobre procesos religiosos, requisitos, compromisos y valoración previa.</p>
            <div><a href={initiationHref} target="_blank" rel="noreferrer">Consultar sobre iniciaciones</a></div>
          </article>
          <article className="offering-wide">
            <span>08</span><h3>Biblioteca premium</h3>
            <p>Una colección en crecimiento de hasta 100 libros gratuitos para los seguidores con suscripción activa.</p>
            <div><a href="/biblioteca-premium">Entrar a la biblioteca</a></div>
          </article>
        </div>
      </section>

      <section className="premium-library-promo" id="biblioteca-premium">
        <div className="premium-library-copy">
          <p className="eyebrow">Nuevo beneficio para suscriptores</p>
          <h2>Una biblioteca para compartir conocimiento.</h2>
          <p>
            Los primeros 17 títulos ya están clasificados por autor y tema. Los archivos
            autorizados se habilitarán progresivamente para seguidores premium, con búsqueda
            dentro de un catálogo preparado para reunir cerca de 100 libros.
          </p>
          <a className="primary-button" href="/biblioteca-premium">Entrar a la biblioteca premium</a>
          <small>Las fichas en revisión no permiten descargar ni abrir el archivo completo.</small>
        </div>
        <div className="premium-library-stats" aria-label="Características de la biblioteca premium">
          <div><strong>17</strong><span>títulos ya clasificados</span></div>
          <div><strong>100</strong><span>capacidad prevista</span></div>
          <div><strong>Gratis</strong><span>con membresía activa</span></div>
          <div><strong>Ordenada</strong><span>búsqueda y categorías</span></div>
        </div>
      </section>

      <section className="music-section" id="musica">
        <div className="music-copy">
          <p className="eyebrow">MI MÚSICA — OLORUN-MUSIC</p>
          <h2>La tradición también<br />se estudia escuchando.</h2>
          <p>
            Escuche la discografía de OLORUN-MUSIC / IFAYEMI PRODUCTION en su plataforma
            preferida. Los botones conducen directamente a las páginas oficiales del artista.
          </p>
          <div className="music-platforms" aria-label="Escuchar OLORUN-MUSIC">
            <a className="music-platform spotify" href="https://open.spotify.com/artist/7FDcV2OBHQTcD9wKwr4B0B" target="_blank" rel="noreferrer" aria-label="Escuchar OLORUN-MUSIC en Spotify">
              <span className="platform-mark" aria-hidden="true">S</span>
              <span><strong>Spotify</strong><small>Escuchar</small></span>
            </a>
            <a className="music-platform apple-music" href="https://music.apple.com/artist/olorun-music/1851558173" target="_blank" rel="noreferrer" aria-label="Escuchar OLORUN-MUSIC en Apple Music">
              <span className="platform-mark" aria-hidden="true">A</span>
              <span><strong>Apple Music</strong><small>Escuchar</small></span>
            </a>
            <a className="music-platform amazon-music" href="https://music.amazon.com/artists/B0G1G3HH6S/olorun-music" target="_blank" rel="noreferrer" aria-label="Escuchar OLORUN-MUSIC en Amazon Music">
              <span className="platform-mark" aria-hidden="true">a</span>
              <span><strong>Amazon Music</strong><small>Escuchar</small></span>
            </a>
            <a className="music-platform shazam" href="https://www.shazam.com/artist/olorun-music/1851558173" target="_blank" rel="noreferrer" aria-label="Descubrir OLORUN-MUSIC en Shazam">
              <span className="platform-mark" aria-hidden="true">Z</span>
              <span><strong>Shazam</strong><small>Descubrir</small></span>
            </a>
            <a className="music-platform qobuz" href="https://www.qobuz.com/us-en/album/afrocubano-promax-olorun-music/t2m686bm1dlqc" target="_blank" rel="noreferrer" aria-label="Escuchar AFROCUBANO PROMAX de OLORUN-MUSIC en Qobuz">
              <span className="platform-mark" aria-hidden="true">Q</span>
              <span><strong>Qobuz</strong><small>Escuchar</small></span>
            </a>
          </div>
          <div className="music-catalogue" aria-label="Obras disponibles de OLORUN-MUSIC">
            <span>AFROCUBANO PROMAX</span>
            <span>FOLKLOR AFRO-CUBANO</span>
            <span>ORISHA UN POQUITO DE TO&apos;</span>
            <span>9 PATAKI IFÁ PARA MEDITAR</span>
            <span>Memoria Ancestral Africana</span>
            <span>OGBONI I · OGBONI II</span>
          </div>
        </div>
        <div className="music-player-card">
          <span>Ambiente de lectura</span>
          <h3>Paisaje sonoro discreto</h3>
          <p>
            El sonido se activa solamente cuando el visitante lo decide. Cuando se
            entregue el tema musical autorizado, sustituirá este ambiente sin modificar la página.
          </p>
          <button type="button" onClick={alternarAmbiente} aria-pressed={ambiente}>
            {ambiente ? "Detener ambiente" : "Activar ambiente"}
          </button>
          <small>La reproducción automática con sonido está limitada por los navegadores.</small>
        </div>
      </section>

      <section className="courses-section" id="cursos">
        <div className="courses-heading">
          <div>
            <p className="eyebrow">Servicio independiente · Cursos y formación</p>
            <h2>Conocimiento tradicional<br />explicado con profundidad.</h2>
          </div>
          <p>
            Este servicio reúne de manera independiente las propuestas formativas impartidas
            por el Dr. C. Enrique Orozco. Reproduzca cada presentación y solicite información
            directamente por WhatsApp.
          </p>
        </div>

        <div className="course-video-grid">
          <article className="course-card">
            <video
              controls
              playsInline
              preload="metadata"
              poster="/media/cursos/curso-osanyin-poster.jpg"
              onPlay={pausarAmbienteParaVideo}
            >
              <source src="/media/cursos/curso-osanyin.mp4" type="video/mp4" />
              Su navegador no permite reproducir este video.
            </video>
            <div className="course-card-copy">
              <span>Curso online · Video promocional</span>
              <h3>Curso de Òsányìn</h3>
              <p>Una presentación dedicada a Òsányìn y al conocimiento tradicional vinculado con las plantas.</p>
              <a href={osanyinCourseHref} target="_blank" rel="noreferrer">Solicitar información por WhatsApp</a>
            </div>
          </article>

          <article className="course-card">
            <video
              controls
              playsInline
              preload="metadata"
              poster="/media/cursos/cantos-orisa-poster.jpg"
              onPlay={pausarAmbienteParaVideo}
            >
              <source src="/media/cursos/cantos-orisa.mp4" type="video/mp4" />
              Su navegador no permite reproducir este video.
            </video>
            <div className="course-card-copy">
              <span>Curso online · Video promocional</span>
              <h3>Cantos a los Òrìṣà</h3>
              <p>Gramática, traducciones y toques para comprender lo que se canta y convertirse en un mejor intérprete.</p>
              <a href={songsCourseHref} target="_blank" rel="noreferrer">Solicitar información por WhatsApp</a>
            </div>
          </article>
        </div>

        <article className="course-poster-card">
          <figure>
            <img
              src="/media/cursos/fundamentos-psicohermeneutica-ifa.jpg"
              alt="Cartel del curso Fundamentos de la Psicohermenéutica de Ifá"
            />
          </figure>
          <div>
            <span>Curso destacado</span>
            <h3>Fundamentos de la Psicohermenéutica de Ifá</h3>
            <p>
              Comprender Ifá es comprender la vida; interpretarlo es transformar el destino.
              Una iniciación al conocimiento sagrado impartida por el Dr. C. Enrique Orozco — Ifáyemi.
            </p>
            <a href={psychohermeneuticsCourseHref} target="_blank" rel="noreferrer">Solicitar información por WhatsApp</a>
          </div>
        </article>
      </section>

      <BookStore />

      <section className="home-featured" aria-label="Reflexión destacada">
        <div className="home-featured-copy">
          <p className="eyebrow">Refrán del día</p>
          <h2>Una enseñanza breve puede abrir una reflexión profunda.</h2>
          <p>Comparta la lectura y continúe explorando el corpus completo organizado por Odù.</p>
          <a className="secondary-button" href="#refranes">Explorar el refranero</a>
        </div>
        <article className="daily-card">
          <img src="/oyeku-bika-lomi.png" alt="Dos grupos humanos representan la diferencia entre cantidad y vínculo verdadero" />
          <div className="daily-overlay" />
          <div className="daily-label">Refrán del día</div>
          <div className="daily-content">
            <p>ÒYÈKÚ BIKA LOMÍ</p>
            <h2>«Más vale muchos pocos que pocos muchos.»</h2>
            <button type="button" onClick={() => compartir(refranes[1])}>
              {copiado === refranes[1].odu ? "Enlace copiado" : "Compartir reflexión"}
            </button>
          </div>
        </article>
      </section>

      <OduCatalogue />

      <section className="articles-showcase" id="articulos">
        <div className="articles-showcase-heading">
          <div>
            <p className="eyebrow">Artículos y ensayos</p>
            <h2>Pensamiento para comprender<br />la tradición y el presente.</h2>
          </div>
          <div>
            <strong>{articleSummaries.length}</strong>
            <span>lecturas publicadas</span>
            <Link className="secondary-button" href="/articulos">Ver archivo completo</Link>
          </div>
        </div>
        <div className="articles-showcase-grid">
          {featuredArticles.map((article, index) => (
            <article key={article.slug}>
              <div className="article-card-number">{String(index + 1).padStart(2, "0")}</div>
              <span className="article-category">{article.category}</span>
              <h3>{article.title}</h3>
              <p>{article.excerpt}</p>
              <div>
                <span>{article.readingMinutes} min</span>
                <Link href={`/articulos/${article.slug}`}>Leer artículo →</Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="interpretation" id="lectura-destacada">
        <aside className="interpretation-title">
          <figure className="interpretation-image">
            <img
              src="/iwori-abogbe.png"
              alt="Un hombre permanece firme junto a las raíces de un árbol caído mientras el viento arrastra las hojas"
            />
          </figure>
          <p className="eyebrow">Lectura destacada</p>
          <h2>ÌWÒRÌ<br />ABOGBÈ</h2>
          <blockquote>«Las hojas del árbol caído, juguetes del viento son.»</blockquote>
          <p className="author">Dr. C. Enrique Orozco</p>
        </aside>
        <article className="reading">
          <p className="drop-cap">{interpretacion[0]}</p>
          {(lecturaCompleta ? interpretacion.slice(1) : interpretacion.slice(1, 3)).map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {lecturaCompleta && (
            <>
              <div className="reflection-question">
                <span>Para llevar a la vida</span>
                <strong>¿Esto lo he pensado realmente o solo lo estoy repitiendo?</strong>
              </div>
              <p className="sign-off">Your friend, as always.</p>
            </>
          )}
          <button className="reading-toggle" type="button" onClick={() => setLecturaCompleta((value) => !value)}>
            {lecturaCompleta ? "Cerrar lectura" : "Continuar leyendo"}
          </button>
        </article>
      </section>

      <section className="services" id="servicios">
        <div className="section-heading services-heading">
          <div>
            <p className="eyebrow">Servicios y orientación</p>
            <h2>Escuchar primero.<br />Orientar con responsabilidad.</h2>
          </div>
          <p>
            Las consultas y los procesos religiosos requieren comunicación directa,
            valoración del caso y claridad sobre sus alcances. La información inicial
            se solicita de forma privada por correo electrónico.
          </p>
        </div>
        <div className="services-grid">
          <article>
            <span>Consulta especializada</span>
            <h3>Orientación psicológica, social, cultural o religiosa</h3>
            <p>Un primer contacto para explicar el motivo de consulta, recibir información y acordar modalidad, disponibilidad y honorarios.</p>
            <a className="primary-button" href={consultationHref} target="_blank" rel="noreferrer">Solicitar una consulta</a>
          </article>
          <article>
            <span>Orientación religiosa</span>
            <h3>Información sobre iniciaciones</h3>
            <p>Explicación responsable de requisitos, compromisos y procesos. Ninguna iniciación se presenta como solución automática ni se indica sin valoración previa.</p>
            <a className="primary-button" href={initiationHref} target="_blank" rel="noreferrer">Consultar sobre iniciaciones</a>
          </article>
        </div>
      </section>

      <section className="author-profile" id="autor">
        <div className="author-visual">
          <figure>
            <img
              src="/enrique-orozco.jpeg"
              alt="Retrato del Dr. C. Enrique Orozco Rubio con vestimenta tradicional"
            />
          </figure>
          <div className="author-nameplate">
            <span>Autor y director del proyecto</span>
            <strong>Dr. C. Enrique Orozco Rubio</strong>
            <small>Montevideo, Uruguay</small>
          </div>
        </div>

        <div className="author-biography">
          <p className="eyebrow">Sobre el autor</p>
          <h2>Tradición, conocimiento<br />y compromiso social.</h2>
          <p className="author-introduction">
            Psicólogo, etnólogo y doctor en Ciencias Sociológicas, con más de dos
            décadas de trayectoria en la docencia universitaria, la investigación
            académica y la práctica religiosa de Ifá y Òrìṣà. Su labor integra los
            saberes tradicionales con enfoques contemporáneos de análisis cultural,
            psicológico y sociológico.
          </p>

          <div className="author-credentials" aria-label="Síntesis curricular">
            <article>
              <span>01</span>
              <div>
                <h3>Docencia e investigación</h3>
                <p>
                  Profesor en la Universidad de Oriente y en la Universidad de
                  Ciencias Médicas de Santiago de Cuba. Investigador adjunto de la
                  Casa del Caribe, dedicado al estudio de las religiones de matriz
                  africana y sus expresiones culturales.
                </p>
              </div>
            </article>
            <article>
              <span>02</span>
              <div>
                <h3>Experiencia religiosa</h3>
                <p>
                  Sacerdote de Ifá y Òrìṣà. Kábíyèsí Aare Ọba Ògbóni de Uruguay,
                  Otún Olúwo Ògbóni para Cuba y directivo internacional de la Unión
                  de Religiones Ancestrales.
                </p>
              </div>
            </article>
            <article>
              <span>03</span>
              <div>
                <h3>Proyección internacional</h3>
                <p>
                  Conferencista sobre religiones afroamericanas y espiritualidad
                  yorùbá, e integrante del claustro de la Licenciatura en Teología
                  Yoruba de CEDUC, México.
                </p>
              </div>
            </article>
          </div>

          <div className="selected-works">
            <span>Obras seleccionadas</span>
            <ul>
              <li><em>Ifá, médico del alma</em></li>
              <li><em>Voces sagradas. Cantos a los Òrìṣà de la tradición Lukumí</em></li>
              <li><em>256 refranes que conectan a Ifá con la sabiduría popular</em></li>
              <li><em>Psicohermenéutica de Ifá. Dice Ifá</em></li>
              <li><em>Ògbóni: tras las huellas de la historia</em></li>
            </ul>
          </div>

          <div className="author-actions">
            <a
              className="primary-button"
              href="/curriculum-enrique-orozco.jpeg"
              target="_blank"
              rel="noreferrer"
            >
              Ver currículum completo
            </a>
            <a className="secondary-button" href="#refranes">Explorar su obra</a>
          </div>

          <blockquote className="author-mission">
            «Mi misión es comprender, preservar y transmitir la sabiduría ancestral,
            construyendo el diálogo entre la tradición y la modernidad.»
          </blockquote>
        </div>
      </section>

      <footer>
        <div className="footer-brand">IFÁ PARA LA VIDA</div>
        <p>Libros, refranes, rezos, cantos, música, artículos y orientación del Dr. C. Enrique Orozco.</p>
        <a href="#inicio">Volver al inicio ↑</a>
      </footer>
    </main>
  );
}

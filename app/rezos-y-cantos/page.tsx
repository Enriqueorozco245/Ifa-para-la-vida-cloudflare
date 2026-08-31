import type { Metadata } from "next";
import Link from "next/link";
import RezosCantosCatalogue, { type CatalogueData } from "../RezosCantosCatalogue";
import SiteBrandLink from "../SiteBrandLink";
import ritualData from "../rezos-cantos-data.json";
import { chatGPTSignInPath, getChatGPTUser } from "../chatgpt-auth";
import { getMembership } from "../membership";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Rezos y cantos prácticos | Ifá para la vida",
  description:
    "Catálogo premium de rezos, cantos, oríkì y contenidos prácticos para rituales, organizado por categoría y palabra clave.",
  alternates: { canonical: "/rezos-y-cantos" },
  openGraph: {
    title: "Rezos y cantos prácticos | Ifá para la vida",
    description: "243 fichas para suscriptores premium, ordenadas por tema, tradición y uso ritual.",
    url: "/rezos-y-cantos",
    images: ["/og.png"],
  },
};

export default async function RezosYCantosPage() {
  const user = await getChatGPTUser();
  const membership = await getMembership(user?.email ?? null);
  const data = ritualData as CatalogueData;
  const signInHref = chatGPTSignInPath("/rezos-y-cantos");

  return (
    <main className="ritual-page">
      <header className="premium-library-header ritual-page-header">
        <SiteBrandLink />
        <Link className="premium-library-back" href="/">← Volver a la página principal</Link>
      </header>

      <section className="ritual-hero">
        <div className="ritual-hero-copy">
          <p className="eyebrow">Colección exclusiva para suscriptores</p>
          <h1>Rezos y cantos<br /><em>prácticos para rituales.</em></h1>
          <p>
            Una colección premium organizada como el refranero. Los suscriptores activos
            pueden buscar por palabra, filtrar por categoría y abrir cada ficha con su
            contenido completo y las traducciones incluidas en la fuente.
          </p>
          <div className="ritual-hero-badges">
            <span>Acceso premium</span>
            <span>Contenido completo</span>
            <span>Orden documental</span>
          </div>
        </div>
        <div className="ritual-hero-seal" aria-label="Ifá para la vida, colección premium">
          <img src="/ifa-para-la-vida-logo-colibri-hombro.png" alt="Logo de Ifá para la vida" />
          <strong>PREMIUM</strong>
          <span>Acceso incluido con la suscripción activa</span>
        </div>
      </section>

      <section className="ritual-catalogue-section">
        <div className="section-heading ritual-heading">
          <div>
            <p className="eyebrow">Archivo clasificado</p>
            <h2>Encuentre cada rezo<br />en el momento necesario.</h2>
          </div>
          <p>
            El material está distribuido en {data.categories.length} categorías y
            {" "}{data.entries.length} fichas, conservando la secuencia, las variantes,
            las notas y las traducciones del documento original.
          </p>
        </div>

        <div className="corpus-summary ritual-summary" aria-label="Resumen del catálogo">
          <div><strong>{data.entries.length}</strong><span>fichas premium</span></div>
          <div><strong>{data.categories.length}</strong><span>categorías</span></div>
          <div><strong>100%</strong><span>contenido para miembros</span></div>
        </div>

        {!membership.authenticated && (
          <section className="premium-access-card ritual-access-card locked">
            <span className="premium-access-icon" aria-hidden="true">◇</span>
            <div>
              <p className="eyebrow">Acceso reservado</p>
              <h2>Identifíquese para consultar la colección.</h2>
              <p>Los rezos y cantos prácticos están disponibles únicamente para seguidores premium con una sesión identificada.</p>
              <a className="primary-button" href={signInHref} target="_top">Ingresar con ChatGPT</a>
            </div>
          </section>
        )}

        {membership.authenticated && !membership.active && (
          <section className="premium-access-card ritual-access-card locked">
            <span className="premium-access-icon" aria-hidden="true">◇</span>
            <div>
              <p className="eyebrow">Suscripción necesaria</p>
              <h2>Active su membresía premium.</h2>
              <p>
                Su sesión está identificada como <strong>{membership.email}</strong>, pero todavía no posee una suscripción activa.
              </p>
              <Link className="primary-button" href="/#suscripcion">Ver planes de suscripción</Link>
            </div>
          </section>
        )}

        {membership.active && (
          <>
            <div className="premium-welcome ritual-welcome">
              <span>Acceso premium confirmado</span>
              <strong>{membership.email}</strong>
            </div>
            <aside className="ritual-care-note">
              <strong>Uso responsable</strong>
              <p>
                Este archivo documenta saberes culturales y religiosos. Las ceremonias,
                sacrificios y preparaciones tradicionales deben realizarse únicamente con la
                guía de personas autorizadas; los contenidos de salud no sustituyen atención médica.
              </p>
            </aside>
            <RezosCantosCatalogue data={data} />
          </>
        )}
      </section>

      <footer className="premium-library-footer">
        <div className="footer-brand">IFÁ PARA LA VIDA</div>
        <p>Rezos y cantos prácticos para seguidores premium.</p>
        <Link href="/">Página principal ↑</Link>
      </footer>
    </main>
  );
}

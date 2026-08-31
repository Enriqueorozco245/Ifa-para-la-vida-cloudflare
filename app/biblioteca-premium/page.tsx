import type { Metadata } from "next";
import Link from "next/link";
import SiteBrandLink from "../SiteBrandLink";
import PremiumLibraryCatalogue, { type PremiumLibraryBook } from "../PremiumLibraryCatalogue";
import { getChatGPTUser } from "../chatgpt-auth";
import { getMembership } from "../membership";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Biblioteca Premium | Ifá para la vida",
  description: "Biblioteca gratuita de libros seleccionados para suscriptores premium de Ifá para la vida.",
};

const premiumBooks: PremiumLibraryBook[] = [
  {
    slug: "tratado-enciclopedico-de-ifa",
    title: "Tratado enciclopédico de Ifá",
    author: "Compilación aportada por el Dr. C. Enrique Orozco",
    category: "Ifá",
    details: "13 tomos recibidos (1–12 y 16) · Español y textos en yorùbá",
    status: "Integración progresiva · Lectura todavía no habilitada",
    chapters: [
      "01 · Baba Ejiogbe",
      "02 · Ogbè Yeku",
      "03 · Ogbè Wori",
      "04 · Ogbè Di Kaka",
      "05 · Ogbè Irosun",
      "06 · Ogbè Ojuani",
      "07 · Ogbè Bara",
      "08 · Ogbè Kana",
      "09 · Ogbè Ogunda",
      "10 · Ogbè Sa",
      "11 · Ogbè Ika",
      "12 · Ogbè Oturupon",
      "16 · Ogbè Fun",
    ],
  },
  {
    slug: "original-major-odu-ifa-volumen-i",
    title: "The Original Major Odu Ifá — Volumen I",
    author: "Adedayo Ologundudu",
    category: "Ifá",
    year: "2008",
    details: "746 páginas · Inglés",
    status: "En revisión de derechos",
  },
  {
    slug: "original-major-odu-ifa-volumen-ii",
    title: "The Original Major Odu Ifá — Volumen II",
    author: "Adedayo Ologundudu",
    category: "Ifá",
    year: "2008",
    details: "538 páginas · Inglés",
    status: "En revisión de derechos",
  },
  {
    slug: "yoruba-medicine-buckley",
    title: "Yoruba Medicine",
    author: "Anthony D. Buckley",
    category: "Medicina",
    year: "1985",
    details: "Edición escaneada · Inglés",
    status: "En revisión de derechos",
  },
  {
    slug: "akose-ifa-ati-oogun",
    title: "Akose Ifá Ati Oogun",
    author: "Apena Fagbemijo Amosun Fakayode",
    category: "Medicina",
    year: "2019",
    details: "170 páginas · Inglés",
    status: "En revisión de derechos",
  },
  {
    slug: "fabulas-de-ifa",
    title: "Libro de las fábulas de Ifá",
    author: "Awo Abinjo Ifáyori Efúnlolá Aworeni",
    category: "Literatura",
    details: "225 páginas · Español",
    status: "Autoría y permiso por confirmar",
  },
  {
    slug: "osoosi",
    title: "Òsóòsì",
    author: "Ayo Salami (fuente probable)",
    category: "Òrìṣà",
    details: "60 páginas · Español",
    status: "Fuente y permiso por confirmar",
  },
  {
    slug: "omo-awo",
    title: "Omo Awo: El estudiante de Ifá",
    author: "E. Orozco y A. Escalona",
    category: "Ifá",
    year: "2005",
    details: "72 páginas · Español",
    status: "Pendiente autorización del coautor",
  },
  {
    slug: "ifa-llave-entendimiento-tomo-ii",
    title: "Ifá: La llave para su entendimiento — Tomo II",
    author: "Fasina Falade",
    category: "Ifá",
    details: "147 hojas · Copia incompleta",
    status: "En revisión de derechos",
  },
  {
    slug: "yoruba-religion-medicine-ibadan",
    title: "Yoruba Religion and Medicine in Ibadan",
    author: "George E. Simpson",
    category: "Antropología",
    year: "1980",
    details: "229 hojas escaneadas · Inglés",
    status: "En revisión de derechos",
  },
  {
    slug: "ori-suprema-divinidad",
    title: "Orí: La Suprema Divinidad",
    author: "Lanre Ola Ifa Okemuyiwa",
    category: "Òrìṣà",
    details: "106 páginas · Español",
    status: "En revisión de derechos",
  },
  {
    slug: "filosofia-de-un-awo-wande",
    title: "Filosofía de un Awo",
    author: "Wándé Abímbọ́lá",
    category: "Filosofía",
    year: "2007",
    details: "8 páginas · Español",
    status: "En revisión de derechos",
  },
  {
    slug: "ifa-reparara-mundo-roto",
    title: "Ifá reparará nuestro mundo roto",
    author: "Wándé Abímbọ́lá e Ivor Miller · Traducción de Jorge Carrión Díaz",
    category: "Antropología",
    year: "1997",
    details: "Documento Word · Español",
    status: "En revisión de derechos y traducción",
  },
  {
    slug: "iwapele-buen-caracter",
    title: "Iwápélé: El concepto del buen carácter en el cuerpo literario de Ifá",
    author: "Wándé Abímbọ́lá",
    category: "Ética",
    year: "1975",
    details: "3.400 palabras · Español",
    status: "En revisión de derechos",
  },
  {
    slug: "cuidando-ifa-divinidades",
    title: "Cuidando el Ifá de uno y otras divinidades",
    author: "Autor no identificado",
    category: "Ritual",
    details: "7 páginas · Español",
    status: "Autoría y permiso por confirmar",
  },
  {
    slug: "medicinas-rezos-afose-akose",
    title: "Medicinas y rezos: Àfòse, Ewé, Òògùn, Àkóse y otros",
    author: "Autor no identificado",
    category: "Medicina",
    details: "47 páginas · Español",
    status: "Autoría y permiso por confirmar",
  },
  {
    slug: "obi-siso",
    title: "Obí Siso",
    author: "Autor no identificado",
    category: "Ritual",
    details: "5 páginas · Español",
    status: "Autoría y permiso por confirmar",
  },
];

export default async function PremiumLibraryPage() {
  const user = await getChatGPTUser();
  const membership = await getMembership(user?.email ?? null);

  return (
    <main className="premium-library-page">
      <header className="premium-library-header">
        <SiteBrandLink subtitle="Biblioteca Premium" />
        <Link className="premium-library-back" href="/">Volver a la página principal</Link>
      </header>

      <section className="premium-library-hero">
        <div>
          <p className="eyebrow">Lectura incluida con la suscripción</p>
          <h1>Biblioteca Premium</h1>
          <p>
            Una colección privada y en crecimiento. Los primeros {premiumBooks.length} títulos ya están
            clasificados por autor y tema, dentro de una capacidad prevista de 100 libros.
          </p>
        </div>
        <div className="premium-library-seal" aria-label="Capacidad prevista de la biblioteca">
          <strong>{premiumBooks.length}</strong>
          <span>títulos clasificados</span>
        </div>
      </section>

      {!membership.authenticated && (
        <section className="premium-access-card locked">
          <span className="premium-access-icon" aria-hidden="true">◇</span>
          <div>
            <p className="eyebrow">Acceso reservado</p>
            <h2>Identifíquese para entrar.</h2>
            <p>La biblioteca completa está disponible únicamente para seguidores premium con una sesión identificada.</p>
            <a className="primary-button" href="/signin-with-chatgpt?return_to=%2Fbiblioteca-premium">Ingresar con ChatGPT</a>
          </div>
        </section>
      )}

      {membership.authenticated && !membership.active && (
        <section className="premium-access-card locked">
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
          <div className="premium-welcome">
            <span>Acceso premium confirmado</span>
            <strong>{membership.email}</strong>
          </div>
          <div className="premium-reading-rule" role="note">
            <strong>Biblioteca de solo lectura</strong>
            <span>Los libros se consultan dentro de la página. La descarga y la impresión están desactivadas.</span>
          </div>
          <PremiumLibraryCatalogue books={premiumBooks} />
        </>
      )}

      <section className="premium-library-policy">
        <strong>Biblioteca responsable</strong>
        <p>
          Los títulos en revisión aparecen como fichas de catálogo, sin descarga ni
          lectura completa. Cuando sean habilitados, se abrirán únicamente en el lector
          protegido de la página. Los archivos se publicarán solo cuando sean obras propias,
          publicaciones autorizadas por sus titulares o materiales de dominio público.
        </p>
      </section>

      <footer className="premium-library-footer">
        <div className="footer-brand">IFÁ PARA LA VIDA</div>
        <p>Biblioteca de conocimiento para seguidores premium.</p>
        <Link href="/">Página principal</Link>
      </footer>
    </main>
  );
}

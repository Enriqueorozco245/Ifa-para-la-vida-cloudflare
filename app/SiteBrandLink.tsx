import Link from "next/link";

type SiteBrandLinkProps = {
  subtitle?: string;
  className?: string;
};

export default function SiteBrandLink({
  subtitle = "Dr. C. Enrique Orozco Rubio",
  className = "",
}: SiteBrandLinkProps) {
  return (
    <Link
      className={`brand site-home-link ${className}`.trim()}
      href="/"
      aria-label="Volver a la página principal de Ifá para la vida"
      title="Volver a la página principal"
    >
      <img
        className="brand-mark"
        src="/ifa-para-la-vida-logo-colibri-hombro.png"
        alt="Logo de Ifá para la vida"
      />
      <span className="brand-copy">
        <strong>IFÁ PARA LA VIDA</strong>
        <small>{subtitle}</small>
      </span>
    </Link>
  );
}

import { redirect } from "next/navigation";
import Link from "next/link";
import AdminSubscribers from "../../AdminSubscribers";
import SiteBrandLink from "../../SiteBrandLink";
import { requireChatGPTUser } from "../../chatgpt-auth";
import { isOwnerEmail } from "../../membership";

export const dynamic = "force-dynamic";

export default async function SubscribersAdminPage() {
  const user = await requireChatGPTUser("/admin/suscriptores");
  if (!isOwnerEmail(user.email)) redirect("/");

  return (
    <main className="admin-page">
      <header className="admin-page-header">
        <SiteBrandLink subtitle="Administración privada" />
        <Link className="admin-back" href="/">Volver a la página principal</Link>
      </header>
      <p className="eyebrow">Administración privada</p>
      <h1>Suscriptores</h1>
      <p>Active el acceso con el mismo correo que la persona utiliza para identificarse en la página. Puede fijar una fecha de vencimiento o dejar la membresía sin vencimiento.</p>
      <AdminSubscribers />
    </main>
  );
}

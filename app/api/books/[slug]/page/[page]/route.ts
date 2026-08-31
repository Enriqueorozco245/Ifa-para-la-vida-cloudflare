import { NextResponse } from "next/server";
import { getChatGPTUser } from "../../../../../chatgpt-auth";
import { getMembership } from "../../../../../membership";

export const dynamic = "force-dynamic";

const READER_KEY = "2q/DGMpSZkK21Av/+Saw1WPo0mVf7cv2T4E2022aG+0=";

const bookPages: Record<string, { introduction: number; premium?: number }> = {
  "voces-sagradas": { introduction: 3, premium: 12 },
  "secretos-de-osun": { introduction: 2, premium: 12 },
  "256-refranes-tomo-i": { introduction: 3, premium: 12 },
  "256-refranes-tomo-ii": { introduction: 3, premium: 12 },
  "ogboni-huellas-historia": { introduction: 2, premium: 12 },
  "psicohermeneutica-ifa": { introduction: 3 },
};

function decodeBase64(value: string) {
  const binary = atob(value);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function decryptPage(encryptedBytes: Uint8Array) {
  if (encryptedBytes.byteLength <= 28) throw new Error("Página protegida inválida.");

  const nonce = encryptedBytes.slice(0, 12);
  const ciphertext = encryptedBytes.slice(12);
  const key = await crypto.subtle.importKey(
    "raw",
    decodeBase64(READER_KEY),
    "AES-GCM",
    false,
    ["decrypt"],
  );

  return crypto.subtle.decrypt(
    { name: "AES-GCM", iv: nonce, tagLength: 128 },
    key,
    ciphertext,
  );
}

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string; page: string }> },
) {
  const { slug, page: pageValue } = await context.params;
  const config = bookPages[slug];
  if (!config) return NextResponse.json({ error: "Libro no encontrado." }, { status: 404 });

  const edition = new URL(request.url).searchParams.get("edicion") === "premium"
    ? "premium"
    : "introduccion";
  const page = Number.parseInt(pageValue, 10);
  const pageLimit = edition === "premium" ? config.premium : config.introduction;

  if (!pageLimit || !Number.isInteger(page) || page < 1 || page > pageLimit) {
    return NextResponse.json({ error: "Página no encontrada." }, { status: 404 });
  }

  if (edition === "premium") {
    const user = await getChatGPTUser();
    if (!user) {
      return NextResponse.json({ error: "Inicie sesión para leer esta página." }, { status: 401 });
    }

    const membership = await getMembership(user.email);
    if (!membership.active) {
      return NextResponse.json({ error: "Se necesita una suscripción premium activa." }, { status: 403 });
    }
  }

  try {
    const { env } = await import("cloudflare:workers");
    const assetPath = edition === "premium"
      ? `/premium-pages/${slug}/${page}.jpg.enc`
      : `/reader-pages/${slug}/${page}.jpg.enc`;
    const assetResponse = await env.ASSETS.fetch(new Request(new URL(assetPath, request.url)));
    if (!assetResponse.ok) throw new Error("No se encontró la página protegida.");

    const bytes = new Uint8Array(await assetResponse.arrayBuffer());
    const image = await decryptPage(bytes);

    return new Response(image, {
      headers: {
        "Cache-Control": "private, no-store, max-age=0",
        "Content-Disposition": `inline; filename="${slug}-pagina-${page}.jpg"`,
        "Content-Type": "image/jpeg",
        "Cross-Origin-Resource-Policy": "same-origin",
        "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
        "X-Content-Type-Options": "nosniff",
        "X-Robots-Tag": "noindex, nofollow, noarchive",
      },
    });
  } catch (error) {
    console.error("Failed to open protected book page", error);
    return NextResponse.json({ error: "No fue posible abrir esta página." }, { status: 500 });
  }
}

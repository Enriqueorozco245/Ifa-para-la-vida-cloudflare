import { NextResponse } from "next/server";
import { getChatGPTUser } from "../../../chatgpt-auth";
import {
  deactivateSubscriber,
  isOwnerEmail,
  listSubscribers,
  saveSubscriber,
} from "../../../membership";

export const dynamic = "force-dynamic";

async function authorizeOwner() {
  const user = await getChatGPTUser();
  return Boolean(user && isOwnerEmail(user.email));
}

export async function GET() {
  if (!(await authorizeOwner())) return NextResponse.json({ error: "No autorizado." }, { status: 403 });
  return NextResponse.json({ subscribers: await listSubscribers() });
}

export async function POST(request: Request) {
  if (!(await authorizeOwner())) return NextResponse.json({ error: "No autorizado." }, { status: 403 });
  const body = (await request.json()) as { email?: string; expiresAt?: string | null };
  await saveSubscriber(body.email ?? "", body.expiresAt || null);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!(await authorizeOwner())) return NextResponse.json({ error: "No autorizado." }, { status: 403 });
  const body = (await request.json()) as { email?: string };
  await deactivateSubscriber(body.email ?? "");
  return NextResponse.json({ ok: true });
}

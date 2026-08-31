import { NextResponse } from "next/server";
import { getChatGPTUser } from "../../../../chatgpt-auth";
import { countActiveSubscribers, isOwnerEmail } from "../../../../membership";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getChatGPTUser();
  if (!user || !isOwnerEmail(user.email)) {
    return NextResponse.json({ error: "No autorizado." }, { status: 403 });
  }

  return NextResponse.json({ activeSubscribers: await countActiveSubscribers() });
}

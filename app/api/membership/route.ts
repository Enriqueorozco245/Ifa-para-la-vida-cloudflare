import { NextResponse } from "next/server";
import { getChatGPTUser } from "../../chatgpt-auth";
import { getMembership } from "../../membership";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getChatGPTUser();
  const membership = await getMembership(user?.email ?? null);
  return NextResponse.json({ ...membership, displayName: user?.displayName ?? null });
}

import { NextResponse } from "next/server";
import corpusData from "../../refranes.json";
import { getChatGPTUser } from "../../chatgpt-auth";
import { getMembership } from "../../membership";

export const dynamic = "force-dynamic";

type OduRecord = {
  orden: number;
  nombre: string;
  titulo: string;
  familia: string;
  esMeji: boolean;
  refranes: string[];
};

const corpus = corpusData as OduRecord[];

export async function GET() {
  const user = await getChatGPTUser();
  const membership = await getMembership(user?.email ?? null);
  const records = corpus.map((odu) => ({
    ...odu,
    totalRefranes: odu.refranes.length,
    refranes: membership.active ? odu.refranes : odu.refranes.slice(0, 2),
  }));

  return NextResponse.json({ records, membership });
}

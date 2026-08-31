import { NextResponse } from "next/server";
import corpusData from "../../../refranes.json";
import { getChatGPTUser } from "../../../chatgpt-auth";
import { getMembership } from "../../../membership";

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

export async function GET(
  _request: Request,
  context: { params: Promise<{ orden: string }> },
) {
  const { orden } = await context.params;
  const record = corpus.find((item) => item.orden === Number(orden));
  if (!record) return NextResponse.json({ error: "Odù no encontrado." }, { status: 404 });

  const user = await getChatGPTUser();
  const membership = await getMembership(user?.email ?? null);
  const refranes = membership.active ? record.refranes : record.refranes.slice(0, 2);

  return NextResponse.json({
    odu: { ...record, refranes, totalRefranes: record.refranes.length },
    membership,
  });
}

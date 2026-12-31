import { NextResponse } from "next/server";
import { buildApiState, readStore, writeStore } from "@/lib/store";

export async function POST(req: Request) {
  const body = (await req.json()) as { id: string; enabled: boolean };
  const store = readStore();
  const policy = store.policies.find((p) => p.id === body.id);
  if (!policy) {
    return NextResponse.json({ error: "Policy not found" }, { status: 404 });
  }
  policy.enabled = Boolean(body.enabled);
  writeStore(store);
  return NextResponse.json(buildApiState(store));
}

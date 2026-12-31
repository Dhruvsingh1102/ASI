import { NextResponse } from "next/server";
import { runNightShift } from "@/lib/agents";
import { buildApiState, readStore, writeStore } from "@/lib/store";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { count?: number };
  const store = readStore();
  const created = runNightShift(store, body.count ?? 4);
  writeStore(store);
  return NextResponse.json({ created, state: buildApiState(store) });
}

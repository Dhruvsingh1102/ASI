import { NextResponse } from "next/server";
import { buildApiState, readStore, writeStore } from "@/lib/store";

export async function POST(req: Request) {
  const body = (await req.json()) as { paused?: boolean };
  const store = readStore();
  store.globalPaused = Boolean(body.paused);
  writeStore(store);
  return NextResponse.json(buildApiState(store));
}

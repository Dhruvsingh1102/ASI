import { NextResponse } from "next/server";
import { buildApiState, readStore, writeStore } from "@/lib/store";
import type { AgentStatus } from "@/lib/types";

export async function POST(req: Request) {
  const body = (await req.json()) as { id: string; status?: AgentStatus; dailyBudget?: number };
  const store = readStore();
  const agent = store.agents.find((a) => a.id === body.id);
  if (!agent) {
    return NextResponse.json({ error: "Agent not found" }, { status: 404 });
  }
  if (body.status === "active" || body.status === "paused") {
    agent.status = body.status;
  }
  if (typeof body.dailyBudget === "number" && !Number.isNaN(body.dailyBudget)) {
    agent.dailyBudget = Math.max(0, body.dailyBudget);
  }
  writeStore(store);
  return NextResponse.json(buildApiState(store));
}

import { NextResponse } from "next/server";
import { buildApiState, readStore, writeStore } from "@/lib/store";

export async function POST(req: Request) {
  const body = (await req.json()) as { id: number; decision: "approve" | "reject" };
  const store = readStore();
  const action = store.actions.find((a) => a.id === Number(body.id));
  if (!action) {
    return NextResponse.json({ error: "Action not found" }, { status: 404 });
  }
  if (body.decision === "approve") {
    action.status = "approved";
    action.remediation = "Manually approved & executed by operator.";
    const agent = store.agents.find((a) => a.id === action.agentId);
    if (agent && action.estimatedCost > 0) {
      agent.spentToday = Math.round((agent.spentToday + action.estimatedCost) * 100) / 100;
    }
  } else {
    action.status = "rejected";
    action.remediation = "Rejected by operator & quarantined.";
  }
  writeStore(store);
  return NextResponse.json(buildApiState(store));
}

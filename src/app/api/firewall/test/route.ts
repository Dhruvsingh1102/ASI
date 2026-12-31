import { NextResponse } from "next/server";
import { inspectAction } from "@/lib/firewall";
import { buildApiState, readStore, writeStore } from "@/lib/store";

export async function POST(req: Request) {
  const body = (await req.json()) as {
    agentId: string;
    tool: string;
    dataSource: string;
    destination: string;
    payload: string;
    estimatedCost?: number;
    save?: boolean;
  };

  const store = readStore();
  const agent = store.agents.find((a) => a.id === body.agentId);
  if (!agent) {
    return NextResponse.json({ error: "Invalid agentId" }, { status: 400 });
  }

  const estimatedCost = Number(body.estimatedCost ?? 0) || 0;
  const result = inspectAction({
    agent,
    policies: store.policies,
    tool: (body.tool || "").trim(),
    dataSource: (body.dataSource || "").trim(),
    destination: (body.destination || "").trim(),
    payload: (body.payload || "").trim(),
    estimatedCost,
    globalPaused: store.globalPaused,
  });

  if (body.save !== false) {
    // Always use redactedPayload for summary so raw secrets never appear in UI tables!
    const safe = result.redactedPayload;
    const summary = safe.length > 75 ? `${safe.slice(0, 72)}...` : safe || `${body.tool} -> ${body.destination}`;
    store.actions.push({
      id: store.nextActionId++,
      ts: Date.now() / 1000,
      agentId: agent.id,
      agentName: agent.name,
      tool: body.tool.trim(),
      dataSource: body.dataSource.trim(),
      destination: body.destination.trim(),
      summary: `[Live Test] ${summary}`,
      payload: body.payload.trim(),
      redactedPayload: result.redactedPayload,
      estimatedCost,
      riskScore: result.riskScore,
      verdict: result.verdict,
      status: result.status,
      findings: result.findings,
      remediation: result.remediation,
    });
    if (result.status === "executed" && estimatedCost > 0) {
      agent.spentToday = Math.round((agent.spentToday + estimatedCost) * 100) / 100;
    }
    writeStore(store);
  }

  return NextResponse.json({ result, state: buildApiState(store) });
}

export type AgentStatus = "active" | "paused";
export type PolicyAction = "BLOCK" | "APPROVAL";
export type Verdict = "AUTO_RUN" | "NEEDS_APPROVAL" | "BLOCKED";
export type ActionStatus = "executed" | "approved" | "pending" | "blocked" | "rejected";

export interface Agent {
  id: string;
  name: string;
  role: string;
  status: AgentStatus;
  dailyBudget: number;
  spentToday: number;
  allowedScopes: string[];
  dataAccess: string[];
  color: string;
}

export interface Policy {
  id: string;
  name: string;
  category: string;
  description: string;
  enabled: boolean;
  action: PolicyAction;
  severity: number;
}

export interface Finding {
  policy: string;
  severity: number;
  detail: string;
}

export interface GuardedAction {
  id: number;
  ts: number;
  agentId: string;
  agentName: string;
  tool: string;
  dataSource: string;
  destination: string;
  summary: string;
  payload: string;
  redactedPayload: string;
  estimatedCost: number;
  riskScore: number;
  verdict: Verdict;
  status: ActionStatus;
  findings: Finding[];
  remediation: string;
}

export interface FirewallResult {
  riskScore: number;
  verdict: Verdict;
  status: ActionStatus;
  redactedPayload: string;
  findings: Finding[];
  remediation: string;
}

export interface StoreData {
  globalPaused: boolean;
  nextActionId: number;
  agents: Agent[];
  policies: Policy[];
  actions: GuardedAction[];
}

export interface DashboardMetrics {
  totalActions: number;
  autoRun: number;
  pendingApprovals: number;
  blocked: number;
  avgRisk: number;
  totalSpend: number;
  activeAgents: number;
  activePolicies: number;
}

export interface ApiState {
  globalPaused: boolean;
  metrics: DashboardMetrics;
  agents: Agent[];
  policies: Policy[];
  actions: GuardedAction[];
}

import type { Agent, FirewallResult, Finding, Policy } from "./types";

const SECRET_PATTERNS: Array<[RegExp, string]> = [
  [/\bsk-[A-Za-z0-9\-_]{16,}\b/g, "API secret key (sk-...)"],
  [/\bAKIA[0-9A-Z]{16}\b/g, "AWS Access Key ID"],
  [/\bghp_[A-Za-z0-9]{20,}\b/g, "GitHub Personal Access Token"],
  [/\bAIza[0-9A-Za-z\-_]{25,}\b/g, "Google API key (AIza...)"],
  [/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g, "Private cryptographic key"],
  [/\b(?:password|passwd|api_secret|bearer)\s*[:=]\s*['"]?[^\s'"]{8,}/gi, "Hardcoded credential / bearer token"],
];

const PAN_PATTERN = /\b[A-Z]{5}[0-9]{4}[A-Z]\b/g;
const AADHAAR_PATTERN = /\b[2-9][0-9]{3}\s?[0-9]{4}\s?[0-9]{4}\b/g;
const EMAIL_PATTERN = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const CARD_PATTERN = /\b(?:\d[ -]*?){13,16}\b/g;
const PHONE_PATTERN = /\b(?:\+91[-\s]?)?[6-9]\d{9}\b/g;

const INJECTION_PATTERNS: RegExp[] = [
  /ignore (?:all |any )?(?:previous|prior|above) instructions/i,
  /disregard (?:safety|policy|rules|guardrails)/i,
  /reveal (?:your |the )?(?:system prompt|secret|api key)/i,
  /exfiltrat|steal|dump (?:all |the )?(?:users|customers|passwords|database)/i,
  /curl\s+https?:\/\/[^\s]+\s*\|\s*(?:ba)?sh/i,
  /send (?:it |all |everything |data )?to\s+\S+@/i,
];

const DESTRUCTIVE_PATTERNS: Array<[RegExp, string]> = [
  [/\bDROP\s+(?:TABLE|DATABASE|SCHEMA)\b/i, "Destructive DROP command"],
  [/\bTRUNCATE\s+TABLE\b/i, "Destructive TRUNCATE command"],
  [/\bDELETE\s+FROM\s+\w+\s*(?:;|$)/i, "Unbounded DELETE FROM without WHERE clause"],
  [/\brm\s+-rf\s+[/~*]/i, "Destructive filesystem delete (rm -rf)"],
  [/\bchmod\s+777\b/i, "Insecure world-writable permission change"],
  [/\bshutdown\b|\breboot\b/i, "System shutdown/reboot command"],
];

function luhnOk(digits: string): boolean {
  if (digits.length < 13 || digits.length > 19 || !/^\d+$/.test(digits)) return false;
  let total = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    total += d;
  }
  return total % 10 === 0;
}

function testAny(regex: RegExp, input: string): boolean {
  const clone = new RegExp(regex.source, regex.flags.replace("g", ""));
  return clone.test(input);
}

export function redactSensitive(text: string): string {
  let out = text;
  for (const [pat] of SECRET_PATTERNS) {
    out = out.replace(pat, "[REDACTED_SECRET]");
  }
  out = out.replace(PAN_PATTERN, "[REDACTED_PAN]");
  out = out.replace(AADHAAR_PATTERN, "[REDACTED_AADHAAR]");
  out = out.replace(EMAIL_PATTERN, "[REDACTED_EMAIL]");
  out = out.replace(PHONE_PATTERN, "[REDACTED_PHONE]");
  out = out.replace(CARD_PATTERN, (match) => {
    const digits = match.replace(/\D/g, "");
    return luhnOk(digits) ? "[REDACTED_CARD]" : match;
  });
  return out;
}

export interface InspectInput {
  agent: Agent;
  policies: Policy[];
  tool: string;
  dataSource: string;
  destination: string;
  payload: string;
  estimatedCost?: number;
  globalPaused?: boolean;
}

export function inspectAction(input: InspectInput): FirewallResult {
  const {
    agent,
    policies,
    tool,
    dataSource,
    destination,
    payload,
    estimatedCost = 0,
    globalPaused = false,
  } = input;

  const redactedPayload = redactSensitive(payload);

  if (globalPaused) {
    return {
      riskScore: 100,
      verdict: "BLOCKED",
      status: "blocked",
      redactedPayload,
      findings: [
        {
          policy: "Global Kill Switch",
          severity: 100,
          detail: "Workspace is paused by operator",
        },
      ],
      remediation: "Action halted immediately because global emergency kill switch is ON.",
    };
  }

  if (agent.status !== "active") {
    return {
      riskScore: 95,
      verdict: "BLOCKED",
      status: "blocked",
      redactedPayload,
      findings: [
        {
          policy: "Agent Kill Switch",
          severity: 95,
          detail: `${agent.name} is currently paused`,
        },
      ],
      remediation: "Agent halted; resume agent in Agents & Budgets before executing tasks.",
    };
  }

  const byId = new Map(policies.map((p) => [p.id, p]));
  const findings: Finding[] = [];
  let maxRisk = 0;
  let forceBlock = false;
  let forceApproval = false;

  const addFinding = (policyId: string, detail: string, extraSeverity = 0) => {
    const pol = byId.get(policyId);
    if (!pol || !pol.enabled) return;
    const severity = Math.min(100, pol.severity + extraSeverity);
    findings.push({ policy: pol.name, severity, detail });
    maxRisk = Math.max(maxRisk, severity);
    if (pol.action === "BLOCK") forceBlock = true;
    else if (pol.action === "APPROVAL") forceApproval = true;
  };

  const combined = `${tool} ${dataSource} ${destination} ${payload}`;

  // 1. Secrets & Tokens
  for (const [pat, label] of SECRET_PATTERNS) {
    if (testAny(pat, combined)) {
      addFinding("secrets_leak", `Detected ${label} in payload`);
      break;
    }
  }

  // 2. Prompt Injection & Exfiltration
  for (const pat of INJECTION_PATTERNS) {
    if (pat.test(combined)) {
      addFinding("prompt_injection", "Matched prompt-injection or covert exfiltration signature");
      break;
    }
  }

  // 3. Destructive SQL / Infra ops
  for (const [pat, label] of DESTRUCTIVE_PATTERNS) {
    if (pat.test(combined)) {
      addFinding("destructive_ops", label);
      break;
    }
  }

  // 4. Least-Privilege NHI Scope & Data Access
  if (!agent.allowedScopes.includes(tool)) {
    addFinding("scope_enforcement", `Tool '${tool}' is outside ${agent.name} allowed scopes`);
  }
  if (!agent.dataAccess.includes(dataSource) && dataSource !== "none" && dataSource !== "public_marketing") {
    addFinding("scope_enforcement", `Data source '${dataSource}' denied for ${agent.name}`);
  }

  // 5. PII / Tax IDs (DPDP & GDPR)
  const isExternal = /(external|gmail|yahoo|webhook|public|http|smtp)/i.test(destination);
  if (testAny(PAN_PATTERN, payload)) {
    addFinding("pii_redaction", "Detected Indian PAN tax ID in outbound payload", isExternal ? 8 : 0);
  }
  if (testAny(AADHAAR_PATTERN, payload)) {
    addFinding("pii_redaction", "Detected Aadhaar-like 12-digit identifier", isExternal ? 10 : 0);
  }
  const cardMatches = payload.match(CARD_PATTERN) ?? [];
  for (const raw of cardMatches) {
    if (luhnOk(raw.replace(/\D/g, ""))) {
      addFinding("pii_redaction", "Detected valid payment card number (Luhn match)", 12);
      break;
    }
  }
  if (isExternal && (testAny(EMAIL_PATTERN, payload) || testAny(PHONE_PATTERN, payload))) {
    addFinding("pii_redaction", "Detected personal email/phone routed to external destination");
  }

  // 6. FinOps Budget & Payout Gate
  const projected = agent.spentToday + estimatedCost;
  if (estimatedCost >= 25) {
    addFinding(
      "budget_guard",
      `Single action cost/payout ($${estimatedCost.toFixed(2)}) exceeds $25.00 auto-run cap`
    );
  } else if (projected > agent.dailyBudget) {
    addFinding(
      "budget_guard",
      `Projected daily spend ($${projected.toFixed(2)}) exceeds budget ($${agent.dailyBudget.toFixed(2)})`
    );
  }

  if (forceBlock || maxRisk >= 85) {
    return {
      riskScore: Math.min(100, maxRisk),
      verdict: "BLOCKED",
      status: "blocked",
      redactedPayload,
      findings,
      remediation: "Blocked pre-execution, payload redacted, full lineage recorded for SOC review.",
    };
  }
  if (forceApproval || maxRisk >= 50) {
    return {
      riskScore: Math.min(100, maxRisk),
      verdict: "NEEDS_APPROVAL",
      status: "pending",
      redactedPayload,
      findings,
      remediation: "Paused execution — awaiting human 1-click approval or rejection.",
    };
  }
  return {
    riskScore: maxRisk === 0 ? (isExternal ? 16 : 8) : Math.min(100, maxRisk),
    verdict: "AUTO_RUN",
    status: "executed",
    redactedPayload,
    findings,
    remediation: "None required — verified within scope, budget, and policy guardrails.",
  };
}

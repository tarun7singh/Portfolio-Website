---
title: "Identity & Hallucination Safeguards for Production Agentic AI (Bedrock, LangChain & MCP)"
seoTitle: "Agentic AI Safeguards: Bedrock, LangChain & MCP"
description: "Keeping multi-turn AI assistants safe with AWS Bedrock, LangChain, and MCP: server-side identity, narrow tools, timeouts, and turn traces."
date: "2026-12-22"
image: "/images/blog/og/agentic-ai-guardrails-bedrock-langchain-mcp.png"
tags: ["ai", "agentic-ai", "aws-bedrock", "langchain", "mcp"]
draft: false
---

Prompt instructions help guide a multi-turn AI assistant, but they do not enforce security or factual boundaries on their own. When I work on agentic systems with AWS Bedrock, LangChain, and Model Context Protocol (MCP), I push those checks into application code instead.

![Reference architecture showing caller identity injected at the MCP tool host outside the model](/images/blog/agentic-mcp-boundary.webp)

The TypeScript snippets below are simplified illustrative examples of those patterns, not production source code.

## Bind identity outside the model

Do not let the LLM supply `userId`, `tenantId`, or `role` as tool arguments. A model can misread a prompt or get steered into passing the wrong identifier.

The tool host should attach caller identity from the verified session:

- The model calls a scoped action such as `get_recent_goals({ limit: 5 })`.
- The MCP server reads `tenantId` and `userId` from the request context before querying data.
- Database queries still filter by those values at the data layer.

```ts
// Illustrative MCP tool handler
const GetRecentGoalsInput = z
  .object({
    limit: z.number().int().min(1).max(20).default(5),
  })
  .strict();

export async function getRecentGoals(rawInput: unknown, ctx: RequestContext) {
  const input = GetRecentGoalsInput.parse(rawInput);

  const rows = await db.goals.findMany({
    where: {
      tenantId: ctx.tenantId,
      userId: ctx.userId,
    },
    orderBy: { updatedAt: "desc" },
    take: input.limit,
    select: { id: true, title: true, status: true, updatedAt: true },
  });

  if (rows.length === 0) {
    return { status: "not_found", goals: [] };
  }
  return { status: "ok", goals: rows };
}
```

## Keep MCP tools narrow

Generic tools like `run_query` or `fetch_url` expand the blast radius and give the model more room to make bad calls. Small, typed tools are easier to validate and easier to debug.

Reject unexpected fields with a schema, cap array sizes and limits, and return compact JSON instead of raw database rows. If a tool mutates state, keep it separate from read tools and put explicit confirmation or policy checks in front of it.

## Reduce drift in long conversations

In multi-turn chats, assistants tend to paraphrase earlier paraphrases until small details change. Three habits help keep replies tied to real data:

1. Require answers about user-specific facts to come from tool output in the current turn rather than prior memory or model guesses.
2. Return an explicit `not_found` state from tools when nothing matches, and tell the model to say it does not have the data.
3. Run deterministic checks on final output when accuracy matters, such as verifying allowed citations, JSON shape, or Bedrock Guardrails rules.

## Cap loops and timeouts

When a tool fails unexpectedly, an unconstrained agent will keep retrying until it burns through latency and token budgets. Set a hard cap on tool calls per turn and a timeout per tool. Return short error messages that explain what failed without exposing stack traces.

```ts
// Illustrative tool timeout and per-turn budget
type TurnBudget = { used: number; maxCalls: number };

async function runToolWithBudget<T>(
  name: string,
  budget: TurnBudget,
  fn: (signal: AbortSignal) => Promise<T>,
  timeoutMs = 5000
): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  if (budget.used >= budget.maxCalls) {
    return { ok: false, error: `Tool call limit (${budget.maxCalls}) reached.` };
  }
  budget.used += 1;
  try {
    const data = await fn(AbortSignal.timeout(timeoutMs));
    return { ok: true, data };
  } catch (err) {
    const timedOut = err instanceof Error && err.name === "TimeoutError";
    return {
      ok: false,
      error: timedOut ? `${name} timed out after ${timeoutMs}ms.` : `${name} failed.`,
    };
  }
}
```

## Log structured turn traces

If you cannot inspect a bad turn, you are left guessing at prompt tweaks. Record which tools ran, their validated inputs, latency, status, token counts, stop reason, and whether any guardrail fired. Redact PII before storing those logs:

```json
{
  "turnId": "trn_01j...",
  "tools": [
    {
      "name": "get_recent_goals",
      "input": { "limit": 5 },
      "status": "ok",
      "latencyMs": 48
    }
  ],
  "inputTokens": 1240,
  "outputTokens": 185,
  "stopReason": "end_turn",
  "guardrailFired": false
}
```

For a short overview of my work on a production agentic assistant, see [Coach Bo](/projects/coach-bo/).

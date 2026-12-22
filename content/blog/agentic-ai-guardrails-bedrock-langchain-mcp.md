---
title: "Identity & Hallucination Safeguards for Production Agentic AI (Bedrock, LangChain & MCP)"
description: "Practical architectural guardrails for multi-turn agentic AI systems using AWS Bedrock, LangChain, and Model Context Protocol (MCP)—focused on identity boundaries, tool contracts, and grounding."
date: "2026-12-22"
tags: ["ai", "agentic-ai", "aws-bedrock", "langchain", "mcp"]
draft: false
---

Demos of multi-turn AI agents are easy to build. Shipping one to real users—where a hallucinated claim, a leaked cross-tenant record, or a rogue tool call actually matters—requires treating guardrails as **architecture**, not just an extra line in the system prompt.

Here are the general patterns I rely on when designing production agentic systems with **AWS Bedrock**, **LangChain**, and **Model Context Protocol (MCP)**.

## 1. Never Let the Model Choose Its Own Identity

The single most dangerous mistake in agentic apps is trusting the LLM to pass `userId`, `tenantId`, or `role` as tool arguments. Prompts can be steered, misinterpreted, or bypassed.

Instead, inject identity and authorization scope **server-side** outside the model's control:

- The model requests a logical action (e.g., `get_recent_goals({ limit: 5 })`).
- The MCP tool host binds the authenticated caller's `tenantId` and `userId` from the verified session context before executing the query.
- Enforce row-level scoping at the data layer so even a buggy tool handler cannot cross boundaries.

## 2. Narrow, Schema-Validated MCP Tool Contracts

Wide, multipurpose tools (`run_query`, `fetch_url`) increase both attack surface and hallucination rates. Prefer small, typed, purpose-built tools:

- Validate inputs strictly with schemas (reject unexpected fields, bound array/limit sizes, allow-list enums).
- Return structured, compact payloads—don't dump raw 50 KB database rows into context and hope the model extracts the right field.
- Separate **read tools** from **side-effect tools**, and require explicit confirmation or policy checks before mutating state.

## 3. Ground Claims Against Retrieved Context

Multi-turn assistants drift over long conversations—paraphrasing a previous paraphrase until facts quietly change. Reduce drift with three concrete layers:

1. **Source-first prompting:** require answers about user-specific or policy-specific facts to come from tool outputs retrieved in the current turn (or explicit verified context), not model priors.
2. **Clear refusal paths:** explicitly instruct the model—and expose structured `"not_found"` tool states—so saying *"I don't have that information"* is cheaper than guessing.
3. **Output validation where stakes are high:** check critical invariants (allowed citations, JSON structure, forbidden PII/policy patterns, or Bedrock Guardrails checks) before returning the final response.

## 4. Bound Loops, Latency, and Failure Modes

Agentic workflows fail in expensive ways when a tool returns an unexpected error:

- Cap maximum tool-call iterations per user turn.
- Set explicit per-tool timeouts and return concise, actionable error messages the model can safely communicate instead of raw stack traces.
- Keep fallback responses predictable when upstream model or MCP calls degrade.

## 5. Make Every Turn Debuggable

You can't fix hallucinations you can't inspect. Log structured turn traces (with PII redacted as required):

- Which tools were invoked, with what validated arguments, and their latency/status.
- What guardrail rule triggered (if a response was blocked, rewritten, or escalated).
- Token usage and stop reason per turn.

## Takeaway

Prompts set intent; **architecture enforces guarantees**. Binding identity server-side, keeping MCP tools narrow, giving the model explicit `"not_found"` states, and tracing every turn turn an interesting AI prototype into a system teams can safely run in production.

*(For a high-level overview of my work on a production agentic assistant, see [Coach Bo](/projects/coach-bo/).)*

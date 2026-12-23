---
title: "Identity & Hallucination Safeguards for Production Agentic AI (Bedrock, LangChain & MCP)"
description: "Design notes on keeping multi-turn AI assistants safe in production with AWS Bedrock, LangChain, and Model Context Protocol (MCP): server-side identity, narrow tools, and clear refusal paths."
date: "2026-12-22"
tags: ["ai", "agentic-ai", "aws-bedrock", "langchain", "mcp"]
draft: false
---

Prompt instructions help guide a multi-turn AI assistant, but they do not enforce security or factual boundaries on their own. When I work on agentic systems with AWS Bedrock, LangChain, and Model Context Protocol (MCP), I push those checks into application code instead.

## Bind identity outside the model

Do not let the LLM supply `userId`, `tenantId`, or `role` as tool arguments. A model can misread a prompt or get steered into passing the wrong identifier.

The tool host should attach caller identity from the verified session:

- The model calls a scoped action such as `get_recent_goals({ limit: 5 })`.
- The MCP server reads `tenantId` and `userId` from the request context before querying data.
- Database queries still filter by those values at the data layer.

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

## Log structured turn traces

If you cannot inspect a bad turn, you are left guessing at prompt tweaks. Record which tools ran, their validated inputs, latency, status, token counts, stop reason, and whether any guardrail fired. Redact PII before storing those logs.

For a short overview of my work on a production agentic assistant, see [Coach Bo](/projects/coach-bo/).

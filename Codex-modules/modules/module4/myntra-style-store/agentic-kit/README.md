---
id: KIT-MODULE4-AGENTIC
title: Module4 Agentic Kit
version: 1.0.0
owner: Agentic AI Enablement Team
last_reviewed: 2026-04-18
review_cadence: quarterly
domains:
  - ecommerce
  - telecom
  - finance-banking
tech_scope:
  - react
  - angular
  - nodejs
  - python
  - vue-nuxt
  - postgresql
  - nosql-mongodb
  - sqlite
  - jest
---

# Module4 Agentic Kit

This kit is a reusable operating package for a senior Tech Lead + senior developer workflow.

## What is included

- `agents/`: one senior role definition with mission, ownership model, escalation model, and domain playbooks.
- `skills/`: nine detailed skill guides for frontend, backend, database, and testing execution.
- `rules/`: enforceable engineering, quality, security/compliance, and domain rules.
- `workflows/`: six end-to-end delivery workflows and one orchestration manifest.

## How to use

1. Select a workflow from `workflows/` based on the task type.
2. Load required skills from the workflow's `Skill mapping` section.
3. Apply all rule checkpoints listed in the workflow before completion.
4. Produce the artifacts listed in the workflow `Artifacts produced` section.

## Conventions

- Skill IDs use `SKILL-*`.
- Rule IDs use `RULE-*`.
- Workflow IDs use `WF-*`.
- All Markdown artifacts include standard metadata with ownership and review cadence.

## Reliability notes

- Treat this kit as a living artifact and review at least quarterly.
- Validate framework/library versions against official docs before implementation.
- Use official vendor references in each skill/rule file instead of third-party summaries.


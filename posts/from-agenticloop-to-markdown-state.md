---
title: From AgenticLoop to a few Markdown files
date: 2026-12-01
kind: written
status: published
summary: How my rules for coding agents shrank as the models got better, and the one thing I kept.
project: AgenticLoop
---

In mid-2026 I wrote [AgenticLoop](https://github.com/TentacioPro/AgenticLoop), a set of rules for running coding agents. Every task went through the same loop: read the spec and the saved state, write a failing test, make it pass with the smallest change, run the whole gate, record the decision, update the state. Specs, state files and decision records all lived in the repository, so the next session (or the next agent) could pick up from the repo instead of from chat history.

It worked, and it was heavy. A one-line fix still walked six steps and touched three files.

## What changed

The models got better at holding a task in their head. The ceremony that protected me from a forgetful agent started costing more than it saved. So I cut it down to a few Markdown files per project:

- **Context:** where the project stands right now, kept short.
- **Tasks:** what is open.
- **Log:** one line per finished piece of work, never rewritten.
- **Verify:** every claim of “done”, with the command that proved it.

A small skill archives and rewrites the first two after each verified task, so they never grow into a second codebase.

## The one thing I kept

Evidence before “done”. That habit has changed real decisions: in my own saved-link search tool, the verification record showed plain keyword search beating the hybrid search on hard queries, so I kept the simpler option.

## The newest piece

On my voice-agent project each Markdown file now opens with a small header: an id, a version and a SHA-256 hash of its content. A new session reads the headers first and checks the hash, so it knows it is reading the current version before it acts. It also means I can switch between Claude Code, Codex, Antigravity and Kiro without re-explaining anything; they all read the same files.

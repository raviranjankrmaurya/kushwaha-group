# docs/AGENTS.md

## Purpose
The written record of this platform: requirements, architecture, schema, API, security,
operations, decisions and status.

## Rules

1. A code change that alters behaviour, setup, schema or API updates the matching document
   **in the same commit**. A stale doc is a bug.
2. `PROJECT_STATUS.md` is the single source of truth for what works. Update it in the same
   commit as the change, and never describe an unbuilt feature as built.
3. Every irreversible or surprising technical choice gets an entry in `DECISIONS.md` with
   date, choice, alternatives and consequence. Numbered, newest last.
4. Requirements go in `SRS.md`; the implementation state does not. Do not mix them.
5. `KNOWN_ISSUES.md` lists real gaps. Do not delete an entry; mark it resolved with a date
   and the commit that fixed it.

## File map

| File | Answers |
|---|---|
| `SRS.md` | What the business needs |
| `ARCHITECTURE.md` | How the pieces fit, and why |
| `DATABASE.md` | Tables, constraints, migrations, read models |
| `API.md` | Endpoints, error format, status transitions |
| `SECURITY.md` | Threat model, secrets, authorisation, launch checklist |
| `DECISIONS.md` | Why a choice was made |
| `ROADMAP.md` | Phase state and the next five tasks |
| `PROJECT_STATUS.md` | Verified / unverified / incomplete / blocked |
| `KNOWN_ISSUES.md` | Real defects and gaps |
| `AGENT_HANDOFF.md` | What the last agent did, what to do first |
| `TESTING.md` | What runs, what does not |
| `DEPLOYMENT.md` | Environments, containers, backups, go-live |
| `CMS_GUIDE.md`, `ADMIN_GUIDE.md` | Written for the owner, not for developers |
| `AI_SYSTEM.md` | Design of the assistant (not implemented) |
| `RUST_SERVICES.md` | Crate responsibilities and contracts |

## Status
Current. Last verified 2026-12-07.

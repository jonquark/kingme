# KingMe

Monarchs of England spaced-repetition quiz app. First software project of 2027, and the prototype for the personalised French phrase app (same spaced-repetition engine and backend stack, separate codebases).

## Concept

- Learn the monarchs starting from **Alfred the Great** (Wessex), then of England, then of the UK.
- Inspired by the Horrible Histories "Monarchs' Song" and traditional mnemonic verses.
- Web/PWA frontend.

## Requirements summary

- **Tested on, per monarch**: born date, died date, reign dates, and royal house.
- **Fact corpus**: sometimes when tested on a monarch, show a curated fact about them.
- **Users**: Jon first (single user), but design the schema so multiple users (e.g. his son, History GCSE) can be added later without migration pain.
- **Infrastructure**: shared PostgreSQL instance with wsw and the French app, hosted on Clever Cloud, separate schema per app.

## Build plan

### Phase 1: core quiz (walking skeleton)
1. Monarch data model: name, royal house, born/died/reigned dates, curated fact corpus.
2. Basic quiz screen: question types (dates, royal house); sometimes show a fact.
3. Plain review first: get the quiz loop working **without** any scheduling.

### Phase 2: spaced repetition
4. Add the **FSRS** scheduler (same algorithm family as the French app), built to be reusable.
5. Minimal streak/session stats: enough to see it working, no gamification yet.

### Phase 3: deployment
6. Deploy to shared PostgreSQL on Clever Cloud, separate schema per app.
7. User accounts: start single-user, multi-user-ready schema.

## Open questions

- Source of the fact corpus; offline/PWA needs for KingMe specifically.
- Whether to seed the monarch dataset via an AI-assisted curation session.

## Getting started on your laptop

Repo layout:

```
kingme/
  README.md
  data/monarchs.json <- the closed monarch dataset (seed source of truth)
  web/               <- PWA frontend (served by the backend)
  server/            <- Rust (axum) + PostgreSQL backend
    schema.sql       <- applied to schema `kingme` on the shared instance
    dev-db.sh        <- local throwaway Postgres cluster for development
```

Run it:

```sh
server/dev-db.sh                 # start local Postgres on port 5433, apply schema
cd server && cargo run           # serves web/ + API on http://127.0.0.1:8080
```

API (single user "jon" for now; schema is multi-user-ready):

- `GET /api/monarchs` — full monarch dataset (seeded from `data/monarchs.json` on startup)
- `GET /api/reviews` — per-monarch review state (reps/lapses/due/scheduler_state)
- `POST /api/reviews` — `{monarch_id, question_type, correct}`; upserts review state

Phase 1 milestone done: the quiz loop runs end-to-end against the database-backed
monarch list and persists every graded answer. FSRS scheduling is Phase 2.

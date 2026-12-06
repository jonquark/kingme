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

Suggested repo layout for Phase 1:

```
kingme/
  README.md          <- rename or replace this file
  data/monarchs.json <- the closed monarch dataset (seed here)
  web/               <- PWA frontend
  server/            <- backend (shared stack: Rust? match wsw + French app)
```

First milestone: quiz loop works end-to-end against a hardcoded monarch list, no scheduling, no deployment.

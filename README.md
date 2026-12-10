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



# Notes on deploying to clever Cloud using WebUI
Create a new application... if the link to existing repo isn't there, go to your profile and unlink and relink.

Choose the repo and say rust.... 
For size XS seems to work  - nano seems to hang.... so it'll be expensive to have many of these...
But according to the docs you can use a different size for the build and run:
https://www.clever.cloud/developers/doc/manage/#dedicated-build-instance
```
clever scale --flavor nano --build-flavor M
```

For location choose Roubaix France (not Roubasix HDS)
then try and stop any deploys in progress as it won't work yet.
Go to the environment variables tab and set:

```
CC_APP_FOLDER=server
KINGME_API_TOKEN = (the output of  openssl rand -hex 32)
```

In the "service dependencies" link to the abroo database.

Once uyou have the env vars and the link to the DB you can try and start

If when you try to deploy you see:
```
[ERROR] You provided invalid application data
```
Then the onlysolution I've found is to delete the app and recreate.

# Notes on deploying to clever Cloud using clever cli:
```
clever create --type rust kingme --github jonquark/kingme --region rbx
#Should be able to have different sizes for build and run:
#clever scale --flavor nano --build-flavor M #M  = medium but you can't use the long name
#Doesn't seem to work so whilst dev, seems to build:
clever scale --flavor S  --build-flavor M
clever env set CC_APP_FOLDER "server"
clever env set KINGME_API_TOKEN "$(openssl rand -hex 32)"
clever service link-addon abroo-firsttestdb 
clever status
clever rebuild
```

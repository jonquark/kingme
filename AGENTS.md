# KingMe - agent context

KingMe is a Monarchs of England spaced-repetition quiz app (web/PWA), the first 2027 project and the prototype for a personalised French phrase app (same spaced-repetition approach and backend stack).

Read [docs/decisions.md](docs/decisions.md) before making changes: it records the agreed product and art-direction decisions, including the cartoon-brand / real-portrait-reward rule for monarch imagery and the licensing constraints for portraits.

Key constraints in one line: monarch scope starts at Alfred the Great; frontend is a web/PWA; spaced repetition via FSRS; PostgreSQL on Clever Cloud in its own schema (shared instance with wsw and the French app).

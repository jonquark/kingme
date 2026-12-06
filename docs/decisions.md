# KingMe: decisions log

Decisions agreed December 2026 (recorded from the planning chat; full notes also live in Vibe Knowledge under the KingMe topic).

## Product

- **Scope**: monarchs starting at Alfred the Great (Wessex), then of England, then of the UK. Not England-only.
- **What users are tested on**: for each monarch, dates born / died / reigned, and royal house. Sometimes show a fact from a pre-curated fact corpus.
- **Users**: Jon, and possibly his son (History GCSE).
- **Frontend**: web/PWA (same platform-independent direction as the French app).
- **Spaced repetition**: FSRS scheduler, shared with the French app (Phase 2 of the build plan).
- **Infrastructure**: shared PostgreSQL instance on Clever Cloud, separate schema per app (shared with wsw and the French app).

## Art direction (decided this chat)

**Cartoon is the brand, real image is the reward.**

- Every monarch gets a cartoony storybook avatar used throughout the quiz flow.
- The real painting or photograph appears only on the fact card after answering, framed as "the real portrait". The constant cartoon layer makes the real image a bonus reveal, not a clash.
- **Chosen style**: whimsical children's storybook illustration - soft pastel palette, delicate hand-drawn linework, warm friendly expressions, white background, bust portraits.
- **Style rules**: same palette/linework for all ~40+ monarchs; recognisability via costume plus one iconic prop per monarch (crown, ruff, sceptre, book, handbag).
- **Reference set** (style proofs, generated Dec 2026): Alfred the Great (circlet + illuminated book), Henry VIII (flat cap + feather, red/gold doublet), George III (powdered wig, blue coat, sceptre), Elizabeth I (orange ringlets, white ruff, crimson gown), Victoria (small crown, black dress, lace), Elizabeth II (grey curls, tiara, pastel suit + handbag).
- **Victoria seam**: first photographed monarch (from 1839); if real images are ever shown more prominently, signpost the illustrated-to-photographic shift at Victoria rather than mixing abruptly.

## Licensing rules for real portraits

- Portrait **paintings** up to the George V era are overwhelmingly public domain; faithful reproductions on Wikimedia Commons are reusable (check each file page).
- **Photographs**: photographer usually holds copyright. UK Crown copyright on published official works expires 50 years after publication (pre-1976 published photos generally clear). Recent photos of Elizabeth II / Charles III are mostly still in copyright; Royal Arms, crowns and royal insignia are separately protected and must not be used. Check each photo's licence on its Commons file page. Not legal advice.
- Generated AI imagery of the current/very recent Royal Family is moderated/blocked, so licensed real portraits are the only option for modern monarchs; cartoons carry the app for everyone up to George VI.

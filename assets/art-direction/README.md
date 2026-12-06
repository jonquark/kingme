# Art-direction reference images

AI-generated style proofs and reference monarch avatars for KingMe (generated December 2026). See [docs/decisions.md](../../docs/decisions.md) for the art-direction decision (storybook cartoon as brand, real portrait as reward).

The image files here are base64-encoded (.b64) because the tools used to add them only accept text content. To materialise the actual JPEGs, run from this directory:

    for f in */*.b64; do base64 -d "$f" > "${f%.b64}"; done

Then commit the resulting .jpg files and delete the .b64 files.

## style-options/

- style-1-cheeky-history-king.jpg - Horrible Histories-style Tudor king (explored, not chosen)
- style-2-storybook-queen.jpg - whimsical storybook queen (CHOSEN style)
- style-3-flat-vector-king.jpg - flat vector app-avatar king (explored, not chosen)
- style-4-sticker-queen.jpg - kawaii sticker-style queen (explored, not chosen)

## reference-monarchs/

Style proofs of the chosen storybook direction, one iconic prop per monarch:

- alfred-the-great.jpg - circlet + illuminated book
- henry-viii.jpg - flat cap + feather, red/gold doublet
- george-iii.jpg - powdered wig, blue coat, sceptre
- elizabeth-i.jpg - orange ringlets, white ruff, crimson gown
- victoria.jpg - small crown, black dress, lace
- elizabeth-ii.jpg - grey curls, tiara, pastel suit + handbag (generated as a generic elderly storybook queen; depicting recent royals by name is moderated)
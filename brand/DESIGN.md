# نظام التصميم: لافتة الطريق / Design system: road sign

One identity for the whole site (home, kalimat, madrasa), taken from Dutch road signage and road paint.
It must NOT look like an AI template: no soft white cards on pale blue-grey, no shadows, no gradients, no glass.

## Colour (flat fields only)
| token | light | dark | use |
|---|---|---|---|
| ground | #ffffff | #12161c | page |
| field | #f1f0ec | #1c222b | quiet area (road concrete), option fill |
| ink | #15181d | #f2f1ed | text |
| muted | #565b64 | #a9afb9 | secondary text (AA on ground and field) |
| line | #d5d3cc | #333b47 | hairlines |
| sign | #0a4a9b | #0a4a9b | the sign-blue field: header, hero; white text on it |
| action | #0a4a9b | #8db8f5 | links/buttons on ground (dark: ink text on it) |
| yellow | #ffcc00 | #ffcc00 | THE accent: the one main action per screen; text on it is always #15181d |
| ok | #12703c / soft #e3f1e6 | #63cf92 / #173325 | right answer |
| bad | #b4231c / soft #fae6e2 | #ff8f85 / #3d1f1d | wrong answer |
Dutch orange is dropped: Dutch words are set in ink, Alexandria 700, LTR.

## Type
Display: Alexandria 700 (h1 clamp(30px,8vw,46px)/1.25, h2 22px/1.4). Body: IBM Plex Sans Arabic 400/600, 17px/1.7. Smallest 14px.
Self-hosted: /brand/fonts.css. No Google Fonts requests. Arabic never gets letter-spacing.

## Space and shape
Scale 4 8 12 16 24 40 64. Sections 40 (phone) / 64 apart. Radius: 6 controls, 10 panels, full only for round signs.
Lists are rows divided by hairlines, not grids of floating cards. Full-bleed fields for header and hero.
Signature: the road centre line (dashed, 24 on / 16 off, 4px) as progress: yellow = done, line colour = to go.

## Motion
120-160ms colour change and 1px press on buttons; progress fills 240ms; right answer: the letter disc turns into a check. Nothing else moves. Off under prefers-reduced-motion.

## Icons and pictures
Own icon set (brand/icons.js): 24 grid, 2px stroke, round joins, currentColor; one yellow (#ffcc00) filled detail allowed. No emoji as UI anywhere.
Pictures: our own road scenes and Dutch street illustrations, flat, no gradients.

## Journey and conversion
One main action (yellow) per screen, first screen, thumb reach. First visit: what it is + start, no zero-statistics. Stats appear once there is progress.
Never invent reviews, user numbers or pass rates.

## Accessibility
AA contrast, 44px targets, visible 3px focus, aria kept as is, meaning never by colour alone.

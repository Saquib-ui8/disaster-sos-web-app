# Project memory

## Product intent & audience

- Emergency alert web app (Vite + React): public feed of alerts, SOS submission open to anyone without an account.
- Two audiences: general visitors (view feed, send SOS, share alerts) and responders (staff who manage alerts via passcode-based sign-in).

## Brand personality & voice

- Professional, trustworthy, calm — emergency info should feel credible, not gimmicky.
- FAQ copy explains who can manage alerts and how responder access works.

## Visual design & UX direction

- Clean, standard light design: white background, slate text, red reserved exclusively for SOS/emergency actions.
- Subtle card shadows; restrained modals and buttons.
- Explicitly moved away from earlier dark neon-teal "futuristic" theme (glows, floating orbs, gradient buttons) — avoid those patterns going forward.
- Header includes a mobile menu (hamburger) and a top-right "Responder sign-in" button.
- Search bar above the feed: filters by name, place, description, alert code, or emergency type.
- Status/delete controls hidden for signed-out visitors.
- Share button per alert: uses native share sheet with clipboard fallback.
- Emergency kit checklist is interactive (checkable items, progress bar, state persisted to device/local storage).

## Decisions, constraints & rationale

- Authorization enforced server-side (and at the database level) — only signed-in responders may edit status, delete alerts, or delete reports; anonymous bypass attempts are refused. View/feed/SOS remain public.
- Responder access uses a shared passcode; store only references to it (keep it in secure storage/env, never hardcode committed values in memory or code comments). User has been asked when they want it rotated.
- Responder notes: signed-in responders can attach official updates visible to everyone on the alert card.
- Build passes after the redesign; a broken import crash was fixed during the change.

## Open questions & assumptions

- Responder passcode rotation timing — pending user confirmation.
- Assumption: single shared responder passcode is sufficient for now (no per-user responder accounts yet).
- Whether the interactive checklist persistence should later sync to accounts instead of device-only storage.
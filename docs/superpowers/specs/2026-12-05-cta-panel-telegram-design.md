# Mid-page CTA panel and Telegram support: design

Date: 2026-12-05. Status: approved ("A, lanjutkan").

## Intent

The owner found the marquee CTA (running text plus a round button) too busy and unclear. They want two things:
- an elegant, clear invitation in the middle of the home page;
- a way to contact customer service on Telegram.

The owner sets the Telegram account in Admin, not in code.

## Approaches

- **A. Calm two-part glass panel.** The left half is the invitation, the right half is the Telegram card. **Picked.**
- **B. Site-wide floating Telegram bubble.** Rejected: on phones it competes with the sticky payout pill, which is exactly the "busy" the owner rejected.
- **C. No mid-page CTA, Telegram only in footer and status page.** Rejected: loses the prominent invitation the owner asked for earlier.

## Design

### Setting

- New key `support_telegram`: a Telegram username (5–32 characters, letters, digits or `_`) or `null`. Default `null`.
- Saved through `setSetting`, so it is validated and audited like the other settings.
- `parseTelegramHandle(input)` accepts `@name`, `name`, `t.me/name` and `https://t.me/name`. It returns the bare name, or `null` when the input is not a username.

### Admin

- **Settings → Support contact.** One field, "Telegram username", with Save and Clear buttons.

### API

- `/api/config` adds `support: { telegram: string | null }`. The username is public.

### Home panel

The panel replaces the marquee in the same place (after "How it works"), as one glass card.

- **Left half:**
  - headline "Ready when you are.";
  - one line of text;
  - a magnetic "Start Exchange" button that goes to `#calculator`.
- **Right half:**
  - a Telegram card with a paper-plane icon, "Questions first?", the line and `@name`;
  - an "Open Telegram ↗" link to `https://t.me/name` (new tab).
- **Without a username:** the card is not rendered and the left half takes the full width. There is no broken link and no placeholder.
- **Motion:**
  - the panel reveals on scroll;
  - the Telegram card lifts 4px on hover or focus, and its plane drifts on hover;
  - all of it is transform/opacity only, and still under reduced motion.

### Elsewhere

- **Footer:** a "Support" column with "Telegram" when a username is set.
- **Order status page:** under the status card, the line "Need help with this order? Message us on Telegram and mention your reference." when a username is set.

## Non-goals

- Prefilled Telegram messages (t.me does not support them for user chats).
- Office hours, response-time promises, a chat widget, and WhatsApp.

## Tests

- **Unit:** `parseTelegramHandle`, and `setSetting` rejecting an invalid username.
- **Site e2e:** the panel exists, links to `#calculator`, the marquee is gone, and there is no Telegram card in demo mode.
- **Live e2e:**
  - admin saves a username → home and status page show `t.me/<name>`;
  - Clear hides it again.

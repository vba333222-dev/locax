# Track, Guide and CTA: design

Date: 2026-12-04. Status: waiting for approval.

## Intent

The public site has a calculator-led home, the order form, the order status page and three legal pages. Three gaps remain:

- A customer who loses the private link can't get back to their order.
- A first-timer who doesn't know what a "network" is has nowhere to learn it before sending money they can't recover.
- Most pages end without a clear next step.

The owner asked for:

- a **Track order** page,
- a **Beginner guide** page,
- **CTAs** throughout,
- a revised `PRODUCT.md`.

All of it at the Dusk / Awwwards bar: immersive, rich in animation and interaction.

## Goals

- Anyone holding a reference (`LX-XXXXX-XXXXX`) reaches its status in one step from any page.
- A first-timer finishes the guide knowing three things: pick the same network on both sides, check the address, and what happens after sending.
- Every public page ends in one obvious next action. On phones, the home page always has a way back to the calculator.
- It feels like the same world as home: the same current (shader), split headlines, reveals and press feedback.

## Non-goals

- Lookup by name, email or phone, and accounts or login. These need identity checks and expose data.
- Notifications (email, Telegram), already deferred by the owner.
- A blog or article set, About and Contact pages (no real company or contact details exist yet), and a chat widget.

## Anti-goals (fail even if it "works")

- The guide's example address can be copied and sent to. It must be visibly fake, have an invalid checksum, and use `user-select: none`.
- The sticky CTA covers an input, the payout figure or the cookie of a form.
- Motion delays or hides a number someone is reading.
- The track page confirms whether an arbitrary reference exists faster than the existing rate limit allows.
- Unexplained crypto jargon in the guide.

## Constraints

- Same stack and system as the redesign:
  - Dusk tokens, Geologica/Onest, `motion/react`, Lenis, CSS reveals.
  - One fixed WebGL canvas per page.
  - CSP `'self'`.
  - Reduced motion = still frame, crossfades only.
- All copy in en/ru/zh/ja dictionaries with the same shape. ru/zh/ja need native review, as today.
- Server components by default, with client islands only for interaction (vercel-react-best-practices).
- No new dependencies.
- e2e contract: the nav changes, so `e2e/site.spec.ts` is updated in the same change.

## Approaches considered

**Guide**

1. *One scroll-told page with chapters and two interactive demos* (picked). It keeps "few pages of quality", reuses the home motion system, and lets the guide teach by doing.
2. *Multi-article guide* (`/guide/[slug]`). This means more SEO surface but generic article pages and more copy to translate. It also fights the "nothing generic" brief.
3. *A section on home.* It needs no new route, but home is already long, and a first-timer can't be sent a link to it.

**Track**

1. *Reference input plus "orders on this device"* (picked). There is no new backend: it uses the existing rate-limited `GET /api/orders/[reference]`, and the device list solves "I lost the link" for the common case.
2. *Lookup by contact details.* This needs verification codes and leaks whether a person has ordered. Rejected.

**CTA**

1. *One reusable closing band plus a mobile sticky bar on home* (picked). It is consistent and is the cheapest to keep right.
2. *Per-page bespoke CTAs.* They show more variety, but they drift.

The owner handed over the how ("berikan hasil yang terbaik"), so the picks are mine.

## Site structure after this change

```
/[locale]                 Home (calculator → fees → how it works → areas → FAQ → CTA band)
/[locale]/guide           Beginner guide            NEW
/[locale]/track           Track order               NEW
/[locale]/exchange/order  Order form
/[locale]/order/[ref]     Order status
/[locale]/terms|privacy|risk-disclosure
```

**Nav:**
- Links: How it works (`#route`), Guide, Track order, FAQ (`#faq`), plus the primary CTA.
- Locations stays reachable on home and from the guide, but leaves the nav (it gets crowded at five links).
- The active pill works for both hashes and routes.

**Footer:** adds Guide and Track.

**Sitemap:** adds both pages in 4 locales.

## Track order: `/[locale]/track`

**Layout:** one screen. The current runs at a low glow behind it. The page holds:
- a split headline ("Track your order"),
- a short line of help,
- the reference field,
- "Orders on this device" below it,
- the CTA band at the end.

**Reference field (the hero interaction):**
- The fixed prefix `LX-` is followed by two groups of 5 slots, drawn as a ticket strip.
- Typing behaviour:
  - Input is uppercased.
  - Crockford look-alikes are mapped (`I`/`L` → `1`, `O` → `0`).
  - The dash is inserted automatically.
  - Each character lands in its slot with a small rise and fade (transform/opacity, 180 ms).
- Paste behaviour: a whole reference *or* a full order URL is pasted, and the reference is extracted. The slots fill in a quick stagger.
- It is a single real `<input>` (`autocomplete="off"`, `spellcheck=false`, `inputmode="text"`, `aria-describedby` for format help). The slots are a visual layer `aria-hidden`.
- When complete and valid, the submit button lights up (ember) and becomes magnetic.

**Submit:**
- Calls `GET /api/orders/[ref]`.
  - Found: navigate to `/order/[ref]`. The reference morphs into the status page reference via `<ViewTransition name="order-ref">`.
  - 404: inline "No order with this reference", with a short horizontal shake (none under reduced motion) and focus kept in the field.
  - 429: "Too many tries, wait a moment".
  - Network error: navigate anyway (the status page has its own error state).
- Server rate limit stays as is (60/min/IP).

**Orders on this device:**
- Recording:
  - The order form records `{reference, createdAt}` in `localStorage` (`locax.orders`, max 10) when an order is created.
  - The status page records it on first visit.
- Display: a list of tickets showing the reference and relative date, with live status chips fetched lazily (in-view, one request each, capped at 5).
- Each ticket has a "Remove from this device" button. A one-line privacy note says the list stays on this device only and that anyone using the device can see it.
- No amounts, names or payout details are stored.
- Empty state: a short line plus links to the guide and the calculator.

**Help line:** "Your reference is on the order page and starts with LX-. We can't look up orders by name or contact."

## Beginner guide: `/[locale]/guide`

**Layout:**
- A scroll-told page. The current sits behind it, with each chapter setting `data-glow` / `data-warm` via the existing `Mood`.
- Desktop: a sticky chapter rail on the left with a scroll-spy indicator (the `LegalToc` pattern, with a sliding pill via `layoutId`).
- Phones: a thin top progress bar plus the current chapter name.
- Each chapter has a split-text headline, short plain paragraphs and one visual.

**Chapters:**

1. **What you need:**
   - A wallet holding USDT.
   - About 10 minutes.
   - For cash: where you're staying in Kuta or Denpasar.
   - Three small cards reveal in sequence.
2. **USDT and networks:**
   - The concept: "the network is the road the money travels on; both ends must be on the same road."
   - **Interactive: Network matcher.**
     - Two choosers: "Your wallet sends on" and "The LocaX address is on". The options are the networks enabled in `/api/config`, with a demo fallback.
     - Same network: an ember route draws between the two ends, and a check appears.
     - Different networks: the route draws, breaks in the middle and falls away, and the text "Money sent on a different network can be lost for good" appears.
     - The choosers are keyboard operable radio groups (`radioArrows`). The result is announced via `aria-live`.
3. **Check the address:**
   - The concept: compare the first and last characters every time, because copied addresses can be swapped by malware.
   - **Interactive: Address check.**
     - Shows the "address on the order page" and the "address you pasted", which differ by one character in the middle.
     - The user taps "Compare". The first 4 and last 4 characters highlight and match, then the middle scans and the different character lights up.
     - A second tap shows "Always check the whole address, or use the copy button on your order page."
     - The example is visibly labelled "Example, do not send", has an invalid checksum, and can't be selected.
4. **Send the exact amount:**
   - Send the USDT shown. Your wallet adds its own network fee on top.
   - The quote holds for a limited time: a small countdown ring demo, reusing the status page ring visually.
5. **What happens next:**
   - The timeline Pending → Received → Paid out, drawn on scroll.
   - The text states that checks are done by a person, that there are no notifications, and that the customer should keep the order page or use **Track order**.
   - Links to `/track`.
6. **Stay safe:**
   - LocaX never messages you first.
   - LocaX never asks for your recovery phrase.
   - Send only to the address on your own order page.
   - Three statements, each with a drawn icon.

**End:** CTA band "Ready? See what you'll receive", leading to the calculator, with a secondary link to Track.

**Entry points:**
- Nav and footer.
- A "New to USDT? Read the 5-minute guide" link under the calculator's Network field.
- The FAQ intro.
- The order form's network step.

## CTA system

- **`CtaBand`**: extracted from the current home close. A section with high glow, a split headline, a line of text, a magnetic primary button and an optional secondary link. Used on:

  | Page | Primary | Secondary |
  |---|---|---|
  | Home | `#calculator` | Guide |
  | Guide | home calculator | Track |
  | Track | calculator | Guide |
  | Legal pages | calculator (small variant) | – |
  | 404 | calculator (small variant) | – |

- **Mobile sticky CTA (home only, `< lg`):**
  - A bottom pill showing the live payout ("Rp 18,06 jt · Continue").
  - It slides up with a spring after the calculator has left the viewport, and slides away when the calculator, the CTA band or the footer is in view.
  - It stays hidden while any input is focused (on-screen keyboard), so it never covers a field.
  - Safe-area padding.
  - When no quote is available (paused, or no network), it shows "See your rate" instead.
  - Reduced motion: opacity fade only.
- **Status page:** "Track another order" leads to `/track`.

## Motion summary

All new motion uses the existing tokens (`spring`, `--ease-out-expo`, 200/450/800 ms) and transform/opacity only.

Per page:
- **Track:** slot landing, paste stagger, submit morph, shake on error, ticket reveals.
- **Guide:** chapter headlines, the rail pill, the progress bar, the matcher route draw and break, the address scan, the timeline drawn on scroll.
- **CTA:** band reveal, magnetic button, sticky pill spring.

Everything has a reduced-motion path.

## PRODUCT.md revision

- **Brand Commitments / redesign preference:** "one page built around the calculator" becomes "a calculator-led home plus two companion pages, Guide (first-timers) and Track (find an order by reference); every page ends in one clear next step."
- **Operating Context / Flow:** add "find an order again on `/track` by reference; orders created on a device are remembered on that device only."
- **Users:** note that the first-timer is served by the guide before ordering.
- **Product Principles:** principle 3 gains "the guide teaches the two irreversible mistakes before the order form asks for anything."

## Verification

- typecheck plus unit tests:
  - the reference normaliser: paste URL, look-alikes, lowercase;
  - the local orders store: cap at 10, dedupe, remove.
- e2e, all locales:
  - one h1 on the new pages, no overflow, no console errors;
  - track: format, paste URL, not-found message, removal from the device list;
  - guide: chapter rail, matcher keyboard and announced result;
  - sticky CTA appears after scrolling past the calculator on a phone viewport and hides when an input is focused;
  - nav links updated in spec.
- Browser check at 360, 768 and 1440 px, plus reduced motion. Lighthouse mobile on `/guide` and `/track` within the same budgets as home.
- Then deploy to staging with `deploy.sh`.

## Left to the builder

- Exact copy wording in English (plain, short) and its translations.
- Icon choices (lucide).
- Exact glow/warm values per chapter.

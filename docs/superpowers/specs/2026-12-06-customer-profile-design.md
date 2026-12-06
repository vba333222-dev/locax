# Customer profile: a living member card (design)

Date: 2026-12-06. Status: approved 2026-12-06.

## Why

A signed-in customer can add their full name, WhatsApp or Telegram contact and country. Today they retype name and contact on every order. Later, the same profile lets LocaX show, **inside the customer's own account page**, partner merchants in Kuta and Denpasar where a balance that ATM cannot pay out can be spent, plus loyalty points. Nothing is sent to customers by WhatsApp/Telegram for this, and no data goes to merchants or anyone else.

The user's bar for the look: managing a profile should feel **pleasant**, unlike the "forced to complete your profile" forms on most sites.

## Goals

- Edit full name, contact (WhatsApp or Telegram) and country on `/account`, on a member card that updates as you type.
- Every field optional. Saved automatically. No Save button, no "complete your profile" nagging.
- The order form fills name and contact from the profile.
- Staff see the profile on Admin > Customers (list and detail), and can search customers by name.
- Privacy Policy (en, ru, zh, ja) says truthfully what the profile is for.

## Non-goals

- Merchant list, loyalty points, balance on the card: later work. The card leaves room for them; nothing is built for them now.
- Identity documents, KYC, file upload, profile photo.
- Sending promotions by WhatsApp/Telegram; a marketing consent switch (nothing is sent, so none is needed).
- Writing order-form edits back to the profile.

## Anti-goals

- A required field, a progress bar that scolds, or a modal asking to complete the profile.
- Sharing profile data with merchants or third parties.

## Approaches (chosen: 1 + A)

Storage:
1. **New columns on `customers` (chosen).** Admin reads it directly, later merchant and loyalty features join on it, `/api/account` already returns the customer.
2. Clerk user metadata. No migration, but every admin view and later feature would call Clerk, and moving off Clerk would move the data. Rejected.

Placement:
- **Card at the top of `/account`, above the balance (chosen).** Seen on every visit; balance and points can join the card later.
- A separate `/account/profile` page. Rejected: one more click, and the card stops being "mine" at a glance.

Look (picked from three mockups: member card, conversation, Bali passport): **A, the living member card.**

## Design

### Data (packages/db)

Migration `0009`: nullable columns on `customers`:
- `full_name text` (trimmed, 2–80 chars)
- `contact_channel text` (`whatsapp` | `telegram`)
- `contact text` (WhatsApp: `+` and 8–15 digits, spaces and dashes stripped before storing, and an Indonesian local number starting `08` stored as `+628…`, since many tourists buy a local SIM; Telegram: `@username` of 5–32 letters, digits or `_`, or a phone number as above)
- `country text` (ISO 3166-1 alpha-2, upper case)
- `profile_updated_at timestamptz`

Plain text, like `orders.customer_name/contact` (staff search needs it). Channel and contact are set together or both cleared.

`updateCustomerProfile(db, customerId, patch)`: validates and normalises (one shared `parseProfile` with unit tests), writes only the fields given, sets `profile_updated_at`. `listCustomers` also matches `full_name`; `getCustomer`/`listCustomers` return the profile fields.

### API (apps/web)

- `GET /api/account` adds `profile: { fullName, contactChannel, contact, country }` (nulls when empty).
- `PATCH /api/account/profile`: signed-in only (`currentCustomer`), JSON body with any of the four fields (`null` clears). 400 with a per-field error code on invalid input; returns the stored profile. Same-origin only, like the other account routes.

Autosave sends a field about 800 ms after typing stops, and on blur; at most one request in flight per field. nginx allows 30 requests a minute with a burst of 30 on `/api/`, enough for this.

### The card (`/account`)

- **Card** (`ProfileCard`, client): ember gradient, "LOCAX · MEMBER", the name in the display font, flag of the country, `WhatsApp · +61 412 •• 890` (middle digits masked on the card only), "member since Dec 2026". Empty state is friendly, not a warning: a soft placeholder name ("Your name here") in faded text, an invitation line, no percentage.
- **Fields below the card**, each a quiet row that becomes an input on focus:
  - Full name: text input; the card's name updates per keystroke.
  - Contact: WhatsApp/Telegram segmented switch plus one input; placeholder changes with the channel.
  - Country: a searchable list (all ISO countries, names localised with `Intl.DisplayNames`, flags from regional indicator symbols, no new dependency).
  - Each row shows its state: saving, saved ✓, or the error text inline. Saved state is announced in an `aria-live="polite"` region.
- **Delight, kept small**: the card tilts slightly toward the pointer (fine pointers only); when the country is chosen the flag lands with a short spring; the card's glow warms a little as fields fill (no numbers). All motion off under `prefers-reduced-motion`. Built with the site's existing motion helpers (`components/motion`) and the existing shader background of the page.
- Accessible: real labels, 44 px targets, visible focus, keyboard-operable country list, text ≥ 14 px for anything readable, contrast AA.
- Strings in all four dictionaries (`account.profile.*`).

### Hide/show balance

Like a banking app: an eye button next to the balance on `/account` hides the amount (`Rp ••••••`) or shows it. The choice is remembered on the device (`localStorage`), default shown. The button has an accessible name ("Hide balance" / "Show balance") and `aria-pressed`. The order form's "use my balance" amount is not hidden (the customer is deciding to spend it).

### Order form

When a signed-in customer opens the form, empty name and contact fields are filled from the profile (contact from the profile contact, else the account email). Filled once on load; the customer can change them; nothing is written back.

### Admin (control.loca.exchange)

- Customers list: name (when set) above the email; search matches name or email.
- Customer detail: a "Profile" block (name, channel + contact, country with flag, updated time). Read only for staff.

### Privacy Policy (en, ru, zh, ja)

- Intro: drop "who we share it with" (that section was removed earlier) and keep the rest.
- 1. What we collect: add "Profile details, if you add them: your full name, your WhatsApp or Telegram contact and your country."
- 2. Why we use it: add "To fill in your orders for you and contact you about them" and "To show you, in your account, LocaX partner merchants in Kuta and Denpasar where you can use a remaining balance, and loyalty rewards." Replace "We do not use your data for advertising, and we do not sell it." with "We never sell your data or share it with merchants or anyone else for their marketing."
- Update the policy's "last updated" date if it has one.

## Tests

- `parseProfile` unit tests: valid and invalid names, WhatsApp numbers (spaces, dashes, missing `+`), Telegram handles and phones, country codes, clearing.
- `updateCustomerProfile` + `listCustomers` name search in the db test suite.
- API route test: 401 signed out, 400 invalid field, 200 round trip.
- Site e2e: the eye button hides and shows the balance and the choice survives reload; signed-in account shows the card; typing a name updates the card and survives reload; order form is prefilled.

## Left to the builder

Exact copy in the four languages, card proportions on desktop, debounce timing within 600–1000 ms, how the country list opens on mobile (sheet or inline list), the empty-state wording.

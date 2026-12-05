# Dashboard charts: business monitoring

Date: 2026-12-06. Status: draft for the user's approval.

## Intent

The owner (and finance staff) open the Admin dashboard and see at a glance:
- how the business is growing;
- when customers are busy or quiet;
- the other figures an owner usually watches.

The charts must feel immersive: animated and alive, in the Dusk look. The numbers must stay exact and easy to read.

## Who sees them

Roles with `finance.read` (owner and finance). Operators and viewers keep today's dashboard without the charts: these are business figures. The admin UI stays English.

## Charts (period picker: 30 days · 90 days · 12 months, WITA; default 30 days)

1. **Growth.** An area plus line chart per day (per week for 12 months):
   - metrics: volume paid out (IDR, the default), USDT received, completed orders, and order profit (same formula as Finance), switched with tabs;
   - a header with the period total and the change against the previous period of the same length (for example "+18% vs previous 30 days").
2. **Busy and quiet times.** A heatmap of 7 days × 24 hours (WITA) of orders **created**, so demand counts even when an order did not complete. Below it, the busiest slot and the quietest open slot in words.
3. **Service mix.** For each payout method (Cash, Bank, E-wallet, ATM): share of volume and share of profit, as segmented bars. A method that was switched off still shows its history.
4. **Order outcomes.** Of the orders created in the period: completed, still in progress, expired, cancelled, and rejected or refunded, with the completion rate as the headline.
5. **Order size and returning customers.**
   - average and median payout per completed order;
   - returning customers = accounts with 2 or more completed orders, as a share of accounts with at least one. Labelled "accounts only": guests cannot be recognised.

## Behaviour and look

- Server-rendered data. Each chart is a small client component on hand-built SVG, using `motion` (already installed).
- **Entry:** the lines draw in (pathLength), areas fade up, heatmap cells light up in a short stagger.
- **Hover/touch:** a crosshair with an exact value tooltip (date, figure). Keyboard: arrow keys move along the points, and the value is announced.
- **Reduced motion:** no draw or stagger, values appear at once.
- **Colours:**
  - ember for the main series;
  - the dusk teal for comparison;
  - the heatmap from night to ember;
  - all text at least 4.5:1 contrast.
- Every chart also has a visually hidden table (or an `aria-label` summary) so the figures are available without the picture.
- **Empty periods:** a calm "No orders in this period" state, never a broken axis.

## Data

- New `packages/db/src/insights.ts`, read-only aggregate queries over `orders` (and `customers` for returning customers).
- Buckets are built in SQL in WITA (`completed_at`/`created_at` at time zone `Asia/Makassar`), with missing days filled with zero.
- Profit uses the same expressions as `finance.ts`, shared, not copied.
- One request per dashboard load, run in parallel. At the expected volume (hundreds or thousands of orders per month) no caching is needed.

## Approaches considered

- **A. Hand-built SVG + motion.** Chosen by the user.
- B. A chart library: faster to build, but a generic look and a larger bundle.
- C. 3D/WebGL: the most spectacular, but hard to read for money figures.

## My calls

- Volume means IDR paid out on completed orders, by completion day; the busy-times heatmap uses creation time.
- The heatmap covers the selected period, at most 90 days. For 12 months it shows the last 90 days and says so.
- Returning customers count accounts only.

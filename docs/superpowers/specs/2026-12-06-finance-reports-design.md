# Finance reports: Excel + PDF, archived and verifiable

Date: 2026-12-06. Status: approved by the user on 2026-12-06, with all reports and screens in English. Builds on `2026-12-05-admin-finance-design.md`.

## Intent

The client (LocaX's owner) wants tidy, accountable finance reports:
- The **owner** monitors with them. They need a readable summary (PDF).
- **Finance staff** build their own reports from them. They need a workable spreadsheet (Excel).

The user's rule: **the server is the single source of truth.** Nobody can change recorded income or transactions. An exported Excel file can be edited, but it must always be checkable against what the server recorded.

## Goals

- **Report creation from the Finance page:** "Create report" for the selected period. The server freezes the figures into an **archived report** with:
  - a sequential number `LXF-YYYY-MM-NNNN` (by month of creation, WITA);
  - a SHA-256 fingerprint.
- **Downloads:** the archived report can be downloaded as **Excel (.xlsx)** and **PDF**. Both are rendered from the frozen figures, never from live data. Downloading again later gives the same numbers.
- **A Verify page:**
  - enter a report number to see the server's original figures and fingerprint;
  - or upload an edited .xlsx: the server lists every cell that differs from the original, and every row that was added or removed.
- **A new `finance` role:**
  - reads Finance;
  - creates, downloads and verifies reports;
  - adds cash-book entries and voids them by a correction (append-only, as today);
  - reads orders;
  - cannot process orders, change settings or manage admins.
- **Audit:** every report create, download and verify goes to `audit_log`, with actor, number and format.

## Non-goals and anti-goals

- No editing or deleting of anything recorded. Reports are append-only too: a report is never regenerated in place.
- No live-data reports outside the archive. CSV export stays as a raw tool, but the Excel and PDF files always carry a report number.
- No e-signature or legal certification. The PDF only has signature boxes for signing by hand.
- **Anti-goal:** a verification that says "different" when only formatting changed. Verification compares values, not file bytes.
- **Anti-goal:** a report whose numbers shift when it is reopened later (for example after a back-dated cash entry). Those belong in a new report.

## Report archive

New append-only table `finance_reports`:
- `id` uuid;
- `number` text unique;
- `from_day` and `to_day` date (WITA);
- `payload` jsonb;
- `sha256` text;
- `created_by` text;
- `created_at` timestamptz.

How it is filled:
- `payload` = { summary (`FinanceSummary`), all completed-order rows for the period (`FinanceOrderRow[]`), all cash entries for the period (including corrections and the voided flag at creation time), method breakdown, generated-at, generator, app version }.
- `sha256` = SHA-256 of the **canonical JSON** of the payload (keys sorted, numbers as decimal strings).
- The number comes from a per-month counter inside the insert transaction (lock, or unique-violation retry), so two simultaneous creates can never share a number.
- Size: a month is expected to hold well under 10k orders, so jsonb is fine. Creation refuses a period with more than 20,000 order rows and asks for a shorter period.

## Excel (.xlsx)

Sheets:
1. **Summary:**
   - header block with report number, period, created by and at (WITA), the fingerprint, and "The original data is kept on the LocaX server. Check this file in Admin → Finance → Verify.";
   - summary figures, profit breakdown, per-method table.
2. **Orders:** one row per completed order: reference (key), completed at, method, USDT, quote rate, deposit rate, complete rate, payout, cost, profit, rate risk, estimate.
3. **Cash Book:** one row per entry: entry id (key), date, type, category, amount, note, reverses, voided, created by.
4. **Meta** (protected sheet): number, fingerprint, period, generator. Verification reads it.

Formatting:
- Numbers are real numbers with a rupiah or decimal format, never text.
- Header rows frozen, column widths set, autofilter on data sheets.
- The totals rows use `SUM` formulas so staff can recheck them.
- Sheet protection on Meta only. The other sheets stay editable: staff work in them.

## PDF

- A4 portrait, in English.
- **Header:** LocaX logo and name, "Finance Report", report number, period, created by and at.
- **Sections:**
  - Summary (the same tiles as the Finance page);
  - Where profit comes from;
  - By payout method;
  - Cash book (all entries, corrections marked);
  - Completed orders (multi-page table);
  - Method notes (the profit formula, "estimate" meaning, rate risk not in profit, courier fee paid by the customer).
- **Signature boxes:** Prepared by / Checked by / Approved by.
- **Every page footer:** report number · first 16 characters of the fingerprint · page x of y.
- Rendered on the server, with fonts embedded and bundled (the CSP allows only self-hosted assets).

## Verification

`/admin/finance/verify`, for owner and finance.
- **By number:** shows the archived header, summary and full fingerprint, and recomputes the fingerprint from the stored payload to prove the archive row itself is intact.
- **By upload (.xlsx only, at most 5 MB):**
  - reads Meta to find the report (if Meta is missing or changed, asks for the number);
  - compares Orders rows by reference and Cash Book rows by entry id, column by column, against the payload;
  - also compares the Summary figures;
  - shows a table of differences (sheet, key, column, value in the file, value on the server), plus rows added or missing in the file;
  - a file with no differences shows "Matches the server record".
- Values are compared after normalising: numbers with numbers (a rupiah figure stored as text still compares), dates as WITA days.

## Permissions

New role `finance` in `ADMIN_ROLES` and the `admin_role` check (migration). New actions `reports.create` and `reports.verify`:
- owner and finance get both;
- finance also gets `finance.read`, `finance.write` and `orders.read`.

Finance staff accounts are created with the existing admin CLI on the server (`npm run admin create <email> finance`), which needs the user's go-ahead (server change).

## Approaches considered

- **A. Server archive plus cell-level verification.** Chosen by the user.
- B. Fingerprint only (yes or no, and re-saved Excel files always fail).
- C. Recompute from live data (back-dated entries make old reports look wrong).

## My calls (for the user to check)

- Everything is English (user, 2026-12-06): reports, sheet names, the PDF and the admin screens.
- Numbers are monthly: `LXF-2026-12-0001`.
- The Meta sheet is protected without a password. Its job is to avoid accidental edits, not to secure anything; the archive is the real guard.
- Verification takes .xlsx only. A PDF is checked by entering its number.

## Left to the builder

- Libraries: one for xlsx write and read (server side), one for PDF (server side). Check the current docs; both must work without a CDN.
- The layout details of the PDF within the Dusk palette, printed on white.

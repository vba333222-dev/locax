# Finance Reports Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Archived, numbered and fingerprinted finance reports, downloadable as Excel and PDF, verifiable against the server; plus a `finance` admin role.

**Architecture:**
- The db package freezes a report payload into `finance_reports` (canonical JSON + SHA-256, monthly number).
- The web app renders xlsx (exceljs) and PDF (@react-pdf/renderer) from the stored payload only.
- A verify page compares an uploaded xlsx with the payload.

**Tech Stack:** drizzle/PGlite, exceljs 4.4, @react-pdf/renderer 4.x (Node `renderToBuffer`, woff2 fonts from `src/lib/font-files`), Next 16 route handlers and server actions, vitest, Playwright live.

**Spec:** `docs/superpowers/specs/2026-12-06-finance-reports-design.md`

## Global Constraints

- **All copy is English:** reports, sheet names (`Summary`, `Orders`, `Cash Book`, `Meta`), PDF, admin screens.
- **The server is the only truth:**
  - `finance_reports` is insert-only;
  - files are rendered from `payload` only, never from live data.
- **Number:** `LXF-YYYY-MM-NNNN` (WITA month of creation, 4-digit counter, unique).
- **Fingerprint:** `sha256(canonicalJson(payload))`, where canonical means keys sorted recursively, no whitespace, and Dates as ISO strings. Shown in full in Meta and in the verify page; the first 16 characters in the PDF footer.
- **Limits:** creation refuses more than 20,000 order rows (`TOO_LARGE`); upload refuses more than 5 MB or a non-xlsx file.
- **Audit actions:** `report.create`, `report.download` (detail `{format}`), `report.verify` (detail `{differences}`).
- **Roles:** `finance` = `orders.read`, `audit.read`, `finance.read`, `finance.write`, `reports.create`, `reports.verify`. Owner gains `reports.create` and `reports.verify`.
- **No CDN:** fonts come from `apps/web/src/lib/font-files`; `exceljs` and `@react-pdf/renderer` go into `serverExternalPackages` if the Next build needs it.

## Review Focus

- **Two reports created at the same moment:** distinct, consecutive numbers. Tested in Task 2 with `Promise.all`.
- **A back-dated cash entry added after a report was made:** the old report's payload and fingerprint are unchanged. Tested in Task 2.
- **An Excel file re-saved with no edits:** verify says it matches (values compared, not bytes); a rupiah stored as text still matches. Tested in Task 4.
- **An Excel file with a row deleted, a row added and a cell edited:** each is reported once with sheet, key, column, file value and server value. Tested in Task 4.
- **A Meta sheet that was removed:** verify asks for the number instead of crashing. Tested in Task 4.

---

### Task 1: `finance` role and report permissions

**Files:** `packages/db/src/schema.ts` (ADMIN_ROLES, `admin_role` check), `packages/db/src/admin.ts` (Action, PERMS), migration `0008` (generated, together with Task 2's table), `admin.test.ts`.

- [ ] Test:
  - `can("finance","finance.write")` is true;
  - `can("finance","reports.create")` and `can("finance","reports.verify")` are true;
  - `can("finance","orders.write")`, `can("finance","settings.write")` and `can("finance","payout.read")` are false;
  - `can("owner","reports.verify")` is true; `can("operator","reports.create")` is false;
  - `createAdmin` with role `finance` succeeds.
  - FAIL.
- [ ] Implement, then PASS. (The migration is generated in Task 2.)

### Task 2: Report archive (`packages/db/src/reports.ts`)

**Interfaces (Produces):**
- `canonicalJson(v: unknown): string`.
- `type ReportPayload = { number: string; fromDay: string; toDay: string; generatedAt: string; generatedBy: string; summary: FinanceSummary; orders: FinanceOrderRow[] /* completedAt as ISO string */; cash: CashEntry[]; version: 1 }`.
- `createFinanceReport(db, { fromDay, toDay, range }, actor, now = new Date()): Promise<{ number: string; sha256: string }>`:
  - builds the payload with `financeSummary`, `financeOrders` (all rows) and `listCashEntries`;
  - inserts the row;
  - writes `report.create` to the audit log.
- `getFinanceReport(db, number): Promise<{ number; fromDay; toDay; payload: ReportPayload; sha256: string; intact: boolean; createdBy; createdAt } | null>`, where `intact` = the stored sha equals the recomputed one.
- `listFinanceReports(db, { limit }): Promise<Array<{ number; fromDay; toDay; sha256; createdBy; createdAt }>>`, newest first.
- `ReportError` with codes `TOO_LARGE | NOT_FOUND`.

**Table:** `finance_reports(id uuid pk, number text unique notNull, from_day date, to_day date, payload jsonb notNull, sha256 text notNull, created_by text, created_at ts default now)`, index on `created_at`.

**Numbering:** inside the transaction, `pg_advisory_xact_lock(hashtext('finance_reports_number'))`, then `count(*)` of the numbers with prefix `LXF-YYYY-MM-` + 1, padded to 4 digits.

- [ ] Tests (`reports.test.ts`):
  - `canonicalJson({b:1,a:{d:[2,1],c:"x"}})` returns `{"a":{"c":"x","d":[2,1]},"b":1}`.
  - First report in Dec 2026 is `LXF-2026-12-0001`; two concurrent creates give `0002` and `0003` (sorted).
  - Payload holds summary, orders and cash; the sha equals `sha256(canonicalJson(payload))`; `intact` is true.
  - Add a back-dated cash entry after creation: `getFinanceReport` returns the same payload and sha.
  - Tamper with the payload by SQL update: `intact` is false.
  - More than 20,000 rows → `TOO_LARGE` (stub with a `maxRows` option on the function for the test: `opts?: { maxRows?: number }`).
  - Audit row `report.create`.
  - FAIL, then implement, `npm run generate`, PASS.
- [ ] Commit `feat(db): finance role and an archive of numbered, fingerprinted finance reports`.

### Task 3: Excel and PDF rendering (`apps/web/src/lib/server/reports/`)

**Files:** `xlsx.ts`, `pdf.tsx`, `xlsx.test.ts`, `pdf.test.ts`.

**Interfaces (Produces):**
- `reportXlsx(r: StoredReport): Promise<Buffer>`
- `reportPdf(r: StoredReport): Promise<Buffer>`
- `StoredReport` = the return type of `getFinanceReport` (non-null).

**Excel:**
- **Summary:**
  - A1 "LocaX Finance Report";
  - rows: Report number, Period, Created by, Created at (WITA), Fingerprint (SHA-256), the note "The original data is kept on the LocaX server. Check this file in Admin → Finance → Verify.";
  - then a "Summary" block (label | value) in the order of the Finance page tiles;
  - then the "Where profit comes from" and "By payout method" tables.
- **Orders:** header `Reference, Completed (WITA), Method, USDT, Quote rate, Deposit rate, Completion rate, Payout (IDR), Cost (IDR), Profit (IDR), Rate risk (IDR), Estimate`; rows as numbers; last row `Total` with `SUM` formulas on USDT, Payout, Cost, Profit and Rate risk.
- **Cash Book:** header `Entry ID, Date, Type, Category, Amount (IDR), Note, Reverses, Voided, Created by`.
- **Formats:** IDR `#,##0;-#,##0`, USDT `#,##0.00######`, rates `#,##0.####`.
- **Sheets:** frozen row 1, autofilter, column widths set.
- **Meta:** A1:B4 = number, sha256, from, to; sheet protected (no password).

**PDF:**
- A4 portrait, white page, Onest body / Geologica headings (woff2 via `Font.register` with absolute paths from `process.cwd()`).
- Sections as the spec lists, all English.
- `fixed` footer: `LXF-… · <sha16> · Page x of y`.
- Signature boxes Prepared by / Checked by / Approved by.

- [ ] Tests:
  - xlsx: load the buffer with exceljs. Sheet names are exactly `["Summary","Orders","Cash Book","Meta"]`; the Orders row count = orders + header + total; the profit cell is a number; the Total profit cell has formula `SUM(J2:J<n>)`; Meta B1 = number and B2 = sha; Meta is protected.
  - pdf: the buffer starts with `%PDF`; the extracted text (`buffer.toString("latin1")` is not enough, so assert on page count via the `/Type /Page` occurrences ≥ 1 and on the presence of the number in the uncompressed metadata title, set as `Document title={number}`).
  - FAIL, then implement, then PASS.
- [ ] Commit `feat(reports): Excel and PDF rendering from the archived report`.

### Task 4: Verification (`apps/web/src/lib/server/reports/verify.ts`)

**Interfaces (Produces):**
- `type Difference = { sheet: "Summary" | "Orders" | "Cash Book"; key: string; column: string; file: string | null; server: string | null; kind: "changed" | "missing" | "added" }`.
- `readReportNumber(buf: Buffer): Promise<string | null>` (reads Meta B1).
- `verifyXlsx(buf: Buffer, r: StoredReport): Promise<Difference[]>`:
  - compares Orders rows by Reference and Cash Book rows by Entry ID, every column;
  - compares the Summary values by label;
  - normalises values: numbers via decimal compare after stripping `,`, spaces and `Rp`; dates as `YYYY-MM-DD`; text trimmed;
  - skips the Total row.

- [ ] Tests:
  - the untouched file → `[]`;
  - a file re-saved through exceljs with Profit written as the string `"30,000"` → `[]`;
  - an edited profit cell → one `changed`;
  - a deleted order row → one `missing`;
  - an extra row → one `added`;
  - a changed cash note → one `changed`;
  - Meta removed → `readReportNumber` gives null.
  - FAIL, then implement, then PASS.
- [ ] Commit `feat(reports): verify an edited Excel file against the archived report`.

### Task 5: Admin screens, routes, nav

**Files:**
- `app/admin/finance/page.tsx`: a "Create report" form for the current period (if `reports.create`) and links to Reports and Verify.
- `app/admin/finance/reports/page.tsx`: list with Excel / PDF links.
- `app/admin/finance/reports/[number]/[format]/route.ts`: `xlsx | pdf`; 403 without `finance.read`; 404 if unknown; audits `report.download`; `Content-Disposition: attachment; filename="<number>.<ext>"`; `Cache-Control: no-store`.
- `app/admin/finance/verify/page.tsx` + `verifyReportAction` in `actions.ts`.
- `layout.tsx`: the Finance nav already uses `finance.read`.
- `next.config.ts`: `serverExternalPackages` only if the build fails without it.

**Behaviour:**
- `createReportAction` redirects to `/admin/finance/reports?msg=Report LXF-… created`.
- **Verify page:**
  - a GET form `?number=` shows the header, the full sha and "Archive intact"/"Archive altered", plus the summary;
  - a POST upload (`<input type=file accept=".xlsx">`) runs the verify action, shows "Matches the server record" or a table of differences, and audits `report.verify`.

- [ ] Live e2e in `admin.spec.ts`, "finance reports":
  - the owner creates a report and sees `LXF-` in the flash;
  - Excel and PDF download with 200 and the right content types;
  - verify by number shows "Archive intact";
  - uploading the untouched xlsx shows "Matches the server record";
  - uploading an edited xlsx (changed in the test with exceljs) shows one difference;
  - an operator gets 403 on download and is redirected from the reports page;
  - the audit log shows `report.create`, `report.download` and `report.verify`.
- [ ] Run unit tests (db, web), tsc, build, site e2e and live e2e.
- [ ] Commit `feat(admin): finance reports (create, Excel and PDF downloads, verify)`.

### Task 6: Docs and deploy

- [ ] PRODUCT.md line; `deploy/server/README.md`: creating a finance user (`npm run admin create <email> finance`).
- [ ] Deploy and push. Then ask the user before creating any finance account on the server.

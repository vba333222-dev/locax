import type { FinanceSummary, StoredReport } from "@locax/db";

type Row = [label: string, key: keyof FinanceSummary];

/** One place for the report's English labels, shared by Excel, PDF and verification. Reports frozen before adjustment types keep these rows. */
export const SUMMARY_ROWS: Row[] = [
  ["Net profit", "netProfitIdr"],
  ["Order profit", "profitIdr"],
  ["Rate risk (not counted in profit)", "rateRiskIdr"],
  ["Completed orders", "orders"],
  ["USDT received", "usdt"],
  ["Paid out", "payoutIdr"],
  ["Expenses", "cashOutIdr"],
  ["Other income", "cashInIdr"],
  ["Capital in (not profit)", "capitalIdr"],
  ["Balance adjustments", "adjustmentsIdr"],
  ["Customer balances owed", "liabilityIdr"],
  ["Not completed (refunded, rejected, cancelled, expired)", "closedOther"],
  ["Orders priced at the quote rate (estimate)", "estimateOrders"],
];
const TYPED_ADJUSTMENTS: Row[] = [
  ["Balance corrections", "correctionsIdr"],
  ["Compensation to customers", "compensationIdr"],
  ["Balances paid in cash (not profit)", "cashPaidIdr"],
];

/** The summary rows for this report: a stored report keeps the rows it was made with, so it still verifies. */
export const summaryRows = (s: FinanceSummary): Row[] => (s.adjustmentsIdr !== undefined ? SUMMARY_ROWS : SUMMARY_ROWS.flatMap((row) => (row[1] === "adjustmentsIdr" ? TYPED_ADJUSTMENTS : [row])));
export const PROFIT_ROWS: Array<[label: string, key: keyof FinanceSummary, negate?: boolean]> = [
  ["Rate spread", "spreadIdr"],
  ["Service fee", "serviceIdr"],
  ["Network fee", "networkIdr"],
  ["Promo given", "promoIdr", true],
  ["Margin at the quote rate", "marginIdr"],
  ["Rate change, quote to deposit", "rateDiffIdr"],
  ["Order profit", "profitIdr"],
];
export const METHODS = ["cash", "bank", "ewallet", "atm"] as const;
export const METHOD_LABEL: Record<string, string> = { cash: "Cash delivery", bank: "Bank transfer", ewallet: "E-wallet", atm: "ATM cardless" };
export const CATEGORY_LABEL: Record<string, string> = {
  operational: "Operational", courier: "Courier", bank_atm_fees: "Bank / ATM fees", salary: "Salary", marketing: "Marketing", other: "Other expense",
  capital: "Capital (not profit)", other_income: "Other income",
};
export const ORDER_COLUMNS = ["Reference", "Completed (WITA)", "Method", "USDT", "Quote rate", "Deposit rate", "Completion rate", "Payout (IDR)", "Cost (IDR)", "Profit (IDR)", "Rate risk (IDR)", "Estimate"] as const;
export const CASH_COLUMNS = ["Entry ID", "Date", "Type", "Category", "Amount (IDR)", "Note", "Reverses", "Voided", "Created by"] as const;
export const VERIFY_NOTE = "The original data is kept on the LocaX server. Check this file in Admin > Finance > Verify.";
export const METHOD_NOTES = [
  "Order profit = USDT received × the market rate locked when the deposit was recorded − (payout − customer balance used). Each order is rounded to a whole rupiah.",
  "Estimate: the order has no locked deposit rate (it completed before rates were locked, or the feed was down); its quote rate is used.",
  "Rate risk = the change in value between the deposit and the payout. It is shown for monitoring and is not counted in profit.",
  "The courier fee is paid by the customer and is neither income nor cost.",
  "Net profit = order profit + other income − expenses − balance corrections − compensation. Capital put in and balances paid in cash are not profit.",
  "Cash book entries cannot be edited or deleted; a mistake is reversed by a correcting entry, and both stay in the report.",
];

const wita = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Makassar", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
export const witaTime = (iso: string) => `${wita.format(new Date(iso))} WITA`;
export const periodText = (r: Pick<StoredReport, "fromDay" | "toDay">) => (r.fromDay === r.toDay ? r.fromDay : `${r.fromDay} to ${r.toDay}`);
export const idr = (n: string) => (n.startsWith("-") ? "-Rp" + group(n.slice(1)) : "Rp" + group(n));
export const group = (n: string) => n.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

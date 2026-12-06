import type { ReportPayload, StoredReport } from "@locax/db";

/** A small archived report for tests: two orders, two cash entries (one voided by the other). */
export function fixtureReport(): StoredReport {
  const m = { orders: 0, usdt: "0", payoutIdr: "0", profitIdr: "0" };
  const payload: ReportPayload = {
    version: 1,
    number: "LXF-2026-12-0001",
    fromDay: "2026-12-01",
    toDay: "2026-12-31",
    generatedAt: "2026-12-06T04:00:00.000Z",
    generatedBy: "owner@locax.test",
    summary: {
      orders: 2, closedOther: 1, usdt: "150", payoutIdr: "2370000", costIdr: "2370000", marginIdr: "30000", rateDiffIdr: "10000", profitIdr: "40000",
      spreadIdr: "16800", serviceIdr: "48000", networkIdr: "33000", promoIdr: "0", courierIdr: "0", rateRiskIdr: "-5000", rateRiskOrders: 1, estimateOrders: 1,
      cashInIdr: "0", capitalIdr: "0", cashOutIdr: "0", adjustmentsIdr: "0", netProfitIdr: "40000", liabilityIdr: "0",
      byMethod: { cash: { orders: 1, usdt: "50", payoutIdr: "790000", profitIdr: "10000" }, bank: { orders: 1, usdt: "100", payoutIdr: "1580000", profitIdr: "30000" }, ewallet: m, atm: m },
    } as unknown as ReportPayload["summary"], // the shape stored before adjustment types (one adjustmentsIdr): old reports must keep working
    orders: [
      { reference: "LX-AAAAA-11111", payoutMethod: "bank", completedAt: "2026-12-05T03:00:00.000Z", usdt: "100", rateIdr: "16000.0000", depositRateIdr: "16100.0000", completeRateIdr: "16050.0000", payoutIdr: "1580000", costIdr: "1580000", profitIdr: "30000", rateRiskIdr: "-5000", estimate: false },
      { reference: "LX-BBBBB-22222", payoutMethod: "cash", completedAt: "2026-12-04T03:00:00.000Z", usdt: "50", rateIdr: "16000.0000", depositRateIdr: null, completeRateIdr: null, payoutIdr: "790000", costIdr: "790000", profitIdr: "10000", rateRiskIdr: null, estimate: true },
    ],
    cash: [
      { id: "11111111-1111-4111-8111-111111111111", occurredOn: "2026-12-03", direction: "out", category: "operational", amountIdr: "300000", note: "Office rent", reversesId: null, reversed: true, createdBy: "owner@locax.test", createdAt: "2026-12-03T02:00:00.000Z" },
      { id: "22222222-2222-4222-8222-222222222222", occurredOn: "2026-12-03", direction: "in", category: "operational", amountIdr: "300000", note: "Correction: Office rent", reversesId: "11111111-1111-4111-8111-111111111111", reversed: false, createdBy: "owner@locax.test", createdAt: "2026-12-03T02:05:00.000Z" },
    ],
  };
  return { number: payload.number, fromDay: payload.fromDay, toDay: payload.toDay, payload, sha256: "a".repeat(64), intact: true, createdBy: payload.generatedBy, createdAt: new Date(payload.generatedAt) };
}

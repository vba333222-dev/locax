import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import { fixtureReport } from "./fixture";
import { readReportNumber, verifyXlsx } from "./verify";
import { reportXlsx } from "./xlsx";

const r = fixtureReport();
async function edited(edit: (wb: ExcelJS.Workbook) => void): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load((await reportXlsx(r)) as never);
  edit(wb);
  return Buffer.from(await wb.xlsx.writeBuffer());
}
const orders = (wb: ExcelJS.Workbook) => wb.getWorksheet("Orders")!;

describe("report versions", () => {
  it("a report stored before adjustment types still renders and verifies with its own rows", async () => {
    const buf = await reportXlsx(r);
    expect(await verifyXlsx(buf, r)).toEqual([]);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buf as never);
    const labels: string[] = [];
    wb.getWorksheet("Summary")!.eachRow((row) => labels.push(String(row.getCell(1).value)));
    expect(labels).toContain("Balance adjustments");
    expect(labels).not.toContain("Balances paid in cash (not profit)");
  });
  it("a new report shows corrections, compensation and cash paid, and verifies", async () => {
    const n = fixtureReport();
    const { adjustmentsIdr: _, ...rest } = n.payload.summary as typeof n.payload.summary & { adjustmentsIdr?: string };
    n.payload.summary = { ...rest, correctionsIdr: "1000", compensationIdr: "2000", cashPaidIdr: "-3000" };
    const buf = await reportXlsx(n);
    expect(await verifyXlsx(buf, n)).toEqual([]);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buf as never);
    const labels: string[] = [];
    wb.getWorksheet("Summary")!.eachRow((row) => labels.push(String(row.getCell(1).value)));
    expect(labels).toEqual(expect.arrayContaining(["Balance corrections", "Compensation to customers", "Balances paid in cash (not profit)"]));
    expect(labels).not.toContain("Balance adjustments");
  });
});

describe("verifyXlsx", () => {
  it("finds nothing in the untouched file or one re-saved with figures typed as text", async () => {
    expect(await verifyXlsx(await reportXlsx(r), r)).toEqual([]);
    const asText = await edited((wb) => {
      orders(wb).getRow(2).getCell(10).value = "30,000";
      wb.getWorksheet("Cash Book")!.getRow(2).getCell(5).value = "Rp300,000";
    });
    expect(await verifyXlsx(asText, r)).toEqual([]);
  });

  it("reports an edited cell, a deleted row and an added row, once each", async () => {
    const buf = await edited((wb) => {
      const o = orders(wb);
      o.getRow(2).getCell(10).value = 99999;
      o.spliceRows(3, 1);
      o.insertRow(3, ["LX-ZZZZZ-99999", null, "Bank transfer", 1, 1, 1, 1, 1, 1, 1, null, "No"]);
    });
    const d = await verifyXlsx(buf, r);
    expect(d).toContainEqual({ sheet: "Orders", key: "LX-AAAAA-11111", column: "Profit (IDR)", file: "99999", server: "30000", kind: "changed" });
    expect(d).toContainEqual({ sheet: "Orders", key: "LX-BBBBB-22222", column: null, file: null, server: null, kind: "missing" });
    expect(d).toContainEqual({ sheet: "Orders", key: "LX-ZZZZZ-99999", column: null, file: null, server: null, kind: "added" });
    expect(d).toHaveLength(3);
  });

  it("checks the cash book and the summary figures", async () => {
    const buf = await edited((wb) => {
      wb.getWorksheet("Cash Book")!.getRow(2).getCell(6).value = "Office rent (paid)";
      const s = wb.getWorksheet("Summary")!;
      s.eachRow((row) => {
        if (row.getCell(1).value === "Net profit") row.getCell(2).value = 1;
      });
    });
    const d = await verifyXlsx(buf, r);
    expect(d).toContainEqual({ sheet: "Cash Book", key: "11111111-1111-4111-8111-111111111111", column: "Note", file: "Office rent (paid)", server: "Office rent", kind: "changed" });
    expect(d).toContainEqual({ sheet: "Summary", key: "Net profit", column: "Value", file: "1", server: "40000", kind: "changed" });
    expect(d).toHaveLength(2);
  });

  it("reads the report number from Meta, and null without it", async () => {
    expect(await readReportNumber(await reportXlsx(r))).toBe("LXF-2026-12-0001");
    expect(await readReportNumber(await edited((wb) => wb.removeWorksheet(wb.getWorksheet("Meta")!.id)))).toBeNull();
    expect(await readReportNumber(Buffer.from("not a zip"))).toBeNull();
  });
});

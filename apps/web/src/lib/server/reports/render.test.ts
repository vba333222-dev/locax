import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import { fixtureReport } from "./fixture";
import { reportPdf } from "./pdf";
import { reportXlsx } from "./xlsx";

describe("reportXlsx", () => {
  it("writes the four sheets with real numbers, SUM totals and a protected Meta sheet", async () => {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load((await reportXlsx(fixtureReport())) as never);
    expect(wb.worksheets.map((w) => w.name)).toEqual(["Summary", "Orders", "Cash Book", "Meta"]);
    const o = wb.getWorksheet("Orders")!;
    expect(o.getRow(1).getCell(1).value).toBe("Reference");
    expect(o.getRow(2).getCell(1).value).toBe("LX-AAAAA-11111");
    expect(o.getRow(2).getCell(10).value).toBe(30000);
    expect(o.getRow(3).getCell(6).value).toBe(null); // no deposit rate: estimate
    expect(o.getRow(3).getCell(12).value).toBe("Yes");
    expect((o.getRow(4).getCell(10).value as { formula: string }).formula).toBe("SUM(J2:J3)");
    const c = wb.getWorksheet("Cash Book")!;
    expect(c.getRow(3).getCell(6).value).toBe("Correction: Office rent");
    expect(c.getRow(2).getCell(8).value).toBe("Yes");
    const meta = wb.getWorksheet("Meta")!;
    expect(meta.getCell("B1").value).toBe("LXF-2026-12-0001");
    expect(meta.getCell("B2").value).toBe("a".repeat(64));
    expect((meta as unknown as { sheetProtection?: { sheet?: boolean } }).sheetProtection?.sheet).toBe(true);
    const s = wb.getWorksheet("Summary")!;
    const labels = s.getColumn(1).values.map(String);
    expect(labels).toContain("Net profit");
    expect(labels).toContain("Report number");
  });
});

describe("reportPdf", () => {
  it("renders a PDF titled with the report number", async () => {
    const pdf = await reportPdf(fixtureReport());
    expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
    expect(pdf.toString("latin1")).toContain("LXF-2026-12-0001");
    expect(pdf.length).toBeGreaterThan(5000);
  }, 60_000);
});

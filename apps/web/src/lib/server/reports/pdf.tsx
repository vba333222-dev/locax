import path from "node:path";
import { Document, Font, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import type { StoredReport } from "@locax/db";
import { CATEGORY_LABEL, METHOD_LABEL, METHOD_NOTES, METHODS, PROFIT_ROWS, summaryRows, VERIFY_NOTE, group, idr, periodText, witaTime } from "./labels";

const fonts = path.join(process.cwd(), "src/lib/font-files");
// static WOFF cuts (from @fontsource, OFL): the site's variable woff2 files default to their thinnest weight here
Font.register({ family: "Onest", fonts: [{ src: path.join(fonts, "pdf/onest-latin-400-normal.woff") }, { src: path.join(fonts, "pdf/onest-latin-600-normal.woff"), fontWeight: 600 }] });
Font.register({ family: "Geologica", fonts: [{ src: path.join(fonts, "pdf/geologica-latin-600-normal.woff"), fontWeight: 600 }] });
Font.registerHyphenationCallback((w) => [w]);

const INK = "#0B0E12";
const MUTED = "#5B6068";
const LINE = "#E3DFD6";
const EMBER = "#E8661A";
const s = StyleSheet.create({
  page: { paddingTop: 40, paddingBottom: 56, paddingHorizontal: 40, fontFamily: "Onest", fontSize: 9, color: INK },
  brand: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", borderBottomWidth: 2, borderBottomColor: EMBER, paddingBottom: 10 },
  logo: { fontFamily: "Geologica", fontWeight: 600, fontSize: 20 },
  x: { color: EMBER },
  title: { fontFamily: "Geologica", fontWeight: 600, fontSize: 16, marginTop: 14 },
  meta: { flexDirection: "row", flexWrap: "wrap", marginTop: 8 },
  metaItem: { width: "50%", marginBottom: 4 },
  label: { color: MUTED, fontSize: 8 },
  h2: { fontFamily: "Geologica", fontWeight: 600, fontSize: 11, marginTop: 18, marginBottom: 6 },
  tiles: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -3 },
  tile: { width: "33.33%", padding: 3 },
  tileIn: { borderWidth: 1, borderColor: LINE, borderRadius: 4, padding: 7, minHeight: 44 },
  tileValue: { fontFamily: "Geologica", fontWeight: 600, fontSize: 12, marginTop: 3 },
  row: { flexDirection: "row", borderBottomWidth: 0.5, borderBottomColor: LINE, paddingVertical: 3.5 },
  th: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: INK, paddingVertical: 4, color: MUTED, fontSize: 7.5, fontWeight: 600 },
  num: { textAlign: "right", paddingLeft: 4 },
  cell: { paddingLeft: 8 },
  note: { color: MUTED, fontSize: 8, marginBottom: 3 },
  signs: { flexDirection: "row", marginTop: 26, marginHorizontal: -8 },
  sign: { flex: 1, marginHorizontal: 8, borderTopWidth: 1, borderTopColor: INK, paddingTop: 4, height: 70, justifyContent: "flex-start" },
  footer: { position: "absolute", left: 40, right: 40, bottom: 24, flexDirection: "row", justifyContent: "space-between", fontSize: 7.5, color: MUTED, borderTopWidth: 0.5, borderTopColor: LINE, paddingTop: 6 },
});

const usdt = (n: string) => Number(n).toLocaleString("en-US", { maximumFractionDigits: 6 });
const rate = (n: string | null) => (n ? group(String(Math.round(Number(n)))) : "-");

function Table({ cols, rows }: { cols: Array<{ h: string; w: number; right?: boolean }>; rows: string[][] }) {
  return (
    <View>
      <View style={s.th} fixed>
        {cols.map((c, j) => (
          <Text key={c.h} style={[{ width: `${c.w}%` }, c.right ? s.num : j > 0 ? s.cell : {}]}>{c.h}</Text>
        ))}
      </View>
      {rows.map((r, i) => (
        <View key={i} style={s.row} wrap={false}>
          {r.map((v, j) => (
            <Text key={j} style={[{ width: `${cols[j]!.w}%` }, cols[j]!.right ? s.num : j > 0 ? s.cell : {}]}>{v}</Text>
          ))}
        </View>
      ))}
    </View>
  );
}

function ReportDoc({ r }: { r: StoredReport }) {
  const p = r.payload;
  const sum = p.summary;
  const tile = (label: string, key: keyof typeof sum) => {
    const v = String(sum[key]);
    return key === "usdt" ? usdt(v) : typeof sum[key] === "number" ? v : idr(v);
  };
  return (
    <Document title={r.number} author="LocaX" subject={`Finance report ${periodText(r)}`} creator="LocaX">
      <Page size="A4" style={s.page}>
        <View style={s.brand}>
          <Text style={s.logo}>
            Loca<Text style={s.x}>X</Text>
          </Text>
          <Text style={s.label}>{r.number}</Text>
        </View>
        <Text style={s.title}>Finance Report</Text>
        <View style={s.meta}>
          {[["Report number", r.number], ["Period (WITA)", periodText(r)], ["Created by", p.generatedBy], ["Created at", witaTime(p.generatedAt)], ["Fingerprint (SHA-256)", r.sha256]].map(([k, v]) => (
            <View key={k} style={k!.startsWith("Fingerprint") ? { width: "100%", marginBottom: 4 } : s.metaItem}>
              <Text style={s.label}>{k}</Text>
              <Text>{v}</Text>
            </View>
          ))}
        </View>
        <Text style={s.note}>{VERIFY_NOTE}</Text>

        <Text style={s.h2}>Summary</Text>
        <View style={s.tiles}>
          {summaryRows(sum).map(([label, key]) => (
            <View key={key} style={s.tile} wrap={false}>
              <View style={s.tileIn}>
                <Text style={s.label}>{label}</Text>
                <Text style={[s.tileValue, key === "netProfitIdr" ? { color: EMBER } : {}]}>{tile(label, key)}</Text>
              </View>
            </View>
          ))}
        </View>

        <View wrap={false}>
          <Text style={s.h2}>Where profit comes from</Text>
          <Table cols={[{ h: "Line", w: 70 }, { h: "Amount", w: 30, right: true }]} rows={PROFIT_ROWS.map(([l, k, neg]) => [l, idr(neg && sum[k] !== "0" ? `-${sum[k]}` : String(sum[k]))])} />
        </View>

        <View wrap={false}>
          <Text style={s.h2}>By payout method</Text>
          <Table
            cols={[{ h: "Method", w: 34 }, { h: "Orders", w: 12, right: true }, { h: "USDT", w: 16, right: true }, { h: "Paid out", w: 19, right: true }, { h: "Profit", w: 19, right: true }]}
            rows={METHODS.map((m) => { const v = sum.byMethod[m]; return [METHOD_LABEL[m]!, String(v.orders), usdt(v.usdt), idr(v.payoutIdr), idr(v.profitIdr)]; })}
          />
        </View>

        <Text style={s.h2}>Cash book</Text>
        {p.cash.length === 0 ? (
          <Text style={s.note}>No entries in this period.</Text>
        ) : (
          <Table
            cols={[{ h: "Date", w: 12 }, { h: "Type", w: 10 }, { h: "Category", w: 16 }, { h: "Note", w: 32 }, { h: "Amount", w: 16, right: true }, { h: "Status", w: 14 }]}
            rows={p.cash.map((e) => [e.occurredOn, e.direction === "in" ? "Income" : "Expense", CATEGORY_LABEL[e.category] ?? e.category, e.note, idr(e.amountIdr), e.reversesId ? "Correction" : e.reversed ? "Voided" : ""])}
          />
        )}

        <Text style={s.h2} minPresenceAhead={80}>Completed orders ({p.orders.length})</Text>
        {p.orders.length === 0 ? (
          <Text style={s.note}>No completed orders in this period.</Text>
        ) : (
          <Table
            cols={[{ h: "Reference", w: 16 }, { h: "Completed", w: 16 }, { h: "Method", w: 11 }, { h: "USDT", w: 9, right: true }, { h: "Quote", w: 8, right: true }, { h: "Deposit", w: 9, right: true }, { h: "Cost", w: 11, right: true }, { h: "Profit", w: 10, right: true }, { h: "Rate risk", w: 10, right: true }]}
            rows={p.orders.map((o) => [o.reference, o.completedAt ? witaTime(o.completedAt).replace(" WITA", "") : "-", METHOD_LABEL[o.payoutMethod] ?? o.payoutMethod, usdt(o.usdt), rate(o.rateIdr), o.estimate ? "estimate" : rate(o.depositRateIdr), idr(o.costIdr), idr(o.profitIdr), o.rateRiskIdr === null ? "-" : idr(o.rateRiskIdr)])}
          />
        )}

        <View wrap={false}>
          <Text style={s.h2}>Method notes</Text>
          {METHOD_NOTES.map((n) => (
            <Text key={n} style={s.note}>• {n}</Text>
          ))}
          <View style={s.signs}>
            {["Prepared by", "Checked by", "Approved by"].map((t) => (
              <View key={t} style={s.sign}>
                <Text style={s.label}>{t}</Text>
                <Text style={[s.label, { marginTop: 40 }]}>Name / date</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={s.footer} fixed>
          <Text>{r.number} · {r.sha256.slice(0, 16)}</Text>
          <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}

/** The archived report as a print-ready A4 PDF for the owner. */
export async function reportPdf(r: StoredReport): Promise<Buffer> {
  return renderToBuffer(<ReportDoc r={r} />);
}

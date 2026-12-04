import { locations } from "@locax/db";
import { requireAdmin } from "@/lib/server/admin";
import { saveLocationAction } from "../actions";
import { btnCls, checkCls, Flash, inputCls, PageTitle, Panel } from "../_ui";

export const metadata = { title: "Locations" };

export default async function LocationsPage({ searchParams }: { searchParams: Promise<{ msg?: string; err?: string }> }) {
  const { db } = await requireAdmin("settings.write");
  const sp = await searchParams;
  const rows = await db.select().from(locations).orderBy(locations.slug);
  return (
    <>
      <Flash msg={sp.msg} err={sp.err} />
      <PageTitle title="Delivery areas" sub="Courier fee per area. “Delivers” offers cash delivery there; “Listed” shows the area on the site." />
      <div className="grid gap-3">
        {rows.map((l) => (
          <Panel key={l.slug}>
            <form action={saveLocationAction} aria-label={l.slug} className="grid items-end gap-4 sm:grid-cols-[minmax(0,1fr)_12rem_auto_auto_auto]">
              <input type="hidden" name="slug" value={l.slug} />
              <div>
                <p className="font-dusk-display text-lg font-semibold text-mist-50">{l.name}</p>
                <p className="text-sm text-mist-300">{l.delivery && l.enabled ? "Cash delivery offered" : l.enabled ? "Listed, no delivery" : "Hidden"}</p>
              </div>
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-mist-200">Courier fee (IDR)</span>
                <input name="courierFeeIdr" defaultValue={l.courierFeeIdr} inputMode="numeric" autoComplete="off" className={`${inputCls} tabular-nums`} />
              </label>
              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-medium text-mist-100"><input type="checkbox" name="delivery" defaultChecked={l.delivery} className={checkCls} /> Delivers</label>
              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-medium text-mist-100"><input type="checkbox" name="enabled" defaultChecked={l.enabled} className={checkCls} /> Listed</label>
              <button className={btnCls}>Save</button>
            </form>
          </Panel>
        ))}
      </div>
    </>
  );
}

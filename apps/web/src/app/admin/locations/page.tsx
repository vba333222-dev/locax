import { locations } from "@locax/db";
import { requireAdmin } from "@/lib/server/admin";
import { saveLocationAction } from "../actions";
import { btnCls, Flash, inputCls, Panel } from "../_ui";

export default async function LocationsPage({ searchParams }: { searchParams: Promise<{ msg?: string; err?: string }> }) {
  const { db } = await requireAdmin("settings.write");
  const sp = await searchParams;
  const rows = await db.select().from(locations).orderBy(locations.slug);
  return (
    <Panel title="Delivery areas">
      <Flash msg={sp.msg} err={sp.err} />
      <div className="space-y-3">
        {rows.map((l) => (
          <form key={l.slug} action={saveLocationAction} aria-label={l.slug} className="flex flex-wrap items-center gap-4 border-b border-almond-400/60 pb-3">
            <input type="hidden" name="slug" value={l.slug} />
            <span className="w-28 font-semibold">{l.name}</span>
            <label className="text-sm">Courier fee (IDR) <input name="courierFeeIdr" defaultValue={l.courierFeeIdr} inputMode="numeric" className={inputCls + " !w-36"} /></label>
            <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="delivery" defaultChecked={l.delivery} className="size-5 accent-cypress-900" /> Delivers</label>
            <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="enabled" defaultChecked={l.enabled} className="size-5 accent-cypress-900" /> Listed</label>
            <button className={btnCls}>Save</button>
          </form>
        ))}
      </div>
    </Panel>
  );
}

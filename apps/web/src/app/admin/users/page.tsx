import { ADMIN_ROLES, listAdmins } from "@locax/db";
import { requireAdmin } from "@/lib/server/admin";
import { changeAdminPasswordAction, changeAdminRoleAction } from "../actions";
import { btnCls, Field, Flash, inputCls, PageTitle, Panel, selectCls, when } from "../_ui";

export const metadata = { title: "Admins" };

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ msg?: string; err?: string }> }) {
  const { user, db } = await requireAdmin("users.write");
  const sp = await searchParams;
  const rows = await listAdmins(db);
  return (
    <div className="space-y-5">
      <Flash msg={sp.msg} err={sp.err} />
      <PageTitle title="Admins" sub="Changing a password or a role signs that person out everywhere. Both are saved to the audit log." />
      {rows.map((a) => {
        const me = a.email === user.email;
        return (
          <Panel key={a.id} title={a.email} description={`${a.disabled ? "Disabled · " : ""}${me ? "You · " : ""}added ${when(a.createdAt)}`}>
            <div className="grid gap-6 lg:grid-cols-2">
              <form action={changeAdminRoleAction} className="flex flex-wrap items-end gap-3" aria-label={`Role of ${a.email}`}>
                <input type="hidden" name="email" value={a.email} />
                <Field label="Role" hint={me ? "You cannot change your own role." : undefined}>
                  <select name="role" defaultValue={a.role} disabled={me} className={selectCls}>
                    {ADMIN_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </Field>
                <button className={btnCls} disabled={me}>Change role</button>
              </form>
              <form action={changeAdminPasswordAction} className="grid gap-3 sm:grid-cols-2" aria-label={`Password of ${a.email}`}>
                <input type="hidden" name="email" value={a.email} />
                <Field label="New password" hint="At least 12 characters."><input name="password" type="password" autoComplete="new-password" minLength={12} required className={inputCls} /></Field>
                <Field label="Repeat it"><input name="confirm" type="password" autoComplete="new-password" minLength={12} required className={inputCls} /></Field>
                <button className={`${btnCls} sm:col-span-2`}>Change password{me ? " (signs you out)" : ""}</button>
              </form>
            </div>
          </Panel>
        );
      })}
    </div>
  );
}

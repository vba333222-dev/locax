import { money } from "../_ui";

export const ruleText = (p: { kind: string; value: string }) => (p.kind === "percent" ? `${p.value.replace(/\.?0+$/, "")}% of the service fee` : `IDR ${money(p.value.split(".")[0]!)} bonus`);

export function promoState(p: { active: boolean; expiresAt: Date | null; maxUses: number | null; uses: number }, now = Date.now()) {
  if (!p.active) return { label: "Off", cls: "bg-mist-50/[0.06] text-mist-300" };
  if (p.expiresAt && p.expiresAt.getTime() <= now) return { label: "Ended", cls: "bg-mist-50/[0.06] text-mist-300" };
  if (p.maxUses !== null && p.uses >= p.maxUses) return { label: "Used up", cls: "bg-ember-500/15 text-ember-300" };
  return { label: "Live", cls: "bg-dusk-300/15 text-dusk-300" };
}

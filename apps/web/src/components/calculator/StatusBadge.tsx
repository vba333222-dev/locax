import { WhenOpen } from "@/components/layout/OrderingStatus";
import { Badge } from "@/components/ui/Badge";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { DemoLocation } from "@/lib/demo-config";

const statusTone = { available: "success", limited: "warning", soon: "neutral" } as const;

/** "Accepting orders" is only said while ordering is really open. */
export function StatusBadge({ status, dict }: { status: DemoLocation["status"]; dict: Dictionary["locations"] }) {
  const plain = (
    <Badge tone={statusTone[status]} dot>
      {dict.status[status]}
    </Badge>
  );
  if (status !== "available") return plain;
  return <WhenOpen open={plain} closed={<Badge tone="neutral" dot>{dict.status.planned}</Badge>} />;
}

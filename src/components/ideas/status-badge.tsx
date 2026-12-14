import { Badge } from "@/components/ui/badge";
import type { IdeaStatus } from "@/generated/prisma/enums";
import { cn } from "@/lib/utils";

const STYLES: Record<IdeaStatus, { label: string; className: string }> = {
  PENDING: { label: "Pending review", className: "bg-amber-100 text-amber-900" },
  APPROVED: { label: "Approved", className: "bg-emerald-100 text-emerald-900" },
  REJECTED: { label: "Rejected", className: "bg-red-100 text-red-900" },
  ARCHIVED: { label: "Archived", className: "bg-muted text-muted-foreground" },
};

export function StatusBadge({ status }: { status: IdeaStatus }) {
  const { label, className } = STYLES[status];
  return <Badge className={cn(className)}>{label}</Badge>;
}

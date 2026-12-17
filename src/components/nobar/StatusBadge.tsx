import { CheckCircle2, CircleDashed, Clock3 } from "lucide-react";

import { STATUS_LABEL } from "@/lib/nobar/logic";
import type { Session, Status } from "@/lib/nobar/types";
import { cn } from "@/lib/utils";

const pill =
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap";

const tone = {
  success: "border-success-border bg-success-soft text-success",
  warning: "border-warning-border bg-warning-soft text-warning",
  danger: "border-danger-border bg-danger-soft text-danger",
  info: "border-primary/20 bg-accent text-accent-foreground",
  neutral: "border-border bg-muted text-muted-foreground",
} as const;

const statusTone: Record<Status, keyof typeof tone> = {
  lunas: "success",
  menunggu: "warning",
  belum: "danger",
};
const statusIcon = { lunas: CheckCircle2, menunggu: Clock3, belum: CircleDashed };

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  const Icon = statusIcon[status];
  return (
    <span className={cn(pill, tone[statusTone[status]], className)}>
      <Icon className="size-3.5" aria-hidden />
      {STATUS_LABEL[status]}
    </span>
  );
}

export function Pill({
  children,
  variant = "neutral",
  className,
}: {
  children: React.ReactNode;
  variant?: keyof typeof tone;
  className?: string;
}) {
  return <span className={cn(pill, tone[variant], className)}>{children}</span>;
}

export function ketersediaan(sesi: Session): { label: string; variant: keyof typeof tone } {
  if (!sesi.buka) return { label: "Ditutup", variant: "neutral" };
  if (sesi.sisa <= 0) return { label: "Penuh", variant: "danger" };
  if (sesi.sisa <= 5) return { label: `Sisa ${sesi.sisa} kursi`, variant: "warning" };
  return { label: "Tersedia", variant: "success" };
}

export function bisaDipesan(sesi: Session): boolean {
  return sesi.buka && sesi.sisa > 0;
}

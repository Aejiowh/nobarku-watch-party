import { Clapperboard, Trees } from "lucide-react";

import type { Session } from "@/lib/nobar/types";
import { cn } from "@/lib/utils";

import { POSTERS } from "./posters";

export function Poster({
  sesi,
  className,
  eager = false,
}: {
  sesi: Session;
  className?: string;
  eager?: boolean;
}) {
  const src = sesi.poster ? POSTERS[sesi.poster] : undefined;
  if (src) {
    return (
      <img
        src={src}
        alt={`Poster ${sesi.judul}`}
        width={960}
        height={720}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        className={cn("size-full object-cover", className)}
      />
    );
  }
  const Icon = sesi.tipe === "bioskop" ? Clapperboard : Trees;
  return (
    <div
      className={cn(
        "flex size-full flex-col items-center justify-center gap-2 bg-accent text-accent-foreground",
        className,
      )}
    >
      <Icon className="size-10" aria-hidden />
      <span className="px-4 text-center text-xs font-semibold tracking-wide uppercase">
        Sesi Baru
      </span>
    </div>
  );
}

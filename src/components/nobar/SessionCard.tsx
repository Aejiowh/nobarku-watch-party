import { CalendarDays, MapPin, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatWaktu, rupiah } from "@/lib/nobar/format";
import { hargaPerKursi, PACKAGE_IDS, PACKAGES, TYPE_LABEL } from "@/lib/nobar/logic";
import type { PackageId, Session } from "@/lib/nobar/types";

import { Poster } from "./Poster";
import { ketersediaan, Pill } from "./StatusBadge";

export function SessionCard({
  sesi,
  eager,
  onOpen,
}: {
  sesi: Session;
  eager: boolean;
  onOpen: (paket: PackageId) => void;
}) {
  const k = ketersediaan(sesi);
  const terisi = Math.round(((sesi.kuota - sesi.sisa) / sesi.kuota) * 100);
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift">
      <button
        type="button"
        onClick={() => onOpen("tiket")}
        aria-label={`Lihat detail ${sesi.judul}`}
        className="relative block aspect-[4/3] w-full cursor-pointer overflow-hidden bg-muted text-left focus-visible:outline-2 focus-visible:outline-ring"
      >
        <Poster sesi={sesi} eager={eager} />
        <span className="absolute top-3 left-3">
          <Pill variant="info" className="bg-card/95 shadow-xs">
            {TYPE_LABEL[sesi.tipe]}
          </Pill>
        </span>
        <span className="absolute top-3 right-3">
          <Pill variant={k.variant} className="shadow-xs">
            {k.label}
          </Pill>
        </span>
      </button>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="space-y-2">
          <h3 className="text-lg leading-snug font-bold text-foreground">{sesi.judul}</h3>
          <dl className="space-y-1.5 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <CalendarDays className="size-4 shrink-0 text-primary" aria-hidden />
              <dd>{formatWaktu(sesi.waktu)}</dd>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="size-4 shrink-0 text-primary" aria-hidden />
              <dd className="min-w-0 truncate">{sesi.lokasi}</dd>
            </div>
            <div className="flex items-center gap-2">
              <Users className="size-4 shrink-0 text-primary" aria-hidden />
              <dd>
                Sisa <span className="font-semibold text-foreground">{sesi.sisa}</span> dari{" "}
                {sesi.kuota} kursi
              </dd>
            </div>
          </dl>
          <div
            className="h-1.5 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label="Kuota terisi"
            aria-valuenow={terisi}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="h-full rounded-full bg-primary" style={{ width: `${terisi}%` }} />
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Pilihan paket
          </p>
          <ul className="space-y-1.5">
            {PACKAGE_IDS.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => onOpen(id)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border bg-background px-3 py-2 text-left text-sm transition-colors duration-200 hover:border-primary/40 hover:bg-accent"
                >
                  <span className="min-w-0 truncate font-medium text-foreground">
                    {PACKAGES[id].label}
                  </span>
                  <span className="shrink-0 font-semibold text-primary">
                    {rupiah(hargaPerKursi(sesi.harga, id))}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t pt-4">
          <div>
            <p className="text-xs text-muted-foreground">Mulai dari</p>
            <p className="text-xl font-extrabold text-foreground">
              {rupiah(sesi.harga)}
              <span className="text-sm font-medium text-muted-foreground"> /kursi</span>
            </p>
          </div>
          <Button onClick={() => onOpen("tiket")} variant="outline" className="rounded-full">
            Lihat Detail
          </Button>
        </div>
      </div>
    </article>
  );
}

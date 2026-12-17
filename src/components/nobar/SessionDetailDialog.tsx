import { ArrowRight, CalendarDays, Check, MapPin, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatWaktu, rupiah } from "@/lib/nobar/format";
import { hargaPerKursi, PACKAGE_IDS, PACKAGES, TYPE_LABEL } from "@/lib/nobar/logic";
import type { PackageId, Session } from "@/lib/nobar/types";
import { cn } from "@/lib/utils";

import { Poster } from "./Poster";
import { bisaDipesan, ketersediaan, Pill } from "./StatusBadge";

export function SessionDetailDialog({
  sesi,
  paket,
  onPaket,
  onClose,
  onLanjut,
}: {
  sesi: Session | null;
  paket: PackageId;
  onPaket: (p: PackageId) => void;
  onClose: () => void;
  onLanjut: () => void;
}) {
  return (
    <Dialog open={sesi !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92dvh] max-w-xl gap-0 overflow-y-auto rounded-2xl bg-card p-0 sm:rounded-2xl">
        {sesi && (
          <>
            <div className="aspect-[16/9] w-full overflow-hidden bg-muted">
              <Poster sesi={sesi} eager />
            </div>
            <div className="space-y-5 p-6">
              <DialogHeader className="space-y-2 text-left">
                <div className="flex flex-wrap gap-2">
                  <Pill variant="info">{TYPE_LABEL[sesi.tipe]}</Pill>
                  <Pill variant={ketersediaan(sesi).variant}>{ketersediaan(sesi).label}</Pill>
                </div>
                <DialogTitle className="text-xl leading-snug font-bold">{sesi.judul}</DialogTitle>
                <DialogDescription>{sesi.deskripsi}</DialogDescription>
              </DialogHeader>

              <ul className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                <li className="flex items-center gap-2">
                  <CalendarDays className="size-4 shrink-0 text-primary" aria-hidden />
                  {formatWaktu(sesi.waktu)}
                </li>
                <li className="flex items-center gap-2">
                  <Users className="size-4 shrink-0 text-primary" aria-hidden />
                  Sisa {sesi.sisa} dari {sesi.kuota} kursi
                </li>
                <li className="flex items-center gap-2 sm:col-span-2">
                  <MapPin className="size-4 shrink-0 text-primary" aria-hidden />
                  {sesi.lokasi}
                </li>
              </ul>

              <fieldset className="space-y-2">
                <legend className="mb-2 text-sm font-semibold text-foreground">Pilih paket</legend>
                {PACKAGE_IDS.map((id) => {
                  const aktif = id === paket;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={aktif}
                      onClick={() => onPaket(id)}
                      className={cn(
                        "flex w-full cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors duration-200",
                        aktif
                          ? "border-primary bg-accent"
                          : "bg-background hover:border-primary/40",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-5 shrink-0 items-center justify-center rounded-full border",
                          aktif
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card",
                        )}
                      >
                        {aktif && <Check className="size-3" aria-hidden />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-foreground">
                          {PACKAGES[id].label}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {PACKAGES[id].deskripsi}
                        </span>
                      </span>
                      <span className="shrink-0 text-right">
                        <span className="block text-sm font-bold text-primary">
                          {rupiah(hargaPerKursi(sesi.harga, id))}
                        </span>
                        <span className="block text-xs text-muted-foreground">/kursi</span>
                      </span>
                    </button>
                  );
                })}
              </fieldset>

              <Button
                size="lg"
                className="h-12 w-full rounded-full text-base"
                disabled={!bisaDipesan(sesi)}
                onClick={onLanjut}
              >
                {bisaDipesan(sesi) ? (
                  <>
                    Pilih &amp; Lanjut Booking <ArrowRight aria-hidden />
                  </>
                ) : sesi.buka ? (
                  "Kuota Sudah Penuh"
                ) : (
                  "Sesi Ditutup"
                )}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

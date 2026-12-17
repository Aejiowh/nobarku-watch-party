import { createFileRoute } from "@tanstack/react-router";
import {
  Armchair,
  BadgeCheck,
  CircleDashed,
  Hourglass,
  Plus,
  Ticket,
  Users,
  Wallet,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { toast } from "sonner";

import { ketersediaan, Pill, StatusBadge } from "@/components/nobar/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { formatWaktu, rupiah } from "@/lib/nobar/format";
import {
  METHODS,
  PACKAGES,
  ringkasan,
  STATUS_IDS,
  STATUS_LABEL,
  TYPE_LABEL,
  ZONES,
} from "@/lib/nobar/logic";
import { useNobar } from "@/lib/nobar/store";
import type { Session, SessionType, Status } from "@/lib/nobar/types";
import { cn } from "@/lib/utils";

interface AdminSearch {
  status?: Status;
}

export const Route = createFileRoute("/admin")({
  validateSearch: (search: Record<string, unknown>): AdminSearch => {
    const s = search["status"];
    return s === "lunas" || s === "menunggu" || s === "belum" ? { status: s } : {};
  },
  head: () => ({
    meta: [
      { title: "Dashboard Admin — NobarKu" },
      {
        name: "description",
        content:
          "Kelola sesi nobar, kuota kursi, dan verifikasi pembayaran peserta dari dashboard host NobarKu.",
      },
      { property: "og:title", content: "Dashboard Admin — NobarKu" },
      {
        property: "og:description",
        content: "Pantau slot terjual, dana terkumpul, dan verifikasi pembayaran peserta nobar.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const store = useNobar();
  const { state } = store;
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [formBuka, setFormBuka] = useState(false);

  const r = ringkasan(state);
  const filter = search.status;
  const daftar = filter ? state.bookings.filter((b) => b.status === filter) : state.bookings;
  const hitung = (s: Status) => state.bookings.filter((b) => b.status === s).length;

  const metrik = [
    {
      label: "Total Slot Terjual",
      nilai: `${r.slotTerjual} kursi`,
      ket: "Dari semua sesi",
      icon: Ticket,
    },
    {
      label: "Dana Terkumpul",
      nilai: rupiah(r.danaTerkumpul),
      ket: "Pembayaran lunas",
      icon: Wallet,
    },
    {
      label: "Menunggu Verifikasi",
      nilai: `${r.menunggu} booking`,
      ket: `${rupiah(r.danaMenunggu)} perlu dicek`,
      icon: Hourglass,
    },
    {
      label: "Sisa Kuota Aktif",
      nilai: `${r.sisaAktif} kursi`,
      ket: "Di sesi yang dibuka",
      icon: Armchair,
    },
  ];

  const setStatus = (id: string, nama: string, status: Status) => {
    const res = store.ubahStatus(id, status);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success(
      status === "lunas" ? `Pembayaran ${nama} diverifikasi lunas` : `${nama} ditandai belum bayar`,
    );
  };

  return (
    <div className="mx-auto max-w-6xl animate-in px-4 py-8 duration-200 fade-in sm:px-6 sm:py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-primary">Dashboard Admin</p>
          <h1 className="mt-2 text-3xl leading-tight font-extrabold tracking-tight text-foreground">
            Kelola sesi, kuota &amp; pembayaran
          </h1>
        </div>
        <Button className="h-11 rounded-full px-5" onClick={() => setFormBuka(true)}>
          <Plus aria-hidden /> Tambah Sesi Nobar
        </Button>
      </header>

      <section
        aria-label="Ringkasan"
        className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      >
        {metrik.map((m) => (
          <div key={m.label} className="rounded-2xl border bg-card p-4 shadow-card sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-muted-foreground sm:text-sm">{m.label}</p>
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                <m.icon className="size-4" aria-hidden />
              </span>
            </div>
            <p className="mt-3 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              {m.nilai}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{m.ket}</p>
          </div>
        ))}
      </section>

      <section className="mt-10" aria-labelledby="judul-peserta">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="judul-peserta" className="text-xl font-bold text-foreground">
            Peserta &amp; Pembayaran
          </h2>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter status">
            {([undefined, ...STATUS_IDS] as const).map((s) => {
              const aktif = s === filter;
              return (
                <button
                  key={s ?? "semua"}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() =>
                    void navigate({
                      to: ".",
                      search: s ? { status: s } : {},
                      replace: true,
                      resetScroll: false,
                    })
                  }
                  className={cn(
                    "cursor-pointer rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors duration-200",
                    aktif
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
                  )}
                >
                  {s ? STATUS_LABEL[s] : "Semua"}{" "}
                  <span className="opacity-70">{s ? hitung(s) : state.bookings.length}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border bg-card shadow-card">
          <div className="hidden grid-cols-[1.3fr_1.5fr_1fr_0.8fr_auto] gap-4 border-b bg-muted/60 px-5 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase lg:grid">
            <span>Peserta</span>
            <span>Sesi &amp; paket</span>
            <span>Pembayaran</span>
            <span>Status</span>
            <span className="w-[19rem] text-right">Aksi cepat</span>
          </div>
          {daftar.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
              <Users className="size-8 text-muted-foreground" aria-hidden />
              <p className="font-semibold text-foreground">Tidak ada peserta di status ini</p>
            </div>
          ) : (
            <ul className="divide-y">
              {daftar.map((b) => {
                const s = state.sessions.find((x) => x.id === b.sessionId);
                return (
                  <li
                    key={b.id}
                    data-testid="baris-peserta"
                    className="grid gap-3 px-5 py-4 lg:grid-cols-[1.3fr_1.5fr_1fr_0.8fr_auto] lg:items-center lg:gap-4"
                  >
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 lg:block">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">{b.nama}</p>
                        <p className="text-xs text-muted-foreground">
                          {b.jumlah} kursi • {ZONES[b.zona].label}
                        </p>
                      </div>
                      <StatusBadge status={b.status} className="lg:hidden" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {s?.judul ?? "Sesi tidak tersedia"}
                      </p>
                      <p className="text-xs text-muted-foreground">{PACKAGES[b.paket].label}</p>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground">{rupiah(b.total)}</p>
                      <p className="text-xs text-muted-foreground">{METHODS[b.metode].label}</p>
                    </div>
                    <div className="hidden lg:block">
                      <StatusBadge status={b.status} />
                    </div>
                    <div className="flex flex-wrap gap-2 lg:w-[19rem] lg:justify-end">
                      <Button
                        size="sm"
                        className="rounded-full"
                        disabled={b.status === "lunas"}
                        onClick={() => setStatus(b.id, b.nama, "lunas")}
                      >
                        <BadgeCheck aria-hidden /> Verifikasi Lunas
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-full"
                        disabled={b.status === "belum"}
                        onClick={() => setStatus(b.id, b.nama, "belum")}
                      >
                        <CircleDashed aria-hidden /> Tandai Belum Bayar
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      <section className="mt-10" aria-labelledby="judul-sesi">
        <h2 id="judul-sesi" className="text-xl font-bold text-foreground">
          Sesi &amp; Kuota
        </h2>
        <ul className="mt-4 grid gap-4 md:grid-cols-2">
          {state.sessions.map((s) => (
            <SesiRow key={s.id} sesi={s} />
          ))}
        </ul>
      </section>

      <TambahSesiDialog open={formBuka} onOpenChange={setFormBuka} />
    </div>
  );
}

function SesiRow({ sesi }: { sesi: Session }) {
  const store = useNobar();
  const [draf, setDraf] = useState(String(sesi.sisa));
  useEffect(() => setDraf(String(sesi.sisa)), [sesi.sisa]);
  const k = ketersediaan(sesi);
  const berubah = draf.trim() !== String(sesi.sisa);

  const simpan = (e: FormEvent) => {
    e.preventDefault();
    const res = store.ubahSisa(sesi.id, draf.trim() === "" ? Number.NaN : Number(draf));
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success("Sisa kuota diperbarui", { description: sesi.judul });
  };

  return (
    <li data-testid="baris-sesi" className="rounded-2xl border bg-card p-5 shadow-card">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <p className="truncate font-bold text-foreground">{sesi.judul}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {TYPE_LABEL[sesi.tipe]} • {formatWaktu(sesi.waktu)}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {sesi.lokasi} • {rupiah(sesi.harga)}
          </p>
        </div>
        <Pill variant={k.variant}>{k.label}</Pill>
      </div>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-t pt-4">
        <form onSubmit={simpan} className="flex items-end gap-2">
          <div>
            <Label htmlFor={`sisa-${sesi.id}`} className="text-xs text-muted-foreground">
              Sisa kuota (dari {sesi.kuota})
            </Label>
            <Input
              id={`sisa-${sesi.id}`}
              type="number"
              inputMode="numeric"
              min={0}
              max={sesi.kuota}
              value={draf}
              onChange={(e) => setDraf(e.target.value)}
              className="mt-1.5 h-10 w-24 rounded-xl bg-background text-base md:text-base"
            />
          </div>
          <Button type="submit" variant="outline" className="h-10 rounded-full" disabled={!berubah}>
            Simpan
          </Button>
        </form>
        <div className="flex items-center gap-2.5">
          <Label htmlFor={`buka-${sesi.id}`} className="text-sm font-medium">
            {sesi.buka ? "Sesi dibuka" : "Sesi ditutup"}
          </Label>
          <Switch
            id={`buka-${sesi.id}`}
            checked={sesi.buka}
            onCheckedChange={() => {
              const res = store.toggleBuka(sesi.id);
              if (res.ok)
                toast.success(sesi.buka ? "Sesi ditutup untuk booking" : "Sesi dibuka kembali", {
                  description: sesi.judul,
                });
            }}
          />
        </div>
      </div>
    </li>
  );
}

const KOSONG = {
  judul: "",
  tipe: "bioskop" as SessionType,
  waktu: "",
  lokasi: "",
  kuota: "",
  harga: "",
};
const fieldClass = "mt-1.5 h-11 rounded-xl bg-background text-base md:text-base";

function TambahSesiDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const store = useNobar();
  const [f, setF] = useState(KOSONG);
  const [galat, setGalat] = useState<string | null>(null);
  const set = (patch: Partial<typeof KOSONG>) => {
    setF((v) => ({ ...v, ...patch }));
    setGalat(null);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const res = store.tambahSesi({
      judul: f.judul,
      tipe: f.tipe,
      waktu: f.waktu,
      lokasi: f.lokasi,
      kuota: f.kuota.trim() === "" ? Number.NaN : Number(f.kuota),
      harga: f.harga.trim() === "" ? Number.NaN : Number(f.harga),
    });
    if (!res.ok) {
      setGalat(res.error);
      toast.error(res.error);
      return;
    }
    toast.success("Sesi nobar ditambahkan", { description: f.judul.trim() });
    setF(KOSONG);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto rounded-2xl bg-card sm:rounded-2xl">
        <DialogHeader>
          <DialogTitle>Tambah Sesi Nobar</DialogTitle>
          <DialogDescription>Sesi baru langsung tampil di etalase peserta.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
          <div className="sm:col-span-2">
            <Label htmlFor="f-judul">Judul film / acara</Label>
            <Input
              id="f-judul"
              value={f.judul}
              onChange={(e) => set({ judul: e.target.value })}
              placeholder="cth. Nobar Horor Kamis Malam"
              maxLength={80}
              className={fieldClass}
            />
          </div>
          <div>
            <Label htmlFor="f-tipe">Tipe sesi</Label>
            <select
              id="f-tipe"
              value={f.tipe}
              onChange={(e) =>
                set({ tipe: e.target.value === "komunitas" ? "komunitas" : "bioskop" })
              }
              className="mt-1.5 h-11 w-full rounded-xl border border-input bg-background px-3 text-base focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-hidden"
            >
              <option value="bioskop">{TYPE_LABEL.bioskop}</option>
              <option value="komunitas">{TYPE_LABEL.komunitas}</option>
            </select>
          </div>
          <div>
            <Label htmlFor="f-waktu">Tanggal &amp; jam</Label>
            <Input
              id="f-waktu"
              type="datetime-local"
              value={f.waktu}
              onChange={(e) => set({ waktu: e.target.value })}
              className={fieldClass}
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="f-lokasi">Venue / lokasi</Label>
            <Input
              id="f-lokasi"
              value={f.lokasi}
              onChange={(e) => set({ lokasi: e.target.value })}
              placeholder="cth. Bioskop Kemang • Studio 2"
              maxLength={80}
              className={fieldClass}
            />
          </div>
          <div>
            <Label htmlFor="f-kuota">Total kuota (kursi)</Label>
            <Input
              id="f-kuota"
              type="number"
              inputMode="numeric"
              min={1}
              value={f.kuota}
              onChange={(e) => set({ kuota: e.target.value })}
              placeholder="30"
              className={fieldClass}
            />
          </div>
          <div>
            <Label htmlFor="f-harga">Harga dasar (Rp)</Label>
            <Input
              id="f-harga"
              type="number"
              inputMode="numeric"
              min={0}
              step={1000}
              value={f.harga}
              onChange={(e) => set({ harga: e.target.value })}
              placeholder="45000"
              className={fieldClass}
            />
          </div>
          {galat && (
            <p
              role="alert"
              className="rounded-lg border border-danger-border bg-danger-soft px-3 py-2 text-sm text-danger sm:col-span-2"
            >
              {galat}
            </p>
          )}
          <DialogFooter className="gap-2 sm:col-span-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit" className="rounded-full">
              Simpan Sesi
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

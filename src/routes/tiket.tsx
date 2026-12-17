import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Armchair,
  Banknote,
  CalendarDays,
  Check,
  DoorOpen,
  HandCoins,
  Landmark,
  MapPin,
  Pencil,
  QrCode,
  Sofa,
  Ticket,
  Wallet,
  X,
} from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";
import { toast } from "sonner";

import { bisaDipesan, ketersediaan, Pill, StatusBadge } from "@/components/nobar/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatWaktu, rupiah } from "@/lib/nobar/format";
import {
  hargaPerKursi,
  hitungTotal,
  MAKS_KURSI,
  METHOD_IDS,
  METHODS,
  PACKAGE_IDS,
  PACKAGES,
  sisaUntuk,
  statusAwal,
  STATUS_LABEL,
  ZONE_IDS,
  ZONES,
} from "@/lib/nobar/logic";
import { useNobar } from "@/lib/nobar/store";
import type { Booking, PackageId, PayMethod, ZoneId } from "@/lib/nobar/types";
import { cn } from "@/lib/utils";

interface TiketSearch {
  sesi?: string;
  paket?: PackageId;
}

export const Route = createFileRoute("/tiket")({
  validateSearch: (search: Record<string, unknown>): TiketSearch => {
    const out: TiketSearch = {};
    const sesi = search["sesi"];
    if (typeof sesi === "string" && sesi) out.sesi = sesi;
    const paket = search["paket"];
    if (paket === "tiket" || paket === "snack" || paket === "rombongan") out.paket = paket;
    return out;
  },
  head: () => ({
    meta: [
      { title: "Keranjang Slot & Tiket Saya — NobarKu" },
      {
        name: "description",
        content:
          "Atur sesi, paket, zona kursi, dan metode patungan, lalu pantau status tiket dan tagihan nobarmu.",
      },
      { property: "og:title", content: "Keranjang Slot & Tiket Saya — NobarKu" },
      {
        property: "og:description",
        content: "Konfirmasi slot nobar dan pantau status pembayaranmu di NobarKu.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TiketPage,
});

const ZONE_ICON = { tengah: Armchair, pinggir: DoorOpen, belakang: Sofa };
const METHOD_ICON = { qris: QrCode, transfer: Landmark, ewallet: Wallet, talangin: HandCoins };

function Section({ step, title, children }: { step: number; title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border bg-card p-5 shadow-card sm:p-6">
      <h2 className="mb-4 flex items-center gap-3 text-base font-bold text-foreground">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-foreground">
          {step}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Choice({
  aktif,
  disabled,
  onClick,
  children,
  className,
}: {
  aktif: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={aktif}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "relative cursor-pointer rounded-xl border px-4 py-3 text-left transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-55",
        aktif
          ? "border-primary bg-accent"
          : "bg-background enabled:hover:-translate-y-0.5 enabled:hover:border-primary/40",
        className,
      )}
    >
      {aktif && (
        <span className="absolute top-2.5 right-2.5 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-3" aria-hidden />
        </span>
      )}
      {children}
    </button>
  );
}

function TiketPage() {
  const store = useNobar();
  const { state } = store;
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [zona, setZona] = useState<ZoneId>("tengah");
  const [jumlahPilih, setJumlahPilih] = useState(1);
  const [nama, setNama] = useState("");
  const [metode, setMetode] = useState<PayMethod>("qris");
  const [galat, setGalat] = useState<string | null>(null);

  const editing = editingId ? state.bookings.find((b) => b.id === editingId) : undefined;
  const sesi =
    state.sessions.find((s) => s.id === search.sesi) ??
    state.sessions.find(bisaDipesan) ??
    state.sessions[0];
  const paket: PackageId = search.paket ?? "tiket";
  const minKursi = PACKAGES[paket].minKursi;
  const jumlah = Math.max(jumlahPilih, minKursi);
  const sisa = sesi ? sisaUntuk(state, sesi.id, editing?.id) : 0;
  const harga = sesi?.harga ?? 0;
  const rincian = hitungTotal(harga, paket, jumlah);
  const tiketSaya = state.bookings.filter((b) => b.milikSaya);

  const setSearch = (next: TiketSearch) =>
    navigate({ to: ".", search: next, replace: true, resetScroll: false });

  const konfirmasi = () => {
    if (!sesi) return;
    const res = store.simpanBooking(
      { sessionId: sesi.id, nama, paket, zona, jumlah, metode },
      editing?.id,
    );
    if (!res.ok) {
      setGalat(res.error);
      toast.error(res.error);
      return;
    }
    setGalat(null);
    const status = statusAwal(metode);
    toast.success(editing ? "Perubahan slot tersimpan" : "Slot berhasil dikonfirmasi", {
      description: `${jumlah} kursi • ${rupiah(rincian.total)} • Status: ${STATUS_LABEL[status]}`,
    });
    setEditingId(null);
    setNama("");
    setJumlahPilih(1);
  };

  const mulaiUbah = (b: Booking) => {
    setEditingId(b.id);
    setZona(b.zona);
    setJumlahPilih(b.jumlah);
    setNama(b.nama);
    setMetode(b.metode);
    setGalat(null);
    void navigate({ to: ".", search: { sesi: b.sessionId, paket: b.paket }, replace: true });
  };

  const batalkan = (b: Booking) => {
    const res = store.batalkanBooking(b.id);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    if (editingId === b.id) setEditingId(null);
    toast.success("Slot dibatalkan", { description: `${b.jumlah} kursi dikembalikan ke kuota.` });
  };

  return (
    <div className="mx-auto max-w-6xl animate-in px-4 py-8 duration-200 fade-in sm:px-6 sm:py-10">
      <header className="max-w-2xl">
        <p className="text-sm font-semibold text-primary">Keranjang Slot &amp; Preferensi</p>
        <h1 className="mt-2 text-3xl leading-tight font-extrabold tracking-tight text-foreground">
          {editing ? "Ubah booking slotmu" : "Atur slot nobarmu"}
        </h1>
        <p className="mt-2 text-muted-foreground">
          Pilih sesi, paket, zona kursi, dan cara patungan. Total dihitung otomatis.
        </p>
      </header>

      {editing && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/20 bg-accent px-4 py-3 text-sm text-accent-foreground">
          <span>
            Sedang mengubah booking atas nama <strong>{editing.nama}</strong>.
          </span>
          <Button
            variant="outline"
            size="sm"
            className="rounded-full bg-card"
            onClick={() => {
              setEditingId(null);
              setNama("");
              setJumlahPilih(1);
            }}
          >
            Batal Ubah
          </Button>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-5">
          <Section step={1} title="Sesi Nobar">
            <div role="radiogroup" aria-label="Sesi Nobar" className="grid gap-2.5 sm:grid-cols-2">
              {state.sessions.map((s) => {
                const k = ketersediaan(s);
                const boleh = bisaDipesan(s) || editing?.sessionId === s.id;
                return (
                  <Choice
                    key={s.id}
                    aktif={s.id === sesi?.id}
                    disabled={!boleh}
                    onClick={() => void setSearch({ sesi: s.id, paket })}
                  >
                    <span className="block pr-6 text-sm leading-snug font-semibold text-foreground">
                      {s.judul}
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {formatWaktu(s.waktu)}
                    </span>
                    <span className="mt-2 flex flex-wrap items-center gap-2">
                      <Pill variant={k.variant}>{k.label}</Pill>
                      <span className="text-xs font-semibold text-primary">{rupiah(s.harga)}</span>
                    </span>
                  </Choice>
                );
              })}
            </div>
          </Section>

          <Section step={2} title="Paket">
            <div role="radiogroup" aria-label="Paket" className="grid gap-2.5 sm:grid-cols-3">
              {PACKAGE_IDS.map((id) => (
                <Choice
                  key={id}
                  aktif={id === paket}
                  onClick={() => void setSearch({ ...(sesi ? { sesi: sesi.id } : {}), paket: id })}
                >
                  <span className="block pr-6 text-sm font-semibold text-foreground">
                    {PACKAGES[id].label}
                  </span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {PACKAGES[id].deskripsi}
                  </span>
                  <span className="mt-2 block text-sm font-bold text-primary">
                    {rupiah(hargaPerKursi(harga, id))}
                    <span className="text-xs font-medium text-muted-foreground"> /kursi</span>
                  </span>
                </Choice>
              ))}
            </div>
          </Section>

          <Section step={3} title="Preferensi Kursi / Zona">
            <div
              role="radiogroup"
              aria-label="Preferensi Kursi / Zona"
              className="grid gap-2.5 sm:grid-cols-3"
            >
              {ZONE_IDS.map((id) => {
                const Icon = ZONE_ICON[id];
                return (
                  <Choice key={id} aktif={id === zona} onClick={() => setZona(id)}>
                    <Icon className="size-5 text-primary" aria-hidden />
                    <span className="mt-2 block text-sm font-semibold text-foreground">
                      {ZONES[id].label}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {ZONES[id].deskripsi}
                    </span>
                  </Choice>
                );
              })}
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <p id="label-jumlah" className="text-sm font-semibold text-foreground">
                  Jumlah kursi
                </p>
                <div role="radiogroup" aria-labelledby="label-jumlah" className="mt-2 flex gap-2">
                  {Array.from({ length: MAKS_KURSI }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      type="button"
                      role="radio"
                      aria-checked={n === jumlah}
                      aria-label={`${n} kursi`}
                      disabled={n < minKursi || n > sisa}
                      onClick={() => setJumlahPilih(n)}
                      className={cn(
                        "size-11 cursor-pointer rounded-xl border text-sm font-bold transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-40",
                        n === jumlah
                          ? "border-primary bg-primary text-primary-foreground"
                          : "bg-background text-foreground enabled:hover:border-primary/40",
                      )}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {paket === "rombongan"
                    ? "Paket rombongan berlaku untuk 3–4 kursi."
                    : "Maksimal 4 kursi per booking."}{" "}
                  Sisa kuota sesi ini: {sisa} kursi.
                </p>
              </div>
              <div>
                <Label htmlFor="nama" className="text-sm font-semibold">
                  Nama peserta
                </Label>
                <Input
                  id="nama"
                  value={nama}
                  onChange={(e) => {
                    setNama(e.target.value);
                    if (galat) setGalat(null);
                  }}
                  placeholder="Nama lengkap peserta"
                  autoComplete="name"
                  maxLength={60}
                  className="mt-2 h-11 rounded-xl bg-background text-base md:text-base"
                />
              </div>
            </div>
          </Section>

          <Section step={4} title="Metode Patungan / Bayar">
            <div
              role="radiogroup"
              aria-label="Metode Patungan / Bayar"
              className="grid gap-2.5 sm:grid-cols-2"
            >
              {METHOD_IDS.map((id) => {
                const Icon = METHOD_ICON[id];
                return (
                  <Choice
                    key={id}
                    aktif={id === metode}
                    onClick={() => setMetode(id)}
                    className="flex items-start gap-3"
                  >
                    <Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                    <span className="min-w-0 pr-6">
                      <span className="block text-sm font-semibold text-foreground">
                        {METHODS[id].label}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {METHODS[id].deskripsi}
                      </span>
                    </span>
                  </Choice>
                );
              })}
            </div>
          </Section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border bg-card p-5 shadow-card sm:p-6">
            <h2 className="text-base font-bold text-foreground">Ringkasan Pesanan</h2>
            {sesi ? (
              <>
                <p className="mt-3 text-sm leading-snug font-semibold text-foreground">
                  {sesi.judul}
                </p>
                <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <CalendarDays className="size-3.5 shrink-0 text-primary" aria-hidden />
                    {formatWaktu(sesi.waktu)}
                  </li>
                  <li className="flex items-center gap-2">
                    <MapPin className="size-3.5 shrink-0 text-primary" aria-hidden />
                    {sesi.lokasi}
                  </li>
                </ul>
                <dl className="mt-4 space-y-2 border-t pt-4 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Paket</dt>
                    <dd className="text-right font-medium text-foreground">
                      {PACKAGES[paket].label}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Zona</dt>
                    <dd className="font-medium text-foreground">{ZONES[zona].label}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">
                      Subtotal tiket ({jumlah} × {rupiah(harga)})
                    </dt>
                    <dd className="font-medium text-foreground" data-testid="subtotal">
                      {rupiah(rincian.subtotal)}
                    </dd>
                  </div>
                  {rincian.tambahan > 0 && (
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted-foreground">Snack box ({jumlah}×)</dt>
                      <dd className="font-medium text-foreground">{rupiah(rincian.tambahan)}</dd>
                    </div>
                  )}
                  {rincian.diskon > 0 && (
                    <div className="flex justify-between gap-3">
                      <dt className="text-success">Hemat rombongan 15%</dt>
                      <dd className="font-medium text-success">−{rupiah(rincian.diskon)}</dd>
                    </div>
                  )}
                  <div className="flex items-baseline justify-between gap-3 border-t pt-3">
                    <dt className="font-semibold text-foreground">Total</dt>
                    <dd className="text-2xl font-extrabold text-primary" data-testid="total">
                      {rupiah(rincian.total)}
                    </dd>
                  </div>
                </dl>
                {galat && (
                  <p
                    role="alert"
                    className="mt-4 rounded-lg border border-danger-border bg-danger-soft px-3 py-2 text-sm text-danger"
                  >
                    {galat}
                  </p>
                )}
                <Button
                  size="lg"
                  className="mt-4 h-12 w-full rounded-full text-base"
                  onClick={konfirmasi}
                >
                  <Banknote aria-hidden />
                  {editing ? "Simpan Perubahan Slot" : "Konfirmasi Slot & Bayar"}
                </Button>
                <p className="mt-3 text-center text-xs text-muted-foreground">
                  {metode === "talangin"
                    ? "Slot diamankan dulu, status awal: Belum Bayar."
                    : "Setelah bayar, host akan mengecek: status awal Menunggu Cek."}
                </p>
              </>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">Belum ada sesi nobar tersedia.</p>
            )}
          </div>
        </aside>
      </div>

      <section className="mt-12" aria-labelledby="judul-tiket">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="judul-tiket" className="text-2xl font-extrabold tracking-tight text-foreground">
              Tiket &amp; Tagihan Saya
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Status diperbarui otomatis saat host memverifikasi pembayaran.
            </p>
          </div>
          <Pill variant="info">{tiketSaya.length} booking</Pill>
        </div>

        {tiketSaya.length === 0 ? (
          <div className="mt-5 flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
            <Ticket className="size-8 text-muted-foreground" aria-hidden />
            <p className="font-semibold text-foreground">Belum ada tiket</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              Pilih sesi di atas atau jelajahi etalase untuk mulai booking.
            </p>
            <Button asChild variant="outline" className="rounded-full">
              <Link to="/">Lihat Etalase Sesi</Link>
            </Button>
          </div>
        ) : (
          <ul className="mt-5 grid gap-4 md:grid-cols-2">
            {tiketSaya.map((b) => {
              const s = state.sessions.find((x) => x.id === b.sessionId);
              return (
                <li
                  key={b.id}
                  data-testid="tiket-saya"
                  className="rounded-2xl border bg-card p-5 shadow-card"
                >
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-bold text-foreground">
                        {s?.judul ?? "Sesi tidak tersedia"}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {s ? formatWaktu(s.waktu) : "—"}
                      </p>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                    <div>
                      <dt className="text-xs text-muted-foreground">Peserta</dt>
                      <dd className="font-medium text-foreground">{b.nama}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Kursi &amp; zona</dt>
                      <dd className="font-medium text-foreground">
                        {b.jumlah} kursi • {ZONES[b.zona].label}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Paket</dt>
                      <dd className="font-medium text-foreground">{PACKAGES[b.paket].label}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Metode</dt>
                      <dd className="font-medium text-foreground">{METHODS[b.metode].label}</dd>
                    </div>
                  </dl>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                    <p className="text-lg font-extrabold text-foreground">{rupiah(b.total)}</p>
                    {b.status !== "lunas" ? (
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="rounded-full"
                          onClick={() => mulaiUbah(b)}
                        >
                          <Pencil aria-hidden /> Ubah
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="rounded-full border-danger-border text-danger hover:bg-danger-soft hover:text-danger"
                          onClick={() => batalkan(b)}
                        >
                          <X aria-hidden /> Batalkan
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xs font-medium text-success">Slot terkonfirmasi</span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

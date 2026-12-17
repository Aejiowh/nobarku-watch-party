import { createFileRoute } from "@tanstack/react-router";
import { Search, SearchX } from "lucide-react";
import { useState } from "react";

import { SessionCard } from "@/components/nobar/SessionCard";
import { SessionDetailDialog } from "@/components/nobar/SessionDetailDialog";
import { bisaDipesan } from "@/components/nobar/StatusBadge";
import { Input } from "@/components/ui/input";
import { useNobar } from "@/lib/nobar/store";
import type { PackageId } from "@/lib/nobar/types";
import { cn } from "@/lib/utils";

type Filter = "bioskop" | "komunitas" | "tersedia";
interface EtalaseSearch {
  q?: string;
  filter?: Filter;
}

const FILTERS: { id: Filter | "semua"; label: string }[] = [
  { id: "semua", label: "Semua Sesi" },
  { id: "bioskop", label: "Bioskop" },
  { id: "komunitas", label: "Nobar Komunitas / Outdoor" },
  { id: "tersedia", label: "Tersedia Saja" },
];

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): EtalaseSearch => {
    const out: EtalaseSearch = {};
    const q = search["q"];
    if (typeof q === "string" && q) out.q = q;
    const f = search["filter"];
    if (f === "bioskop" || f === "komunitas" || f === "tersedia") out.filter = f;
    return out;
  },
  head: () => ({
    meta: [
      { title: "Etalase Sesi & Paket Nobar — NobarKu" },
      {
        name: "description",
        content:
          "Jelajahi sesi nobar bioskop dan komunitas, bandingkan paket tiket, lalu amankan slot kursimu di NobarKu.",
      },
      { property: "og:title", content: "Etalase Sesi & Paket Nobar — NobarKu" },
      {
        property: "og:description",
        content: "Pilih sesi nobar, paket tiket, dan lanjut booking kursi bareng teman.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Etalase,
});

function Etalase() {
  const { state } = useNobar();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [teks, setTeks] = useState(search.q ?? "");
  const [pilihan, setPilihan] = useState<{ id: string; paket: PackageId } | null>(null);

  const filter = search.filter ?? "semua";
  const kata = teks.trim().toLowerCase();
  const hasil = state.sessions.filter((s) => {
    if (filter === "bioskop" && s.tipe !== "bioskop") return false;
    if (filter === "komunitas" && s.tipe !== "komunitas") return false;
    if (filter === "tersedia" && !bisaDipesan(s)) return false;
    if (!kata) return true;
    return `${s.judul} ${s.lokasi}`.toLowerCase().includes(kata);
  });
  const sesiDipilih = pilihan ? (state.sessions.find((s) => s.id === pilihan.id) ?? null) : null;

  const setSearch = (next: EtalaseSearch) =>
    navigate({ to: ".", search: next, replace: true, resetScroll: false });
  const withQ = (q: string, f: Filter | "semua"): EtalaseSearch => ({
    ...(q.trim() ? { q: q.trim() } : {}),
    ...(f !== "semua" ? { filter: f } : {}),
  });

  return (
    <div className="mx-auto max-w-6xl animate-in px-4 py-8 duration-200 fade-in sm:px-6 sm:py-10">
      <section className="max-w-2xl">
        <p className="text-sm font-semibold text-primary">Etalase Sesi &amp; Paket Nobar</p>
        <h1 className="mt-2 text-3xl leading-tight font-extrabold tracking-tight text-foreground sm:text-4xl">
          Pilih sesi, ambil kursi, patungan bareng.
        </h1>
        <p className="mt-3 text-base text-muted-foreground">
          Semua jadwal nobar dalam satu etalase. Bandingkan paket, cek sisa kuota, lalu lanjut
          booking dalam beberapa ketukan.
        </p>
      </section>

      <section aria-label="Cari dan filter sesi" className="mt-7 space-y-4">
        <div className="relative max-w-xl">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="search"
            value={teks}
            onChange={(e) => {
              setTeks(e.target.value);
              void setSearch(withQ(e.target.value, filter));
            }}
            placeholder="Cari judul film, acara, atau lokasi…"
            aria-label="Cari sesi nobar"
            className="h-12 rounded-full bg-card pr-4 pl-11 text-base shadow-xs md:text-base"
          />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter sesi">
          {FILTERS.map((f) => {
            const aktif = f.id === filter;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={aktif}
                onClick={() => void setSearch(withQ(teks, f.id))}
                className={cn(
                  "cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition-colors duration-200",
                  aktif
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
                )}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </section>

      <section aria-label="Daftar sesi nobar" className="mt-8">
        <p className="mb-4 text-sm text-muted-foreground">
          Menampilkan <span className="font-semibold text-foreground">{hasil.length}</span> sesi
        </p>
        {hasil.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
            <SearchX className="size-8 text-muted-foreground" aria-hidden />
            <p className="text-base font-semibold text-foreground">Belum ada sesi yang cocok</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              Coba kata kunci lain atau kembali ke filter “Semua Sesi”.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {hasil.map((s, i) => (
              <SessionCard
                key={s.id}
                sesi={s}
                eager={i === 0}
                onOpen={(paket) => setPilihan({ id: s.id, paket })}
              />
            ))}
          </div>
        )}
      </section>

      <SessionDetailDialog
        sesi={sesiDipilih}
        paket={pilihan?.paket ?? "tiket"}
        onPaket={(paket) => setPilihan((p) => (p ? { ...p, paket } : p))}
        onClose={() => setPilihan(null)}
        onLanjut={() => {
          if (!pilihan) return;
          void navigate({ to: "/tiket", search: { sesi: pilihan.id, paket: pilihan.paket } });
        }}
      />
    </div>
  );
}

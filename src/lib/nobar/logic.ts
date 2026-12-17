import type {
  AppState,
  Booking,
  BookingInput,
  PackageId,
  PayMethod,
  Session,
  SessionInput,
  SessionType,
  Status,
  ZoneId,
} from "./types";

export const HARGA_SNACK = 25_000;
export const DISKON_ROMBONGAN = 0.15;
export const MAKS_KURSI = 4;

export const PACKAGES: Record<PackageId, { label: string; deskripsi: string; minKursi: number }> = {
  tiket: { label: "Tiket Saja", deskripsi: "Satu kursi nobar tanpa tambahan.", minKursi: 1 },
  snack: {
    label: "Tiket + Snack Box",
    deskripsi: "Kursi nobar plus snack box & minuman per orang.",
    minKursi: 1,
  },
  rombongan: {
    label: "Paket Rombongan Hemat",
    deskripsi: "Tiket + snack box untuk 3–4 orang, hemat 15%.",
    minKursi: 3,
  },
};
export const PACKAGE_IDS: PackageId[] = ["tiket", "snack", "rombongan"];

export const ZONES: Record<ZoneId, { label: string; deskripsi: string }> = {
  tengah: { label: "Tengah Nyaman", deskripsi: "Pandangan lurus ke layar." },
  pinggir: { label: "Pinggir Akses Mudah", deskripsi: "Dekat lorong & pintu keluar." },
  belakang: { label: "Belakang Santai", deskripsi: "Lebih lega, cocok ngobrol." },
};
export const ZONE_IDS: ZoneId[] = ["tengah", "pinggir", "belakang"];

export const METHODS: Record<PayMethod, { label: string; deskripsi: string }> = {
  qris: { label: "QRIS", deskripsi: "Scan dari aplikasi bank / e-wallet." },
  transfer: { label: "Transfer Bank", deskripsi: "Kirim ke rekening host." },
  ewallet: { label: "E-Wallet", deskripsi: "GoPay, OVO, DANA, ShopeePay." },
  talangin: {
    label: "Talangin Dulu (Bayar Nanti)",
    deskripsi: "Host menalangi, kamu bayar belakangan.",
  },
};
export const METHOD_IDS: PayMethod[] = ["qris", "transfer", "ewallet", "talangin"];

export const STATUS_LABEL: Record<Status, string> = {
  lunas: "Lunas",
  menunggu: "Menunggu Cek",
  belum: "Belum Bayar",
};
export const STATUS_IDS: Status[] = ["lunas", "menunggu", "belum"];

export const TYPE_LABEL: Record<SessionType, string> = {
  bioskop: "Bioskop",
  komunitas: "Nobar Komunitas / Outdoor",
};

export type Result = { ok: true; state: AppState } | { ok: false; error: string };

/** Harga per kursi untuk sebuah paket. */
export function hargaPerKursi(harga: number, paket: PackageId): number {
  if (paket === "tiket") return harga;
  if (paket === "snack") return harga + HARGA_SNACK;
  return Math.round((harga + HARGA_SNACK) * (1 - DISKON_ROMBONGAN));
}

export function hitungTotal(harga: number, paket: PackageId, jumlah: number) {
  const subtotal = harga * jumlah;
  const tambahan = paket === "tiket" ? 0 : HARGA_SNACK * jumlah;
  const diskon = paket === "rombongan" ? Math.round((subtotal + tambahan) * DISKON_ROMBONGAN) : 0;
  return { subtotal, tambahan, diskon, total: subtotal + tambahan - diskon };
}

/** Status awal booking: bayar sekarang menunggu dicek, talangin berarti belum bayar. */
export function statusAwal(metode: PayMethod): Status {
  return metode === "talangin" ? "belum" : "menunggu";
}

/** Sisa kursi yang bisa dipakai; kursi booking yang sedang diubah dihitung kembali. */
export function sisaUntuk(state: AppState, sessionId: string, editingId?: string): number {
  const sesi = state.sessions.find((s) => s.id === sessionId);
  if (!sesi) return 0;
  const lama = editingId ? state.bookings.find((b) => b.id === editingId) : undefined;
  const kembali = lama && lama.sessionId === sessionId ? lama.jumlah : 0;
  return Math.min(sesi.kuota, sesi.sisa + kembali);
}

export function validasiBooking(
  state: AppState,
  input: BookingInput,
  editingId?: string,
): string | null {
  const sesi = state.sessions.find((s) => s.id === input.sessionId);
  if (!sesi) return "Pilih sesi nobar terlebih dahulu.";
  if (!input.nama.trim()) return "Nama peserta wajib diisi.";
  if (!Number.isInteger(input.jumlah) || input.jumlah < 1 || input.jumlah > MAKS_KURSI)
    return `Jumlah kursi harus antara 1 sampai ${MAKS_KURSI}.`;
  if (input.jumlah < PACKAGES[input.paket].minKursi)
    return "Paket Rombongan Hemat berlaku untuk minimal 3 kursi.";
  if (!sesi.buka) return "Sesi ini sedang ditutup oleh host.";
  const sisa = sisaUntuk(state, input.sessionId, editingId);
  if (sisa <= 0) return "Kuota sesi ini sudah penuh.";
  if (input.jumlah > sisa) return `Sisa kuota hanya ${sisa} kursi.`;
  return null;
}

function ubahSisaSesi(sessions: Session[], sessionId: string, delta: number): Session[] {
  return sessions.map((s) =>
    s.id === sessionId ? { ...s, sisa: Math.max(0, Math.min(s.kuota, s.sisa + delta)) } : s,
  );
}

export function simpanBooking(
  state: AppState,
  input: BookingInput,
  meta: { id: string; now: string; editingId?: string },
): Result {
  const lama = meta.editingId ? state.bookings.find((b) => b.id === meta.editingId) : undefined;
  if (meta.editingId && !lama) return { ok: false, error: "Booking yang diubah tidak ditemukan." };
  if (lama?.status === "lunas")
    return { ok: false, error: "Slot yang sudah lunas tidak bisa diubah." };
  const error = validasiBooking(state, input, meta.editingId);
  if (error) return { ok: false, error };
  const sesi = state.sessions.find((s) => s.id === input.sessionId);
  if (!sesi) return { ok: false, error: "Pilih sesi nobar terlebih dahulu." };

  const data = {
    sessionId: input.sessionId,
    nama: input.nama.trim(),
    paket: input.paket,
    zona: input.zona,
    jumlah: input.jumlah,
    metode: input.metode,
    status: statusAwal(input.metode),
    total: hitungTotal(sesi.harga, input.paket, input.jumlah).total,
  };

  let sessions = state.sessions;
  let bookings: Booking[];
  if (lama) {
    sessions = ubahSisaSesi(sessions, lama.sessionId, lama.jumlah);
    bookings = state.bookings.map((b) => (b.id === lama.id ? { ...b, ...data } : b));
  } else {
    bookings = [{ id: meta.id, milikSaya: true, dibuat: meta.now, ...data }, ...state.bookings];
  }
  sessions = ubahSisaSesi(sessions, input.sessionId, -input.jumlah);
  return { ok: true, state: { ...state, sessions, bookings } };
}

export function batalkanBooking(state: AppState, id: string): Result {
  const b = state.bookings.find((x) => x.id === id);
  if (!b) return { ok: false, error: "Booking tidak ditemukan." };
  if (b.status === "lunas")
    return { ok: false, error: "Slot yang sudah lunas tidak bisa dibatalkan." };
  return {
    ok: true,
    state: {
      ...state,
      sessions: ubahSisaSesi(state.sessions, b.sessionId, b.jumlah),
      bookings: state.bookings.filter((x) => x.id !== id),
    },
  };
}

export function ubahStatus(state: AppState, id: string, status: Status): Result {
  if (!state.bookings.some((b) => b.id === id))
    return { ok: false, error: "Booking tidak ditemukan." };
  return {
    ok: true,
    state: {
      ...state,
      bookings: state.bookings.map((b) => (b.id === id ? { ...b, status } : b)),
    },
  };
}

export function tambahSesi(state: AppState, input: SessionInput, id: string): Result {
  if (!input.judul.trim()) return { ok: false, error: "Judul sesi wajib diisi." };
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(input.waktu))
    return { ok: false, error: "Tanggal & jam sesi wajib diisi." };
  if (!input.lokasi.trim()) return { ok: false, error: "Lokasi / venue wajib diisi." };
  if (!Number.isInteger(input.kuota) || input.kuota < 1)
    return { ok: false, error: "Total kuota minimal 1 kursi." };
  if (!Number.isFinite(input.harga) || input.harga < 0)
    return { ok: false, error: "Harga dasar tidak valid." };
  const sesi: Session = {
    id,
    judul: input.judul.trim(),
    tipe: input.tipe,
    waktu: input.waktu.slice(0, 16),
    lokasi: input.lokasi.trim(),
    kuota: input.kuota,
    sisa: input.kuota,
    harga: Math.round(input.harga),
    buka: true,
    deskripsi: "Sesi baru dari host. Ajak teman dan amankan slotmu.",
  };
  return { ok: true, state: { ...state, sessions: [...state.sessions, sesi] } };
}

export function ubahSisa(state: AppState, sessionId: string, sisa: number): Result {
  const sesi = state.sessions.find((s) => s.id === sessionId);
  if (!sesi) return { ok: false, error: "Sesi tidak ditemukan." };
  if (!Number.isInteger(sisa) || sisa < 0 || sisa > sesi.kuota)
    return { ok: false, error: `Sisa kuota harus antara 0 dan ${sesi.kuota}.` };
  return {
    ok: true,
    state: {
      ...state,
      sessions: state.sessions.map((s) => (s.id === sessionId ? { ...s, sisa } : s)),
    },
  };
}

export function toggleBuka(state: AppState, sessionId: string): Result {
  if (!state.sessions.some((s) => s.id === sessionId))
    return { ok: false, error: "Sesi tidak ditemukan." };
  return {
    ok: true,
    state: {
      ...state,
      sessions: state.sessions.map((s) => (s.id === sessionId ? { ...s, buka: !s.buka } : s)),
    },
  };
}

export function ringkasan(state: AppState) {
  return {
    slotTerjual: state.sessions.reduce((n, s) => n + (s.kuota - s.sisa), 0),
    danaTerkumpul: state.bookings
      .filter((b) => b.status === "lunas")
      .reduce((n, b) => n + b.total, 0),
    menunggu: state.bookings.filter((b) => b.status === "menunggu").length,
    danaMenunggu: state.bookings
      .filter((b) => b.status === "menunggu")
      .reduce((n, b) => n + b.total, 0),
    sisaAktif: state.sessions.filter((s) => s.buka).reduce((n, s) => n + s.sisa, 0),
  };
}

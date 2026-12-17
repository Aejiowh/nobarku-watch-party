export type SessionType = "bioskop" | "komunitas";
export type PackageId = "tiket" | "snack" | "rombongan";
export type ZoneId = "tengah" | "pinggir" | "belakang";
export type PayMethod = "qris" | "transfer" | "ewallet" | "talangin";
export type Status = "lunas" | "menunggu" | "belum";
export type PosterKey = "doomsday" | "endgame" | "kimetsu" | "kiminonawa";

export interface Session {
  id: string;
  judul: string;
  tipe: SessionType;
  /** Waktu lokal, format YYYY-MM-DDTHH:mm */
  waktu: string;
  lokasi: string;
  kuota: number;
  sisa: number;
  harga: number;
  buka: boolean;
  deskripsi: string;
  poster?: PosterKey;
}

export interface Booking {
  id: string;
  sessionId: string;
  nama: string;
  paket: PackageId;
  zona: ZoneId;
  jumlah: number;
  metode: PayMethod;
  status: Status;
  total: number;
  milikSaya: boolean;
  dibuat: string;
}

export interface AppState {
  sessions: Session[];
  bookings: Booking[];
}

export interface BookingInput {
  sessionId: string;
  nama: string;
  paket: PackageId;
  zona: ZoneId;
  jumlah: number;
  metode: PayMethod;
}

export interface SessionInput {
  judul: string;
  tipe: SessionType;
  waktu: string;
  lokasi: string;
  kuota: number;
  harga: number;
}

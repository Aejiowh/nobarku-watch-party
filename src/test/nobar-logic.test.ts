import { describe, expect, it } from "vitest";

import {
  batalkanBooking,
  hitungTotal,
  simpanBooking,
  ubahStatus,
  validasiBooking,
} from "@/lib/nobar/logic";
import { seedState } from "@/lib/nobar/seed";
import type { BookingInput } from "@/lib/nobar/types";

const input: BookingInput = {
  sessionId: "s-doomsday",
  nama: "Putri Ayu",
  paket: "tiket",
  zona: "tengah",
  jumlah: 2,
  metode: "qris",
};
const meta = { id: "b-test", now: "2026-12-17T12:00" };
const sisa = (s: typeof seedState, id: string) => s.sessions.find((x) => x.id === id)?.sisa;

describe("aturan booking NobarKu", () => {
  it("menghitung total sesuai paket", () => {
    expect(hitungTotal(55_000, "tiket", 2).total).toBe(110_000);
    expect(hitungTotal(55_000, "snack", 2).total).toBe(160_000);
    expect(hitungTotal(40_000, "rombongan", 4).total).toBe(221_000);
  });

  it("bayar sekarang berstatus Menunggu Cek dan langsung mengurangi sisa kuota", () => {
    const res = simpanBooking(seedState, input, meta);
    if (!res.ok) throw new Error(res.error);
    expect(res.state.bookings[0]).toMatchObject({
      id: "b-test",
      status: "menunggu",
      milikSaya: true,
    });
    expect(sisa(res.state, "s-doomsday")).toBe(12);
  });

  it("Talangin Dulu berstatus Belum Bayar", () => {
    const res = simpanBooking(seedState, { ...input, metode: "talangin" }, meta);
    if (!res.ok) throw new Error(res.error);
    expect(res.state.bookings[0]?.status).toBe("belum");
  });

  it("menolak nama kosong, jumlah di luar 1–4, dan jumlah melebihi sisa kuota", () => {
    expect(validasiBooking(seedState, { ...input, nama: "   " })).toMatch(/Nama/);
    expect(validasiBooking(seedState, { ...input, jumlah: 5 })).toMatch(/1 sampai 4/);
    expect(validasiBooking(seedState, { ...input, jumlah: 0 })).toMatch(/1 sampai 4/);
    expect(validasiBooking(seedState, { ...input, sessionId: "s-kimetsu", jumlah: 1 })).toMatch(
      /penuh/,
    );
    const hampirPenuh = {
      ...seedState,
      sessions: seedState.sessions.map((s) => (s.id === "s-doomsday" ? { ...s, sisa: 1 } : s)),
    };
    expect(validasiBooking(hampirPenuh, input)).toMatch(/Sisa kuota hanya 1/);
    expect(simpanBooking(hampirPenuh, input, meta).ok).toBe(false);
  });

  it("membatalkan slot yang belum lunas mengembalikan kuota, yang lunas tidak bisa dibatalkan", () => {
    const res = batalkanBooking(seedState, "b-5");
    if (!res.ok) throw new Error(res.error);
    expect(res.state.bookings.some((b) => b.id === "b-5")).toBe(false);
    expect(sisa(res.state, "s-kiminonawa")).toBe(12);
    expect(batalkanBooking(seedState, "b-1").ok).toBe(false);
  });

  it("verifikasi admin mengubah status booking yang sama yang dilihat peserta", () => {
    const res = ubahStatus(seedState, "b-5", "lunas");
    if (!res.ok) throw new Error(res.error);
    expect(res.state.bookings.find((b) => b.id === "b-5")).toMatchObject({
      status: "lunas",
      milikSaya: true,
    });
  });

  it("mengubah booking menghitung ulang kuota sesi lama dan baru", () => {
    const res = simpanBooking(
      seedState,
      { ...input, sessionId: "s-endgame", jumlah: 3 },
      { ...meta, editingId: "b-5" },
    );
    if (!res.ok) throw new Error(res.error);
    expect(sisa(res.state, "s-kiminonawa")).toBe(12);
    expect(sisa(res.state, "s-endgame")).toBe(6);
    expect(res.state.bookings).toHaveLength(7);
  });
});

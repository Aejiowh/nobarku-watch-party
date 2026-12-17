const HARI = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export function rupiah(n: number): string {
  return (
    "Rp" +
    Math.round(n)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ".")
  );
}

/** "2026-12-19T19:30" -> "Sab, 19 Des 2026 • 19.30 WIB" tanpa bergantung zona waktu. */
export function formatWaktu(waktu: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(waktu);
  if (!m) return waktu;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const hari = HARI[new Date(Date.UTC(y, mo - 1, d)).getUTCDay()] ?? "";
  const bulan = BULAN[mo - 1] ?? "";
  return `${hari}, ${d} ${bulan} ${y} • ${m[4]}.${m[5]} WIB`;
}

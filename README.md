# NobarKu Watch Party

Build a clean, modern, and responsive web application in Indonesian called "NobarKu" — a group movie/watch-party session shop, seat/slot picker, and cost-sharing app styled like a crisp modern shop. Use Tailwind CSS, Lucide icons, and `localStorage` persistence so all changes stay saved across page refreshes, plus a "Reset Data Mockup" button.

### Visual Theme, Colors & Animation
- **Theme Vibe**: Fresh, modern shop/catalog feel — clean, airy, structured, and easy to browse like picking items/passes in a curated store.
- **Color Palette**:
  - Primary brand & active buttons/accents: **Royal Blue** (`#1D4ED8` / `#2563EB`, with soft royal tint `#EFF6FF` for selected cards/badges).
  - Background & card surfaces: **Warm Ivory** (`#FAF7F2` / `#FFFDF9` for main canvas and cards, with subtle warm sand borders `#E7E0D3`).
  - Semantic status pills (kept subtle and harmonious): emerald for Lunas/Terkonfirmasi, amber for Menunggu Cek, rose for Belum Bayar/Penuh.
- **Animations (Subtle & Natural Only)**:
  - Smooth hover lift (`hover:-translate-y-0.5 transition-all duration-200`), gentle tab/view fade-in (`transition-opacity duration-200`), and soft modal/drawer reveal.
  - Strictly NO bouncy, elastic, spinning, pulsing, or flashy gimmick animations. Keep motion crisp, calm, and purposeful.

### Navigation & Role Switcher
- Sticky top bar with "NobarKu" brand mark, clear role switcher between **Mode Client (Penonton/Peserta)** and **Mode Admin (Host/Penyelenggara)**, and navigation across the **3 main pages**.

### Minimum 3 Core Pages (Views)
1. **Etalase Sesi & Paket Nobar (Client — Shop Catalog)**
   - Search bar + category/filter pills ("Semua Sesi", "Bioskop", "Nobar Komunitas / Outdoor", "Tersedia Saja").
   - Shop-style session cards showing poster/visual badge, movie/event title, date & time, location/screen, remaining seats/quota, base price, and **package options** ("Tiket Saja", "Tiket + Snack Box", "Paket Rombongan Hemat").
   - Clicking a session or package lets the user preview details and click **"Pilih & Lanjut Booking"** to jump to Page 2 with that session and package pre-selected.

2. **Keranjang Slot, Preferensi & Tiket Saya (Client — Checkout & My Passes)**
   - Order/booking panel where the client can:
     - Choose/change **Sesi Nobar** and **Paket** (shows live calculated subtotal & total).
     - Choose **Preferensi Kursi / Zona**: "Tengah Nyaman", "Pinggir Akses Mudah", or "Belakang Santai", plus quantity (1–4 seats) and participant name.
     - Choose **Metode Patungan / Bayar**: "QRIS", "Transfer Bank", "E-Wallet", or "Talangin Dulu (Bayar Nanti)".
     - Click **"Konfirmasi Slot & Bayar"** to create/update the booking (sets status to **"Menunggu Cek"** if paying now, or **"Belum Bayar"** if choosing "Talangin Dulu"), with a clean toast notification.
   - Below (or as a clear section), show **"Tiket & Tagihan Saya"** listing the user's bookings with status badges ("Lunas", "Menunggu Cek", "Belum Bayar") and a simple "Batalkan" button for unconfirmed slots.

3. **Dashboard Admin (Kelola Sesi, Kuota & Verifikasi Bayar)**
   - Summary metric cards at the top: **Total Slot Terjual**, **Dana Terkumpul**, **Menunggu Verifikasi**, and **Sisa Kuota Aktif**.
   - Participant & payment management list/table with filter by status and quick action buttons: **"Verifikasi Lunas"** and **"Tandai Belum Bayar"**.
   - **"+ Tambah Sesi Nobar"** form/modal (title, type, date/time, venue, total quota, base price) plus ability to edit remaining quota or open/close a session.

### Mockup Data (Indonesian, Realistic)
Seed with 4 realistic nobar sessions (e.g., "Malam Final Liga / Film Sci-Fi Premiere", "Nobar Film Komedi Jumat Malam", "Nobar Rooftop Indie & Kopi", "Nobar Anime Marathon Weekend") and 7 sample participant bookings across "Lunas", "Menunggu Cek", and "Belum Bayar" using everyday Indonesian names.

### Sync & UX Rules
- Any booking, seat selection, or payment confirmation in Client view immediately updates remaining quota and appears in Admin view.
- Any verification or status change in Admin view immediately updates Client's "Tiket & Tagihan Saya".
- Include simple form validation (non-empty name, valid seat count within remaining quota) and clear toast feedback.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://nobarku-watch-party.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c474a7ba-b472-41ef-bc54-0f78a10b2c29).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

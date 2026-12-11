# Akad Project Web Platform (`@akadprojectid`)

Platform web ta'aruf berbasis **Manhaj Salaf** untuk mewadahi ekosistem Instagram **@akadprojectid**, dibangun dengan **Next.js (App Router + TypeScript)** dan **Tailwind CSS**.

## Fitur Utama MVP
- **Pelestarian No. ID Resmi AP**: Format `I 1343` (Ikhwan) & `A 1752` (Akhwat) + halaman **Aktivasi No. ID Lama** (`/auth`) dan **Import CSV Member Lama** di Admin.
- **Katalog Profil Anonim (`/katalog`)**: Isolasi gender ketat, filter jalur Monogami/Poligami & *"Baru Pekan Ini"*, kuota pengajuan Premium **3×/hari**, preview foto ber-*watermark*, dan fasilitasi *Nazhor VC* sebelum ta'aruf.
- **Ruang Mediasi 7 Hari (`/mediasi`)**: Pengganti grup WA manual dengan judul otomatis `Ta'aruf: I 1343 × A 1752`, *auto-pin* SOP Akad Project, deteksi domisili dekat, filter otomatis anti-kontak pribadi (SOP B.2), perpanjangan waktu, pengajuan *Nazhor* (infaq min. Rp10.000 bagi Reguler), penutupan dengan adab, serta pelaporan Khitbah/Akad (maks. H-1) + testimoni syar'i.
- **Membership, Pembayaran & Konsultasi (`/membership`)**: Paket Premium (1 Minggu 50k, 1 Bulan 100k, 6 Bulan 300k, 1 Tahun 450k), add-on terpisah **Posting CV IG Rp25.000**, unggah bukti transfer, dan booking konsultasi Admin/Ustadz.
- **Dashboard Admin AP (`/admin`)**: **Generator List Mingguan 1-Klik** untuk grup WA Ikhwan & Akhwat, verifikasi bukti transfer 1-klik, blacklist internal (tanpa menyebar CV), import CSV member lama, dan pengaturan rekening bank dinamis.
- **Skema Database Produksi**: Tersedia di `supabase/schema.sql` (siap dijalankan di PostgreSQL / Supabase).

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser. Gunakan dropdown **Simulasi Akun** di pojok kanan atas untuk langsung menguji peran `I 1343 (PREMIUM)`, `I 1402 (REGULER)`, `A 1752 (REGULER)`, dan `ADMIN AP`.

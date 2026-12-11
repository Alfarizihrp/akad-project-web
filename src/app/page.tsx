"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  Search,
  Lock,
  Users,
  Clock,
  ArrowRight,
  Crown,
  KeyRound,
  BookOpenCheck,
} from "lucide-react";
import { useAkad } from "@/context/AkadContext";

export default function HomePage() {
  const router = useRouter();
  const { members, sessions } = useAkad();
  const [quickId, setQuickId] = useState("");

  const availableIkhwan = members.filter(
    (m) => m.role === "MEMBER" && m.gender === "IKHWAN" && m.availability === "TERSEDIA"
  ).length;
  const availableAkhwat = members.filter(
    (m) => m.role === "MEMBER" && m.gender === "AKHWAT" && m.availability === "TERSEDIA"
  ).length;

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = quickId.trim();
    router.push(
      cleaned ? `/katalog?q=${encodeURIComponent(cleaned)}` : "/katalog"
    );
  };

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-[#e6dff0] bg-gradient-to-br from-[#482f69] via-[#5b3e82] to-[#8e73b3] px-6 py-12 text-white shadow-sm sm:px-12 sm:py-16">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium text-purple-100">
              <ShieldCheck className="h-3.5 w-3.5" />
              Wadah Web Resmi Ekosistem Instagram @akadprojectid
            </div>
            <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
              Ta&apos;aruf Terstruktur di Atas{" "}
              <span className="text-purple-200">Manhaj Salaf</span>, Tanpa Khalwat.
            </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-purple-100/90 sm:text-base">
            Menggantikan rekap list mingguan manual dan pembuatan grup chat satu
            per satu. Temukan calon pasangan sesuai kriteria syar&apos;i, ajukan
            ta&apos;aruf secara terhormat, dan jalani mediasi 7 hari dengan
            pendampingan Admin serta Wali.
          </p>

          {/* Pencarian Cepat No. ID dari Instagram */}
          <form
            onSubmit={handleQuickSearch}
            className="flex flex-col gap-2.5 pt-2 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={quickId}
                onChange={(e) => setQuickId(e.target.value)}
                placeholder="Cari No. ID dari IG @akadprojectid (misal: 1752 atau A 1752)..."
                className="w-full rounded-xl bg-white py-3 pl-10 pr-4 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-300"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8e73b3] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#765a9c]"
            >
              Cari Profil
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/auth?tab=claim"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <KeyRound className="h-4 w-4 text-amber-300" />
              Member Lama? Aktivasi No. ID Anda
            </Link>
            <Link
              href="/auth?tab=register"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-[#5b3e82] transition hover:bg-stone-100"
            >
              Daftar Member Baru
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-xl border border-purple-200/40 px-4 py-2.5 text-xs font-semibold text-purple-100 transition hover:bg-white/10"
            >
              Coba Generator List Mingguan (Admin)
            </Link>
          </div>
        </div>
        <div className="hidden shrink-0 lg:flex lg:flex-col lg:items-center lg:gap-3">
          <div className="rounded-full bg-white/15 p-2.5 shadow-xl ring-1 ring-white/25 backdrop-blur-xs">
            <img
              src="/akad-logo.jpg"
              alt="Logo Resmi Akad Project"
              className="h-44 w-44 rounded-full object-cover shadow-md"
            />
          </div>
          <span className="text-xs font-semibold tracking-widest text-purple-100/90">
            @AKADPROJECTID
          </span>
        </div>
        </div>
      </section>

      {/* Statistik Ringkas Real-Time */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          {
            label: "Ikhwan Siap Ta'aruf",
            value: `${availableIkhwan} Profil`,
            sub: "Status real-time",
          },
          {
            label: "Akhwat Siap Ta'aruf",
            value: `${availableAkhwat} Profil`,
            sub: "Terverifikasi Admin",
          },
          {
            label: "Ruang Mediasi Aktif",
            value: `${sessions.length} Sesi`,
            sub: "Batas maks. 7 hari",
          },
          {
            label: "Standar No. ID AP",
            value: "I 1343 × A 1752",
            sub: "Migrasi ID lama aman",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-[#e6dff0] bg-white p-4 shadow-xs"
          >
            <div className="text-xs font-medium text-stone-500">
              {stat.label}
            </div>
            <div className="mt-1 text-xl font-bold text-[#5b3e82]">
              {stat.value}
            </div>
            <div className="mt-0.5 text-[11px] text-stone-400">{stat.sub}</div>
          </div>
        ))}
      </section>

      {/* 3 Pilar Syar'i */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-stone-900">
            Prinsip Syar&apos;i Akad Project
          </h2>
          <span className="text-xs font-medium text-stone-500">
            Bukan Aplikasi Kencan • Sesuai SOP Resmi AP
          </span>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-[#e6dff0] bg-white p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-[#5b3e82]">
              <Lock className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-stone-900">
              Zero-Khalwat & Anti-Bocor Kontak
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Nomor WA pribadi disembunyikan penuh. Seluruh tanya jawab berjalan
              di Ruang Mediasi web didampingi Admin dengan filter otomatis
              pemblokir kontak pribadi.
            </p>
          </div>
          <div className="rounded-2xl border border-[#e6dff0] bg-white p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-[#8e73b3]">
              <Clock className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-stone-900">
              Terstruktur & Batas Waktu 7 Hari
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Menggunakan rangkuman pertanyaan penting bebas basa-basi dengan
              batas 7 hari untuk memutuskan lanjut <em>Nazhor</em> bersama Wali
              atau selesai dengan adab.
            </p>
          </div>
          <div className="rounded-2xl border border-[#e6dff0] bg-white p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-[#5b3e82]">
              <BookOpenCheck className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-stone-900">
              Isolasi Gender & Transparansi Jalur
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Ikhwan hanya melihat katalog Akhwat dan sebaliknya. Jalur Monogami
              dan Poligami dipisah secara eksplisit agar hanya mempertemukan
              pihak yang sepakat sejak awal.
            </p>
          </div>
        </div>
      </section>

      {/* Ringkasan Paket Reguler vs Premium */}
      <section className="rounded-3xl border border-[#e6dff0] bg-white p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8e73b3]">
              <Crown className="h-4 w-4" /> Maklumat Pendaftaran & Membership
            </div>
            <h2 className="mt-1 text-xl font-bold text-stone-900">
              Member Reguler vs Member PREMIUM
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Biaya posting CV di IG <strong>@akadprojectid</strong> sebesar{" "}
              <strong>Rp25.000</strong> adalah layanan terpisah (berlaku untuk
              Reguler & Premium).
            </p>
          </div>
          <Link
            href="/membership"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5b3e82] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#482f69]"
          >
            Lihat Paket & Pembayaran
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-5">
            <div className="text-sm font-bold text-stone-900">
              Member Reguler (Gratis)
            </div>
            <ul className="mt-3 space-y-2 text-sm text-stone-600">
              <li>• Terdaftar resmi & mendapat No. ID AP</li>
              <li>• Dapat menerima pengajuan ta&apos;aruf dari member lain</li>
              <li>• Belum dapat mengajukan ta&apos;aruf</li>
              <li>• Fasilitasi nazhor online: infaq min. Rp10.000</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-amber-300/60 bg-amber-50/40 p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#5b3e82]">
                Member PREMIUM (Mulai Rp50.000 / Minggu)
              </span>
              <span className="rounded-full bg-[#8e73b3] px-2.5 py-0.5 text-[11px] font-bold text-white">
                Prioritas Admin
              </span>
            </div>
            <ul className="mt-3 space-y-2 text-sm text-stone-700">
              <li>• Ajukan ta&apos;aruf hingga <strong>3× sehari</strong> & multi-ta&apos;aruf bersamaan</li>
              <li>• Akses lihat foto sebelum ta&apos;aruf (ber-watermark)</li>
              <li>• Fasilitasi nazhor online (VC) sebelum ta&apos;aruf (Gratis)</li>
              <li>• Bebas konsultasi Admin & jadwal konsultasi Ustadz</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

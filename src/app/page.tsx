"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  Search,
  Lock,
  Clock,
  ArrowRight,
  KeyRound,
  BookOpenCheck,
  LogIn,
  UserPlus,
  Users,
  MessageSquareLock,
  Crown,
} from "lucide-react";
import { useAkad } from "@/context/AkadContext";

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, currentUser, sessions } = useAkad();
  const [quickId, setQuickId] = useState("");

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = quickId.trim();
    router.push(
      cleaned ? `/katalog?q=${encodeURIComponent(cleaned)}` : "/katalog"
    );
  };

  /* =========================================================================
     TAMPILAN SEBELUM LOGIN (CLOSED PRIVATE GATE)
     Tidak menampilkan data member, statistik internal, pencarian ID, maupun
     cuplikan katalog agar privasi komunitas @akadprojectid terjaga penuh.
     ========================================================================= */
  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-4xl space-y-10 py-4">
        {/* Gerbang Privat Utama */}
        <section className="relative overflow-hidden rounded-3xl border border-[#e6dff0] bg-gradient-to-br from-[#482f69] via-[#5b3e82] to-[#8e73b3] px-6 py-12 text-center text-white shadow-sm sm:px-12 sm:py-16">
          <div className="mx-auto flex max-w-2xl flex-col items-center space-y-6">
            <div className="rounded-full bg-white/15 p-2 shadow-xl ring-2 ring-white/25 backdrop-blur-xs">
              <img
                src="/akad-logo.jpg"
                alt="Logo Resmi Akad Project"
                className="h-28 w-28 rounded-full object-cover shadow-md sm:h-32 sm:w-32"
              />
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium text-purple-100">
              <Lock className="h-3.5 w-3.5" />
              Portal Privat Khusus Member Terverifikasi • @akadprojectid
            </div>

            <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Ta&apos;aruf Amanah di Atas{" "}
              <span className="text-purple-200">Manhaj Salaf</span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-purple-100/90">
              Demi menjaga kehormatan dan kerahasiaan data peserta, seluruh
              katalog CV dan ruang mediasi hanya dapat diakses oleh member resmi
              yang telah lolos seleksi Admin Akad Project.
            </p>

            {/* 3 Pintu Masuk */}
            <div className="flex w-full max-w-xl flex-col gap-3 pt-2 sm:flex-row sm:justify-center">
              <Link
                href="/auth?tab=login"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#5b3e82] shadow-sm transition hover:bg-purple-50"
              >
                <LogIn className="h-4 w-4" />
                Masuk Member
              </Link>
              <Link
                href="/auth?tab=claim"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                <KeyRound className="h-4 w-4 text-purple-200" />
                Aktivasi No. ID Lama
              </Link>
              <Link
                href="/auth?tab=register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#352052]/80 px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/20 transition hover:bg-[#352052]"
              >
                <UserPlus className="h-4 w-4" />
                Daftar Baru
              </Link>
            </div>
          </div>
        </section>

        {/* 3 Prinsip Syar'i (Informasi Publik Aman Tanpa Data Member) */}
        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-[#e6dff0] bg-white p-5">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-[#5b3e82]">
              <Lock className="h-5 w-5" />
            </div>
            <h2 className="text-sm font-bold text-stone-900">
              Privasi Tertutup & Zero-Khalwat
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
              Data CV dan kontak tidak pernah terbuka untuk publik. Seluruh
              komunikasi ta&apos;aruf dimediasi Admin tanpa mengekspos nomor WA.
            </p>
          </div>
          <div className="rounded-2xl border border-[#e6dff0] bg-white p-5">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-[#5b3e82]">
              <BookOpenCheck className="h-5 w-5" />
            </div>
            <h2 className="text-sm font-bold text-stone-900">
              Seleksi Manhaj & Isolasi Gender
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
              Setiap pendaftar melewati 11 syarat dan 15 pertanyaan seleksi
              manhaj. Ikhwan hanya dapat melihat katalog Akhwat dan sebaliknya.
            </p>
          </div>
          <div className="rounded-2xl border border-[#e6dff0] bg-white p-5">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-[#5b3e82]">
              <Clock className="h-5 w-5" />
            </div>
            <h2 className="text-sm font-bold text-stone-900">
              Terstruktur 7 Hari Menuju Nazhor
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
              Proses ta&apos;aruf dibatasi maksimal 7 hari dengan fokus
              pertanyaan penting menuju <em>Nazhor</em> bersama Wali dan{" "}
              <em>Khitbah</em>.
            </p>
          </div>
        </section>
      </div>
    );
  }

  /* =========================================================================
     TAMPILAN SETELAH LOGIN (DASHBOARD MEMBER / ADMIN)
     ========================================================================= */
  const myActiveSessions = sessions.filter(
    (s) =>
      s.status !== "CLOSED_ADAB" &&
      (currentUser.role !== "MEMBER" ||
        s.ikhwanId === currentUser.id ||
        s.akhwatId === currentUser.id)
  ).length;

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl border border-[#e6dff0] bg-gradient-to-br from-[#482f69] via-[#5b3e82] to-[#8e73b3] px-6 py-10 text-white shadow-sm sm:px-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-purple-100">
              <ShieldCheck className="h-3.5 w-3.5" />
              Ahlan wa Sahlan, {currentUser.displayCode} ({currentUser.tier})
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
              Dashboard Ta&apos;aruf Akad Project
            </h1>
            <p className="text-sm text-purple-100/90">
              Cari No. ID dari postingan <strong>@akadprojectid</strong> atau
              list pekanan grup untuk langsung melihat CV 5 Bagian.
            </p>

            <form
              onSubmit={handleQuickSearch}
              className="flex flex-col gap-2.5 pt-1 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  value={quickId}
                  onChange={(e) => setQuickId(e.target.value)}
                  placeholder="Ketik No. ID (misal: 1752 atau A 1752)..."
                  className="w-full rounded-xl bg-white py-2.5 pl-10 pr-4 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#352052] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#24143b]"
              >
                Cari Profil
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>

          <div className="hidden shrink-0 lg:flex lg:flex-col lg:items-center lg:gap-2">
            <img
              src="/akad-logo.jpg"
              alt="Logo Akad Project"
              className="h-32 w-32 rounded-full border-2 border-white/30 object-cover shadow-lg"
            />
          </div>
        </div>
      </section>

      {/* Shortcut Kartu Dashboard */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/katalog"
          className="rounded-2xl border border-[#e6dff0] bg-white p-5 transition hover:border-[#5b3e82]"
        >
          <Users className="h-5 w-5 text-[#5b3e82]" />
          <div className="mt-3 text-sm font-bold text-stone-900">
            Katalog Profil Anonim
          </div>
          <p className="mt-1 text-xs text-stone-600">
            Lihat daftar peserta berstatus Tersedia lengkap dengan CV 5 Bagian.
          </p>
        </Link>

        <Link
          href="/mediasi"
          className="rounded-2xl border border-[#e6dff0] bg-white p-5 transition hover:border-[#5b3e82]"
        >
          <MessageSquareLock className="h-5 w-5 text-[#5b3e82]" />
          <div className="mt-3 text-sm font-bold text-stone-900">
            Ruang Mediasi ({myActiveSessions} Aktif)
          </div>
          <p className="mt-1 text-xs text-stone-600">
            Lanjutkan tanya jawab 7 hari yang didampingi Admin & ajukan Nazhor.
          </p>
        </Link>

        <Link
          href={currentUser.role === "MEMBER" ? "/membership" : "/admin"}
          className="rounded-2xl border border-[#e6dff0] bg-white p-5 transition hover:border-[#5b3e82]"
        >
          <Crown className="h-5 w-5 text-[#8e73b3]" />
          <div className="mt-3 text-sm font-bold text-stone-900">
            {currentUser.role === "MEMBER"
              ? "Premium, Posting CV & Konsultasi"
              : "Portal Operasional Admin AP"}
          </div>
          <p className="mt-1 text-xs text-stone-600">
            {currentUser.role === "MEMBER"
              ? "Upgrade Premium, add-on posting IG 25k, atau booking Ustadz."
              : "Generator list pekanan, review 15 seleksi, dan verifikasi transfer."}
          </p>
        </Link>
      </section>
    </div>
  );
}

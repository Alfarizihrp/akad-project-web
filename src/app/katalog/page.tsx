"use client";

import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Search,
  MapPin,
  Briefcase,
  GraduationCap,
  ShieldCheck,
  Lock,
  Crown,
  Eye,
  Video,
  Send,
  X,
  Sparkles,
  FileText,
} from "lucide-react";
import { useAkad } from "@/context/AkadContext";
import { AuthGuard } from "@/components/AuthGuard";
import { MemberProfile } from "@/types/akad";

function KatalogContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";

  const { members, currentUser, requestTaaruf, showToast } = useAkad();

  const [query, setQuery] = useState(initialQuery);
  const [trackFilter, setTrackFilter] = useState<"ALL" | "MONOGAMI" | "POLIGAMI">("ALL");
  const [onlyNewThisWeek, setOnlyNewThisWeek] = useState(false);
  const [photoPreviewMember, setPhotoPreviewMember] = useState<MemberProfile | null>(null);
  const [cvModalMember, setCvModalMember] = useState<MemberProfile | null>(null);

  const visibleMembers = useMemo(() => {
    return members.filter((m) => {
      if (m.role !== "MEMBER") return false;
      if (m.claimStatus === "BLACKLISTED") return false;
      if (m.availability !== "TERSEDIA") return false;

      // Strict Gender Isolation: Ikhwan hanya lihat Akhwat, Akhwat hanya lihat Ikhwan
      if (currentUser.role === "MEMBER" && m.gender === currentUser.gender) {
        return false;
      }

      if (onlyNewThisWeek && !m.joinedThisWeek) return false;

      if (trackFilter === "MONOGAMI" && m.marriageTrack !== "MONOGAMI") {
        return false;
      }
      if (trackFilter === "POLIGAMI" && m.marriageTrack === "MONOGAMI") {
        return false;
      }

      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const matchCode =
          m.displayCode.toLowerCase().includes(q) ||
          String(m.memberNumber).includes(q);
        const matchCity = m.domicileCity.toLowerCase().includes(q);
        const matchJob = m.occupationSector.toLowerCase().includes(q);
        return matchCode || matchCity || matchJob;
      }

      return true;
    });
  }, [members, currentUser, query, trackFilter, onlyNewThisWeek]);

  const isPremium =
    currentUser.tier === "PREMIUM" && !currentUser.premiumRestricted;
  const remainingQuota = Math.max(0, 3 - currentUser.dailyRequestCount);

  const handleRequest = async (targetId: string, preNazhor = false) => {
    const res = await requestTaaruf(targetId, preNazhor);
    if (!res.ok) {
      if (res.message) showToast(res.message);
      return;
    }
    router.push("/mediasi");
  };

  return (
    <div className="space-y-6">
      {/* Header & Status Kuota */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#e6dff0] bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-purple-50 px-2.5 py-1 text-xs font-bold text-[#5b3e82]">
              {currentUser.displayCode}
            </span>
            <span
              className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                isPremium
                  ? "bg-amber-100 text-amber-900"
                  : "bg-stone-100 text-stone-600"
              }`}
            >
              {currentUser.role === "MEMBER" ? currentUser.tier : "ADMIN VIEW"}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-bold text-stone-900">
            Katalog Profil Anonim{" "}
            {currentUser.role === "MEMBER"
              ? currentUser.gender === "IKHWAN"
                ? "(Akhwat)"
                : "(Ikhwan)"
              : "(Semua Gender)"}
          </h1>
          <p className="mt-1 text-xs text-stone-500">
            Menampilkan hanya peserta berstatus <strong>Tersedia</strong> secara{" "}
            <em>real-time</em>. Identitas asli, kontak, dan foto dilindungi.
          </p>
        </div>

        {currentUser.role === "MEMBER" && (
          <div className="rounded-2xl border border-[#e6dff0] bg-[#f5f2f9] px-4 py-3 text-xs">
            {isPremium ? (
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-[#5b3e82]">
                  <Crown className="h-4 w-4 text-[#8e73b3]" /> Kuota Ajukan Hari Ini
                </div>
                <div className="text-stone-600">
                  Tersisa <strong>{remainingQuota} dari 3×</strong> pengajuan
                  ta&apos;aruf hari ini (reset 00:00 WIB).
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-stone-800">
                  <Lock className="h-3.5 w-3.5 text-stone-500" /> Member Reguler
                </div>
                <div className="text-stone-600">
                  Belum dapat mengajukan ta&apos;aruf.
                </div>
                <Link
                  href="/membership"
                  className="inline-block font-semibold text-[#5b3e82] underline"
                >
                  Upgrade ke PREMIUM →
                </Link>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#e6dff0] bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari No. ID (misal 1752 / A 1752), kota domisili, atau pekerjaan..."
            className="w-full rounded-xl border border-stone-200 py-2 pl-9 pr-3 text-sm focus:border-[#5b3e82] focus:outline-none"
          />
        </div>

        <select
          value={trackFilter}
          onChange={(e) =>
            setTrackFilter(e.target.value as "ALL" | "MONOGAMI" | "POLIGAMI")
          }
          className="rounded-xl border border-stone-200 px-3 py-2 text-xs font-semibold text-stone-700"
        >
          <option value="ALL">Semua Jalur</option>
          <option value="MONOGAMI">Monogami Saja</option>
          <option value="POLIGAMI">Terbuka / Program Poligami</option>
        </select>

        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-stone-200 px-3 py-2 text-xs font-semibold text-stone-700">
          <input
            type="checkbox"
            checked={onlyNewThisWeek}
            onChange={(e) => setOnlyNewThisWeek(e.target.checked)}
            className="accent-[#5b3e82]"
          />
          <Sparkles className="h-3.5 w-3.5 text-[#8e73b3]" />
          Baru Pekan Ini
        </label>
      </div>

      {/* Grid Profil */}
      {visibleMembers.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-12 text-center text-sm text-stone-500">
          Tidak ada profil yang cocok dengan filter atau No. ID tersebut.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {visibleMembers.map((m) => (
            <article
              key={m.id}
              className="flex flex-col justify-between rounded-3xl border border-[#e6dff0] bg-white p-6 shadow-xs transition hover:border-purple-700/30"
            >
              <div className="space-y-4">
                {/* Top Badges */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-xl bg-[#5b3e82] px-3 py-1 text-sm font-bold text-white">
                      {m.displayCode}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                      Tersedia
                    </span>
                    {m.joinedThisWeek && (
                      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                        Baru Pekan Ini
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-semibold text-stone-500">
                    {m.age} th • {m.maritalStatus}
                  </span>
                </div>

                {/* Info Ringkas */}
                <div className="grid grid-cols-1 gap-2 text-xs text-stone-600 sm:grid-cols-2">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#5b3e82]" />
                    <span>
                      {m.domicileCity}, {m.domicileProvince}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <GraduationCap className="h-3.5 w-3.5 text-[#5b3e82]" />
                    <span>{m.education}</span>
                  </div>
                  <div className="flex items-center gap-1.5 sm:col-span-2">
                    <Briefcase className="h-3.5 w-3.5 text-[#5b3e82]" />
                    <span>{m.occupationSector}</span>
                  </div>
                </div>

                {/* Detail Manhaj & Syariat */}
                <div className="space-y-2 rounded-2xl bg-[#f5f2f9] p-3.5 text-xs leading-relaxed text-stone-700">
                  <div>
                    <span className="font-bold text-stone-900">Manhaj: </span>
                    {m.manhajSummary}
                  </div>
                  <div>
                    <span className="font-bold text-stone-900">
                      Penampilan Syar&apos;i:{" "}
                    </span>
                    {m.syariAppearance}
                  </div>
                  <div>
                    <span className="font-bold text-stone-900">Kriteria: </span>
                    {m.partnerCriteria}
                  </div>
                  {m.marriageTrack !== "MONOGAMI" && (
                    <div className="inline-block rounded-lg bg-amber-100/80 px-2 py-0.5 text-[11px] font-semibold text-amber-950">
                      {m.marriageTrack === "POLIGAMI_PENGAJU"
                        ? "Program Poligami Syar'i"
                        : "Terbuka Monogami / Poligami Syar'i"}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 space-y-2 border-t border-stone-100 pt-4">
                <button
                  onClick={() => setCvModalMember(m)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#e6dff0] bg-[#f5f2f9] px-3 py-2 text-xs font-semibold text-stone-800 transition hover:bg-stone-100"
                >
                  <FileText className="h-3.5 w-3.5 text-[#5b3e82]" />
                  Lihat CV Lengkap (5 Bagian Resmi AP • Anonim)
                </button>
                <div className="flex flex-wrap items-center gap-2">
                  {currentUser.role !== "MEMBER" ? (
                    <span className="text-xs font-medium text-stone-400">
                      Mode tampilan Admin AP
                    </span>
                  ) : isPremium ? (
                    <>
                      <button
                        onClick={() => handleRequest(m.id, false)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#5b3e82] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#482f69]"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Ajukan Ta&apos;aruf
                      </button>
                      <button
                        onClick={() => handleRequest(m.id, true)}
                        title="Fasilitasi Nazhor Online (VC) sebelum ta'aruf (Benefit Premium)"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-purple-700/30 bg-purple-50 px-3 py-2.5 text-xs font-semibold text-[#5b3e82] transition hover:bg-purple-100"
                      >
                        <Video className="h-3.5 w-3.5" />
                        Nazhor VC
                      </button>
                      {m.allowPremiumPhotoPreview && (
                        <button
                          onClick={() => setPhotoPreviewMember(m)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Foto
                        </button>
                      )}
                    </>
                  ) : (
                    <Link
                      href="/membership"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-stone-100 px-4 py-2.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-200"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      Upgrade ke PREMIUM untuk Mengajukan Ta&apos;aruf
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Modal CV Lengkap 5 Bagian Resmi AP (Anonim) */}
      {cvModalMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-stone-200 bg-[#5b3e82] px-6 py-4 text-white">
              <div>
                <div className="text-sm font-bold">
                  CV Ta&apos;aruf {cvModalMember.gender === "IKHWAN" ? "Ikhwan" : "Akhwat"} —{" "}
                  {cvModalMember.displayCode}
                </div>
                <div className="text-[11px] text-purple-100">
                  Nama asli & kontak disembunyikan sesuai SOP Privasi Akad Project
                </div>
              </div>
              <button
                onClick={() => setCvModalMember(null)}
                className="rounded-lg p-1 text-white/80 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-5 overflow-y-auto p-6 text-xs leading-relaxed text-stone-700">
              <div>
                <h4 className="mb-1.5 font-bold text-[#5b3e82]">1. DATA DIRI</h4>
                <ul className="space-y-1">
                  <li><strong>No. ID:</strong> {cvModalMember.displayCode} (Nama dirahasiakan hingga Nazhor)</li>
                  <li><strong>Usia / Kelahiran:</strong> {cvModalMember.age} th ({cvModalMember.cv.birthPlaceDate})</li>
                  <li><strong>Status:</strong> {cvModalMember.maritalStatus}</li>
                  <li><strong>Domisili:</strong> {cvModalMember.domicileCity}, {cvModalMember.domicileProvince}</li>
                  <li><strong>Suku:</strong> {cvModalMember.cv.ethnicity}</li>
                  <li><strong>Pekerjaan:</strong> {cvModalMember.occupationSector}</li>
                  <li><strong>Pendidikan Terakhir:</strong> {cvModalMember.education}</li>
                  <li><strong>Sifat Dasar (Tes Psikologi):</strong> {cvModalMember.cv.personalityType}</li>
                </ul>
              </div>
              <div>
                <h4 className="mb-1.5 font-bold text-[#5b3e82]">2. KONDISI FISIK</h4>
                <ul className="space-y-1">
                  <li><strong>Tinggi / Berat Badan:</strong> {cvModalMember.heightCm} cm / {cvModalMember.weightKg} kg</li>
                  <li><strong>Ciri Fisik:</strong> {cvModalMember.cv.physicalTraits}</li>
                  <li><strong>Merokok:</strong> {cvModalMember.cv.isSmoker ? "Ya" : "Tidak"} • <strong>Bertato:</strong> {cvModalMember.cv.hasTattoo ? "Ya" : "Tidak"}</li>
                  <li><strong>Riwayat Penyakit:</strong> {cvModalMember.cv.medicalHistory}</li>
                </ul>
              </div>
              <div>
                <h4 className="mb-1.5 font-bold text-[#5b3e82]">3. IBADAH & AGAMA</h4>
                <ul className="space-y-1">
                  <li><strong>Bacaan Al-Qur&apos;an:</strong> {cvModalMember.cv.quranReading}</li>
                  <li><strong>Hafalan Al-Qur&apos;an:</strong> {cvModalMember.cv.quranMemorization}</li>
                  <li><strong>Lama Belajar Manhaj Salaf:</strong> {cvModalMember.cv.salafDuration}</li>
                  <li><strong>Ustadz Rujukan:</strong> {cvModalMember.asatidzahReference}</li>
                </ul>
              </div>
              <div>
                <h4 className="mb-1.5 font-bold text-[#5b3e82]">4. KELUARGA & SOSIAL</h4>
                <ul className="space-y-1">
                  <li><strong>Urutan Anak:</strong> {cvModalMember.cv.childOrder}</li>
                  <li><strong>Domisili Orang Tua:</strong> {cvModalMember.cv.parentsDomicile}</li>
                  <li><strong>Siap Tinggal di Luar Domisili:</strong> {cvModalMember.willingToRelocate ? "Ya" : "Tidak"}</li>
                  {cvModalMember.cv.familyCareExperience && (
                    <li><strong>Pengalaman Mengurus Keluarga/Orang Tua:</strong> {cvModalMember.cv.familyCareExperience}</li>
                  )}
                  <li><strong>Kesibukan Utama:</strong> {cvModalMember.cv.mainActivities}</li>
                  <li><strong>Kesiapan/Keinginan Poligami:</strong> {cvModalMember.marriageTrack === "MONOGAMI" ? "Tidak" : "Ya"}</li>
                  <li><strong>Harapan Setelah Menikah:</strong> {cvModalMember.marriageVision}</li>
                </ul>
              </div>
              <div>
                <h4 className="mb-1.5 font-bold text-[#5b3e82]">5. TA&apos;ARUF & PERNIKAHAN</h4>
                <ul className="space-y-1">
                  <li><strong>Kriteria Pasangan:</strong> {cvModalMember.partnerCriteria}</li>
                  {cvModalMember.gender === "AKHWAT" && (
                    <li><strong>Bersedia Menerima Duda:</strong> {cvModalMember.cv.acceptsWidower ? "Ya" : "Tidak"}</li>
                  )}
                  <li><strong>Target Menikah:</strong> {cvModalMember.cv.marriageTarget}</li>
                  <li><strong>5 Kelebihan Diri:</strong> {cvModalMember.cv.fiveStrengths}</li>
                  <li><strong>Kekurangan / Sifat Diperbaiki:</strong> {cvModalMember.cv.weaknesses}</li>
                  <li><strong>Hal Lain yang Disampaikan:</strong> {cvModalMember.cv.additionalNotes}</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Preview Foto Watermarked (Khusus Member PREMIUM) */}
      {photoPreviewMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-stone-200 px-5 py-3.5">
              <div className="flex items-center gap-2 text-sm font-bold text-stone-900">
                <ShieldCheck className="h-4 w-4 text-[#5b3e82]" />
                Akses Foto Khusus PREMIUM — {photoPreviewMember.displayCode}
              </div>
              <button
                onClick={() => setPhotoPreviewMember(null)}
                className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5">
              <div
                className="relative flex h-64 flex-col items-center justify-center overflow-hidden rounded-2xl text-white select-none"
                style={{ backgroundColor: photoPreviewMember.photoSilhouetteTone }}
              >
                <div className="text-4xl font-bold opacity-80">
                  {photoPreviewMember.displayCode}
                </div>
                <div className="mt-1 text-xs opacity-75">
                  [Simulasi Foto Terenkripsi • Signed URL 60 Detik]
                </div>
                {/* Dynamic Watermark Overlay */}
                <div className="pointer-events-none absolute inset-0 flex -rotate-12 flex-col items-center justify-center gap-6 opacity-25">
                  <div className="text-xs font-bold tracking-widest">
                    DILIHAT OLEH {currentUser.displayCode} • AKAD PROJECT
                  </div>
                  <div className="text-xs font-bold tracking-widest">
                    AMANAH PRIVASI • DILARANG SCREENSHOT / SEBARKAN
                  </div>
                </div>
              </div>
              <p className="mt-3 text-center text-[11px] leading-relaxed text-stone-500">
                Sesuai SOP Poin C.1: Dilarang menyimpan, mengambil tangkapan
                layar, atau menyebarluaskan foto peserta. Pelanggaran berakibat
                blacklist permanen.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function KatalogPage() {
  return (
    <AuthGuard>
      <Suspense
        fallback={
          <div className="rounded-2xl border border-[#e6dff0] bg-white p-8 text-center text-sm text-stone-500">
            Memuat katalog profil...
          </div>
        }
      >
        <KatalogContent />
      </Suspense>
    </AuthGuard>
  );
}

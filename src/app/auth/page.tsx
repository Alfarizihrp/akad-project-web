"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  KeyRound,
  UserPlus,
  LogIn,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Upload,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { useAkad } from "@/context/AkadContext";
import { PasswordInput } from "@/components/PasswordInput";
import { PERTANYAAN_SELEKSI_AP, SYARAT_DAFTAR_AP } from "@/lib/seed";
import { Gender, MarriageTrack } from "@/types/akad";

function AuthPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTabParam = searchParams.get("tab");
  const defaultTab: "login" | "claim" | "register" =
    initialTabParam === "register"
      ? "register"
      : initialTabParam === "claim"
        ? "claim"
        : "login";

  const {
    supabaseConfigured,
    loginWithCredentials,
    claimLegacyAccount,
    registerNewMember,
  } = useAkad();
  const [tab, setTab] = useState<"claim" | "register" | "login">(defaultTab);
  const [regStep, setRegStep] = useState<1 | 2 | 3>(1);
  const [submitting, setSubmitting] = useState(false);

  // State Login Resmi & Lupa Sandi
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotId, setForgotId] = useState("");
  const [forgotWa, setForgotWa] = useState("");
  const [forgotNewPass, setForgotNewPass] = useState("");
  const [forgotConfirmPass, setForgotConfirmPass] = useState("");
  const [forgotResult, setForgotResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  // State Klaim Akun Lama
  const [legacyId, setLegacyId] = useState("");
  const [legacyWa, setLegacyWa] = useState("");
  const [legacyPassword, setLegacyPassword] = useState("");
  const [claimResult, setClaimResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  // Step 1: Syarat Pendaftaran + Follow IG + Gender
  const [gender, setGender] = useState<Gender>("IKHWAN");
  const [syaratAgreed, setSyaratAgreed] = useState(false);
  const [igProofName, setIgProofName] = useState("");
  const [socialUsername, setSocialUsername] = useState("");
  const [step1Error, setStep1Error] = useState<string | null>(null);

  // Step 2: Seleksi Manhaj
  const [selectionAnswers, setSelectionAnswers] = useState<string[]>(
    PERTANYAAN_SELEKSI_AP.map(() => "")
  );
  const [step2Error, setStep2Error] = useState<string | null>(null);

  // Step 3: Tulis CV
  const [customMemberNumber, setCustomMemberNumber] = useState("");
  const [fullName, setFullName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [photoProofName, setPhotoProofName] = useState("");
  const [regError, setRegError] = useState<string | null>(null);

  const isStep1Complete =
    socialUsername.trim().length >= 3 &&
    igProofName.trim().length > 0 &&
    syaratAgreed;
  const answeredCount = selectionAnswers.filter((a) => a.trim().length > 0).length;
  const isStep2Complete = answeredCount === PERTANYAAN_SELEKSI_AP.length;

  const handleNextFromStep1 = () => {
    if (socialUsername.trim().length < 3) {
      setStep1Error("Mohon isi username Instagram akun utama Anda terlebih dahulu.");
      return;
    }
    if (!igProofName.trim()) {
      setStep1Error("Mohon unggah file screenshot bukti follow @akadprojectid terlebih dahulu.");
      return;
    }
    if (!syaratAgreed) {
      setStep1Error("Mohon centang persetujuan 11 syarat pendaftaran terlebih dahulu.");
      return;
    }
    setStep1Error(null);
    setRegStep(2);
  };

  const handleNextFromStep2 = () => {
    const firstEmptyIdx = selectionAnswers.findIndex((a) => !a.trim());
    if (firstEmptyIdx !== -1) {
      setStep2Error(
        `Pertanyaan nomor ${firstEmptyIdx + 1} belum dijawab. Seluruh 15 pertanyaan Seleksi Manhaj wajib diisi sebelum melanjutkan ke Tulis CV.`
      );
      return;
    }
    setStep2Error(null);
    setRegStep(3);
  };
  const [birthPlaceDate, setBirthPlaceDate] = useState("");
  const [age, setAge] = useState("25");
  const [maritalStatus, setMaritalStatus] = useState("Lajang");
  const [domicileCity, setDomicileCity] = useState("");
  const [ethnicity, setEthnicity] = useState("");
  const [occupationSector, setOccupationSector] = useState("");
  const [education, setEducation] = useState("S1");
  const [personalityType, setPersonalityType] = useState("Melankolis & Plegmatis");

  // Bagian 2: Fisik
  const [heightCm, setHeightCm] = useState("170");
  const [weightKg, setWeightKg] = useState("68");
  const [physicalTraits, setPhysicalTraits] = useState("");
  const [isSmoker, setIsSmoker] = useState(false);
  const [hasTattoo, setHasTattoo] = useState(false);
  const [medicalHistory, setMedicalHistory] = useState("Tidak ada");

  // Bagian 3: Ibadah & Agama
  const [quranReading, setQuranReading] = useState("Lancar, terus memperbaiki tajwid");
  const [quranMemorization, setQuranMemorization] = useState("");
  const [salafDuration, setSalafDuration] = useState("");
  const [asatidzahReference, setAsatidzahReference] = useState("");
  const [syariAppearance, setSyariAppearance] = useState("");

  // Bagian 4: Keluarga & Sosial
  const [childOrder, setChildOrder] = useState("");
  const [parentsDomicile, setParentsDomicile] = useState("");
  const [willingToRelocate, setWillingToRelocate] = useState(true);
  const [familyCareExperience, setFamilyCareExperience] = useState("");
  const [mainActivities, setMainActivities] = useState("");
  const [marriageTrack, setMarriageTrack] = useState<MarriageTrack>("MONOGAMI");
  const [marriageVision, setMarriageVision] = useState("");

  // Bagian 5: Ta'aruf & Pernikahan
  const [partnerCriteria, setPartnerCriteria] = useState("");
  const [acceptsWidower, setAcceptsWidower] = useState(false);
  const [marriageTarget, setMarriageTarget] = useState("2027");
  const [fiveStrengths, setFiveStrengths] = useState("");
  const [weaknesses, setWeaknesses] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setLoginError(null);
    const res = await loginWithCredentials(loginIdentifier, loginPassword);
    setSubmitting(false);
    if (!res.ok) {
      setLoginError(res.message);
      return;
    }
    router.push(res.isAdmin ? "/admin" : "/katalog");
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotResult(null);
    if (forgotNewPass.length < 6) {
      setForgotResult({
        ok: false,
        message: "Kata sandi baru minimal 6 karakter.",
      });
      return;
    }
    if (forgotNewPass !== forgotConfirmPass) {
      setForgotResult({
        ok: false,
        message: "Konfirmasi kata sandi baru tidak cocok.",
      });
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: forgotId,
          whatsapp: forgotWa,
          newPassword: forgotNewPass,
        }),
      });
      const data = await res.json();
      setForgotResult({
        ok: Boolean(data.ok),
        message: data.message || "Gagal mengatur ulang kata sandi.",
      });
      if (data.ok) {
        setLoginIdentifier(forgotId);
        setLoginPassword("");
        setForgotNewPass("");
        setForgotConfirmPass("");
      }
    } catch {
      setForgotResult({
        ok: false,
        message: "Terjadi gangguan jaringan. Silakan coba lagi.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const num = Number(legacyId.replace(/\D/g, ""));
    const res = await claimLegacyAccount(num, legacyWa, legacyPassword);
    setSubmitting(false);
    setClaimResult(res);
    if (res.ok) {
      setTimeout(() => router.push("/katalog"), 900);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isStep1Complete) {
      setRegStep(1);
      setStep1Error("Lengkapi Tahap 1 (Syarat Pendaftaran) terlebih dahulu.");
      return;
    }
    if (!isStep2Complete) {
      setRegStep(2);
      setStep2Error("Lengkapi seluruh 15 pertanyaan Seleksi Manhaj terlebih dahulu.");
      return;
    }
    if (!photoProofName.trim()) {
      setRegError("Mohon unggah file foto diri Anda terlebih dahulu (sesuai Syarat No. 6).");
      return;
    }
    setSubmitting(true);
    setRegError(null);
    const res = await registerNewMember({
      gender,
      customMemberNumber: customMemberNumber.trim() || undefined,
      fullName: fullName || "Hamba Allah",
      whatsapp,
      password: regPassword,
      age: Number(age) || 25,
      domicileCity: domicileCity || "Bekasi",
      maritalStatus,
      willingToRelocate,
      marriageTrack,
      education,
      occupationSector: occupationSector || "Profesional",
      heightCm: Number(heightCm) || 170,
      weightKg: Number(weightKg) || 65,
      asatidzahReference:
        asatidzahReference ||
        "Ust. Khalid Basalamah, Ust. Syafiq Riza Basalamah, Ust. M. Nuzul Dzikri",
      syariAppearance:
        syariAppearance ||
        (gender === "IKHWAN" ? "Tidak isbal, tidak merokok" : "Berhijab syar'i"),
      partnerCriteria:
        partnerCriteria || "Bermanhaj Salaf, berakhlak baik, bertanggung jawab.",
      marriageVision:
        marriageVision ||
        "Membangun rumah tangga sakinah di atas Al-Qur'an dan Sunnah.",
      igFollowProofName: igProofName || "ss_follow_akadprojectid.jpg",
      socialMediaUsername: socialUsername || selectionAnswers[14] || "@akun_utama",
      selectionAnswers: PERTANYAAN_SELEKSI_AP.map((q, idx) => ({
        number: idx + 1,
        question: q,
        answer: selectionAnswers[idx] || "-",
      })),
      cv: {
        birthPlaceDate: birthPlaceDate || `${domicileCity}, 2001`,
        ethnicity: ethnicity || "Indonesia",
        personalityType,
        physicalTraits: physicalTraits || "Proporsional",
        isSmoker,
        hasTattoo,
        medicalHistory,
        quranReading,
        quranMemorization: quranMemorization || "Juz 30",
        salafDuration: salafDuration || "3 tahun",
        childOrder: childOrder || "Anak ke-1 dari 2 bersaudara",
        parentsDomicile: parentsDomicile || domicileCity,
        familyCareExperience:
          gender === "IKHWAN" ? familyCareExperience || "-" : undefined,
        mainActivities: mainActivities || occupationSector,
        acceptsWidower: gender === "AKHWAT" ? acceptsWidower : undefined,
        marriageTarget,
        fiveStrengths: fiveStrengths || "Penyayang, jujur, bertanggung jawab, sabar, amanah",
        weaknesses: weaknesses || "Masih terus memperbaiki diri",
        additionalNotes: additionalNotes || "Hal lain dapat ditanyakan saat ta'aruf.",
      },
    });
    setSubmitting(false);
    if (!res.ok) {
      setRegError(res.message);
      return;
    }
    router.push(res.isFirstAdmin ? "/admin" : "/katalog");
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col items-center text-center">
        <div className="mb-4 rounded-full bg-white p-1.5 shadow-md ring-2 ring-[#d6c8e8]">
          <img
            src="/akad-logo.jpg"
            alt="Logo Akad Project"
            className="h-24 w-24 rounded-full object-cover"
          />
        </div>
        <h1 className="text-2xl font-bold text-stone-900">
          Pendaftaran Member, Seleksi Manhaj & Aktivasi No. ID Lama
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Mengikuti alur resmi Akad Project secara berurutan: Syarat
          Pendaftaran → Seleksi Manhaj → Tulis CV.
        </p>
      </div>

      {!supabaseConfigured && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
          <strong>Database Supabase Belum Terhubung:</strong> Tambahkan{" "}
          <code>NEXT_PUBLIC_SUPABASE_URL</code> dan{" "}
          <code>SUPABASE_SERVICE_ROLE_KEY</code> di Environment Variables Vercel
          (atau <code>.env.local</code>) lalu jalankan <code>supabase/schema.sql</code>{" "}
          di SQL Editor Supabase.
        </div>
      )}

      {/* Tabs */}
      <div className="grid grid-cols-3 gap-2 rounded-2xl border border-[#e6dff0] bg-white p-1.5">
        {[
          { id: "login" as const, label: "Masuk Member", icon: LogIn },
          { id: "claim" as const, label: "Aktivasi No. ID Lama", icon: KeyRound },
          { id: "register" as const, label: "Daftar Baru (3 Tahap)", icon: UserPlus },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition sm:text-sm ${
                tab === t.id
                  ? "bg-[#5b3e82] text-white"
                  : "text-stone-600 hover:bg-stone-100"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Registrasi 3 Tahap */}
      {tab === "register" && (
        <div className="space-y-5 rounded-3xl border border-[#e6dff0] bg-white p-6 shadow-xs sm:p-8">
          {/* Stepper Indicator — Berurutan 1 → 2 → 3 (tidak bisa lompat ke depan) */}
          <div className="grid grid-cols-3 gap-2 border-b border-stone-100 pb-4 text-center text-xs font-semibold">
            {[
              { step: 1 as const, title: "1. Syarat Pendaftaran", unlocked: true },
              { step: 2 as const, title: "2. Seleksi Manhaj", unlocked: isStep1Complete },
              {
                step: 3 as const,
                title: "3. Tulis CV",
                unlocked: isStep1Complete && isStep2Complete,
              },
            ].map((s) => {
              const isCurrent = regStep === s.step;
              const isDone = regStep > s.step;
              return (
                <button
                  key={s.step}
                  type="button"
                  disabled={!s.unlocked}
                  onClick={() => {
                    if (s.unlocked) setRegStep(s.step);
                  }}
                  className={`rounded-xl px-2 py-2.5 transition ${
                    isCurrent
                      ? "bg-[#5b3e82] text-white shadow-xs"
                      : isDone
                        ? "bg-purple-50 text-[#5b3e82] ring-1 ring-[#d6c8e8]"
                        : "cursor-not-allowed bg-stone-100 text-stone-400"
                  }`}
                >
                  {isDone ? `✓ ${s.title}` : s.title}
                </button>
              );
            })}
          </div>

          {/* STEP 1: 11 Syarat Daftar + Follow IG + Gender */}
          {regStep === 1 && (
            <div className="space-y-5">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-stone-700">
                  Pilih Gender Pendaftar
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {(["IKHWAN", "AKHWAT"] as Gender[]).map((g) => (
                    <button
                      type="button"
                      key={g}
                      onClick={() => {
                        setGender(g);
                        setMaritalStatus(g === "IKHWAN" ? "Lajang" : "Gadis");
                      }}
                      className={`rounded-xl border py-2.5 text-sm font-semibold transition ${
                        gender === g
                          ? "border-[#5b3e82] bg-purple-50 text-[#5b3e82]"
                          : "border-stone-200 text-stone-600"
                      }`}
                    >
                      {g === "IKHWAN" ? "Ikhwan (Kode: I)" : "Akhwat (Kode: A)"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-[#f5f2f9] p-4">
                <div className="text-xs font-bold text-[#5b3e82]">
                  Syarat Daftar Member Akad Project (11 Poin Wajib):
                </div>
                <ol className="mt-2.5 space-y-1.5 pl-4 text-xs leading-relaxed text-stone-700 list-decimal">
                  {SYARAT_DAFTAR_AP.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ol>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Username Instagram Akun Utama (Syarat No. 4)
                  </label>
                  <input
                    value={socialUsername}
                    onChange={(e) => setSocialUsername(e.target.value)}
                    placeholder="Contoh: @username_asli (bukan akun fake)"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Upload Screenshot Follow @akadprojectid
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-stone-300 bg-stone-50 px-3 py-2 text-xs text-stone-600 hover:border-[#5b3e82]">
                    <Upload className="h-4 w-4 text-[#5b3e82]" />
                    <span className="truncate">
                      {igProofName || "Pilih file screenshot follow IG"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        setIgProofName(e.target.files?.[0]?.name ?? "")
                      }
                    />
                  </label>
                </div>
              </div>

              <label className="flex items-start gap-2.5 rounded-xl border border-purple-200 bg-purple-50/60 p-3 text-xs text-purple-950">
                <input
                  type="checkbox"
                  checked={syaratAgreed}
                  onChange={(e) => setSyaratAgreed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#5b3e82]"
                />
                <span>
                  Saya <strong>{gender === "IKHWAN" ? "Ikhwan" : "Akhwat"}</strong>{" "}
                  telah membaca dan memahami seluruh 11 persyaratan untuk
                  menjadi member Akad Project, serta sudah mendapat izin/restu
                  orang tua.
                </span>
              </label>

              {step1Error && (
                <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs font-medium text-red-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{step1Error}</span>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNextFromStep1}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#5b3e82] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#482f69]"
                >
                  Lanjut ke Seleksi Manhaj
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: 15 Pertanyaan Seleksi Member */}
          {regStep === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-xl bg-amber-50 p-3.5 text-xs text-amber-950">
                <div>
                  <strong>Seleksi Manhaj:</strong> Seluruh 15 pertanyaan wajib
                  dijawab dengan benar & jujur sebelum lanjut ke tahap Tulis CV.
                </div>
                <span className="ml-3 shrink-0 rounded-lg bg-white px-2.5 py-1 font-bold text-[#5b3e82]">
                  {answeredCount} / {PERTANYAAN_SELEKSI_AP.length}
                </span>
              </div>

              <div className="max-h-[460px] space-y-3 overflow-y-auto pr-1">
                {PERTANYAAN_SELEKSI_AP.map((question, idx) => (
                  <div
                    key={question}
                    className="rounded-2xl border border-stone-200 bg-[#f5f2f9] p-3.5"
                  >
                    <label className="mb-1.5 block text-xs font-bold text-stone-800">
                      {idx + 1}. {question}
                    </label>
                    <input
                      type="text"
                      value={selectionAnswers[idx]}
                      onChange={(e) => {
                        const copy = [...selectionAnswers];
                        copy[idx] = e.target.value;
                        setSelectionAnswers(copy);
                      }}
                      placeholder="Tulis jawaban antum di sini..."
                      className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs focus:border-[#5b3e82] focus:outline-none"
                    />
                  </div>
                ))}
              </div>

              {step2Error && (
                <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs font-medium text-red-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{step2Error}</span>
                </div>
              )}

              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setRegStep(1)}
                  className="inline-flex items-center gap-1 rounded-xl border border-stone-300 px-4 py-2.5 text-xs font-semibold text-stone-700"
                >
                  <ChevronLeft className="h-4 w-4" /> Kembali
                </button>
                <button
                  type="button"
                  onClick={handleNextFromStep2}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#5b3e82] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#482f69]"
                >
                  Lanjut ke Tulis CV
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Form CV 5 Bagian Resmi AP */}
          {regStep === 3 && (
            <form onSubmit={handleRegisterSubmit} className="space-y-6">
              {/* Bagian 1: Data Diri */}
              <div className="space-y-3">
                <h3 className="border-b border-stone-200 pb-1.5 text-sm font-bold text-[#5b3e82]">
                  1. Data Diri ({gender === "IKHWAN" ? "CV Ikhwan" : "CV Akhwat"})
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nama Lengkap (Rahasia / Layer 3)"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    required
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="Nomor WhatsApp Pribadi Aktif (08xx)"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <PasswordInput
                    required
                    minLength={6}
                    value={regPassword}
                    onChange={setRegPassword}
                    placeholder="Buat Kata Sandi Login (min. 6 karakter)"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs focus:border-[#5b3e82] focus:outline-none"
                  />
                  <input
                    value={customMemberNumber}
                    onChange={(e) => setCustomMemberNumber(e.target.value)}
                    placeholder="No. ID Lama AP (Opsional, misal: 1343)"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    required
                    value={birthPlaceDate}
                    onChange={(e) => setBirthPlaceDate(e.target.value)}
                    placeholder="Tempat, Tanggal Lahir (misal: Bekasi, 04-04-2001)"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    required
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="Usia (tahun)"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    required
                    value={maritalStatus}
                    onChange={(e) => setMaritalStatus(e.target.value)}
                    placeholder="Status (Lajang/Gadis/Duda/Janda)"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    required
                    value={domicileCity}
                    onChange={(e) => setDomicileCity(e.target.value)}
                    placeholder="Domisili (Kota)"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    required
                    value={ethnicity}
                    onChange={(e) => setEthnicity(e.target.value)}
                    placeholder="Suku (misal: Jawa, Batak, Sunda)"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    required
                    value={occupationSector}
                    onChange={(e) => setOccupationSector(e.target.value)}
                    placeholder="Pekerjaan"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    required
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    placeholder="Pendidikan Terakhir"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    required
                    value={personalityType}
                    onChange={(e) => setPersonalityType(e.target.value)}
                    placeholder="Sifat Dasar (Hasil Tes Psikologi: Melankolis/Plegmatis/dll)"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              {/* Bagian 2: Kondisi Fisik */}
              <div className="space-y-3">
                <h3 className="border-b border-stone-200 pb-1.5 text-sm font-bold text-[#5b3e82]">
                  2. Kondisi Fisik
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    type="number"
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    placeholder="Tinggi Badan (cm)"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    required
                    type="number"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    placeholder="Berat Badan (kg)"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    required
                    value={physicalTraits}
                    onChange={(e) => setPhysicalTraits(e.target.value)}
                    placeholder="Ciri Fisik (misal: kulit sawo matang, berkacamata)"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs sm:col-span-2"
                  />
                  <input
                    required
                    value={medicalHistory}
                    onChange={(e) => setMedicalHistory(e.target.value)}
                    placeholder="Riwayat Penyakit yang Relevan (atau 'Tidak ada')"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs sm:col-span-2"
                  />
                  <label className="flex items-center gap-2 text-xs text-stone-700">
                    <input
                      type="checkbox"
                      checked={isSmoker}
                      onChange={(e) => setIsSmoker(e.target.checked)}
                    />
                    Merokok? (Centang jika Ya)
                  </label>
                  <label className="flex items-center gap-2 text-xs text-stone-700">
                    <input
                      type="checkbox"
                      checked={hasTattoo}
                      onChange={(e) => setHasTattoo(e.target.checked)}
                    />
                    Bertato? (Centang jika Ya)
                  </label>
                </div>
              </div>

              {/* Bagian 3: Ibadah & Agama */}
              <div className="space-y-3">
                <h3 className="border-b border-stone-200 pb-1.5 text-sm font-bold text-[#5b3e82]">
                  3. Ibadah & Agama
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    value={quranReading}
                    onChange={(e) => setQuranReading(e.target.value)}
                    placeholder="Bacaan Al-Qur'an (misal: Lancar / tahsin)"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    required
                    value={quranMemorization}
                    onChange={(e) => setQuranMemorization(e.target.value)}
                    placeholder="Hafalan Al-Qur'an"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    required
                    value={salafDuration}
                    onChange={(e) => setSalafDuration(e.target.value)}
                    placeholder="Lama Belajar Manhaj Salaf (misal: 5 tahun / sejak 2024)"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    required
                    value={syariAppearance}
                    onChange={(e) => setSyariAppearance(e.target.value)}
                    placeholder={
                      gender === "IKHWAN"
                        ? "Penampilan (Berjenggot / Tidak isbal)"
                        : "Penampilan (Hijab syar'i / Bercadar)"
                    }
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    required
                    value={asatidzahReference}
                    onChange={(e) => setAsatidzahReference(e.target.value)}
                    placeholder="Ustadz Rujukan (min. 3 ustadz)"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs sm:col-span-2"
                  />
                </div>
              </div>

              {/* Bagian 4: Keluarga & Sosial */}
              <div className="space-y-3">
                <h3 className="border-b border-stone-200 pb-1.5 text-sm font-bold text-[#5b3e82]">
                  4. Keluarga & Sosial
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    value={childOrder}
                    onChange={(e) => setChildOrder(e.target.value)}
                    placeholder="Anak ke-... dari ... bersaudara"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    required
                    value={parentsDomicile}
                    onChange={(e) => setParentsDomicile(e.target.value)}
                    placeholder="Domisili Orang Tua"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    required
                    value={mainActivities}
                    onChange={(e) => setMainActivities(e.target.value)}
                    placeholder="Kesibukan Utama Sekarang"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <select
                    value={marriageTrack}
                    onChange={(e) =>
                      setMarriageTrack(e.target.value as MarriageTrack)
                    }
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  >
                    <option value="MONOGAMI">
                      {gender === "IKHWAN"
                        ? "Keinginan Poligami: Tidak (Monogami)"
                        : "Kesiapan Dipoligami: Tidak (Monogami)"}
                    </option>
                    <option
                      value={
                        gender === "IKHWAN"
                          ? "POLIGAMI_PENGAJU"
                          : "POLIGAMI_SIAP"
                      }
                    >
                      {gender === "IKHWAN"
                        ? "Keinginan Poligami: Ya (Program Poligami)"
                        : "Kesiapan Dipoligami: Ya (Terbuka Poligami Syar'i)"}
                    </option>
                  </select>
                  {gender === "IKHWAN" && (
                    <input
                      value={familyCareExperience}
                      onChange={(e) => setFamilyCareExperience(e.target.value)}
                      placeholder="Pengalaman Mengurus Keluarga / Orang Tua"
                      className="rounded-xl border border-stone-300 px-3 py-2 text-xs sm:col-span-2"
                    />
                  )}
                  <textarea
                    required
                    rows={2}
                    value={marriageVision}
                    onChange={(e) => setMarriageVision(e.target.value)}
                    placeholder="Harapan Setelah Menikah"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs sm:col-span-2"
                  />
                  <label className="flex items-center gap-2 text-xs text-stone-700 sm:col-span-2">
                    <input
                      type="checkbox"
                      checked={willingToRelocate}
                      onChange={(e) => setWillingToRelocate(e.target.checked)}
                      className="accent-[#5b3e82]"
                    />
                    Bersedia tinggal di luar domisili saat ini / di mana saja
                  </label>
                </div>
              </div>

              {/* Bagian 5: Ta'aruf & Pernikahan */}
              <div className="space-y-3">
                <h3 className="border-b border-stone-200 pb-1.5 text-sm font-bold text-[#5b3e82]">
                  5. Ta&apos;aruf & Pernikahan
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <textarea
                    required
                    rows={2}
                    value={partnerCriteria}
                    onChange={(e) => setPartnerCriteria(e.target.value)}
                    placeholder={
                      gender === "IKHWAN" ? "Kriteria Istri" : "Kriteria Suami"
                    }
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs sm:col-span-2"
                  />
                  <input
                    required
                    value={marriageTarget}
                    onChange={(e) => setMarriageTarget(e.target.value)}
                    placeholder="Target Menikah (misal: 2027 / tahun depan)"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  {gender === "AKHWAT" && (
                    <label className="flex items-center gap-2 text-xs text-stone-700">
                      <input
                        type="checkbox"
                        checked={acceptsWidower}
                        onChange={(e) => setAcceptsWidower(e.target.checked)}
                        className="accent-[#5b3e82]"
                      />
                      Bersedia menerima Duda? (Centang jika Ya)
                    </label>
                  )}
                  <input
                    required
                    value={fiveStrengths}
                    onChange={(e) => setFiveStrengths(e.target.value)}
                    placeholder="5 Kelebihan Diri"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs sm:col-span-2"
                  />
                  <input
                    required
                    value={weaknesses}
                    onChange={(e) => setWeaknesses(e.target.value)}
                    placeholder="Kekurangan / Sifat yang Sedang Diperbaiki"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs sm:col-span-2"
                  />
                  <textarea
                    rows={2}
                    value={additionalNotes}
                    onChange={(e) => setAdditionalNotes(e.target.value)}
                    placeholder="Hal Lain yang Ingin Disampaikan (Opsional)"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs sm:col-span-2"
                  />
                </div>
              </div>

              {/* Upload Foto Diri Wajib (Syarat No. 6) */}
              <div className="space-y-2 rounded-2xl border border-purple-200 bg-[#f5f2f9] p-4">
                <label className="block text-xs font-bold text-[#5b3e82]">
                  Unggah Foto Diri (Wajib — Sesuai Syarat No. 6, Privasi Terjaga)
                </label>
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-stone-300 bg-white px-3.5 py-2.5 text-xs text-stone-700 hover:border-[#5b3e82]">
                  <Upload className="h-4 w-4 text-[#5b3e82]" />
                  <span className="truncate">
                    {photoProofName || "Pilih file foto diri (JPG/PNG)"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      setPhotoProofName(e.target.files?.[0]?.name ?? "")
                    }
                  />
                </label>
              </div>

              {regError && (
                <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs font-medium text-red-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{regError}</span>
                </div>
              )}

              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setRegStep(2)}
                  className="inline-flex items-center gap-1 rounded-xl border border-stone-300 px-4 py-2.5 text-xs font-semibold text-stone-700"
                >
                  <ChevronLeft className="h-4 w-4" /> Kembali
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-[#5b3e82] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#482f69] disabled:opacity-50"
                >
                  {submitting
                    ? "Menyimpan ke Database..."
                    : "Kirim Seleksi & Dapatkan No. ID AP"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* TAB 2: Klaim Akun Member Lama */}
      {tab === "claim" && (
        <form
          onSubmit={handleClaim}
          className="space-y-5 rounded-3xl border border-[#e6dff0] bg-white p-6 shadow-xs sm:p-8"
        >
          <div className="rounded-xl border border-purple-200 bg-purple-50/70 p-4 text-xs leading-relaxed text-purple-950">
            <strong>Aktivasi Member Lama:</strong> Masukkan No. ID lama Anda
            beserta nomor WhatsApp yang sudah diimpor Admin ke database untuk
            membuat kata sandi baru. Jika database masih kosong, Anda dapat
            langsung mendaftar di tab <strong>Daftar Baru</strong> dan mengisi
            kolom <em>No. ID Lama AP</em>.
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                No. ID Lama Akad Project
              </label>
              <input
                type="text"
                required
                value={legacyId}
                onChange={(e) => setLegacyId(e.target.value)}
                placeholder="Contoh: 1343 atau I 1343"
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                Nomor WhatsApp Terdaftar
              </label>
              <input
                type="text"
                required
                value={legacyWa}
                onChange={(e) => setLegacyWa(e.target.value)}
                placeholder="Contoh: 08xxxxxxxxxx"
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                Buat Kata Sandi Baru (Min. 6 karakter)
              </label>
              <PasswordInput
                required
                minLength={6}
                value={legacyPassword}
                onChange={setLegacyPassword}
                placeholder="Kata sandi untuk login selanjutnya"
              />
            </div>
          </div>

          {claimResult && (
            <div
              className={`flex items-start gap-2 rounded-xl p-3.5 text-xs font-medium ${
                claimResult.ok
                  ? "bg-emerald-50 text-emerald-900"
                  : "bg-red-50 text-red-800"
              }`}
            >
              {claimResult.ok ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{claimResult.message}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-[#5b3e82] py-3 text-sm font-semibold text-white transition hover:bg-[#482f69]"
          >
            Verifikasi & Aktifkan No. ID Lama
          </button>
        </form>
      )}

      {/* TAB 3: Masuk Member Resmi (+ Preview Uji Coba Tersembunyi) */}
      {tab === "login" && (
        <div className="space-y-5 rounded-3xl border border-[#e6dff0] bg-white p-6 shadow-xs sm:p-8">
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-stone-900">
              <ShieldCheck className="h-5 w-5 text-[#5b3e82]" />
              Masuk ke Akun Member Akad Project
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                No. ID, Nomor WhatsApp, atau Kode Staff
              </label>
              <input
                type="text"
                required
                value={loginIdentifier}
                onChange={(e) => setLoginIdentifier(e.target.value)}
                placeholder="Contoh: 1343, 08xxxxxxxxxx, atau SA-01"
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-[#5b3e82] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Kata Sandi
              </label>
              <PasswordInput
                required
                value={loginPassword}
                onChange={setLoginPassword}
                placeholder="Masukkan kata sandi akun Anda"
              />
              <div className="mt-1.5 text-right">
                <button
                  type="button"
                  onClick={() => {
                    setForgotId(loginIdentifier);
                    setForgotResult(null);
                    setShowForgotModal(true);
                  }}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline"
                >
                  Lupa kata sandi?
                </button>
              </div>
            </div>

            {loginError && (
              <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs font-medium text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#5b3e82] py-3 text-sm font-semibold text-white transition hover:bg-[#482f69] disabled:opacity-50"
            >
              {submitting ? "Memeriksa Akun..." : "Masuk"}
            </button>
          </form>
        </div>
      )}

      {/* Modal Lupa Kata Sandi */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleForgotSubmit}
            className="w-full max-w-md space-y-4 rounded-3xl bg-white p-6 shadow-xl"
          >
            <div>
              <h2 className="text-base font-bold text-stone-900">
                Reset Kata Sandi
              </h2>
              <p className="mt-1 text-xs text-stone-500">
                Masukkan No. ID / Kode Staff beserta Nomor WhatsApp terdaftar
                untuk membuat kata sandi baru.
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-stone-700">
                  No. ID atau Kode Staff
                </label>
                <input
                  type="text"
                  required
                  value={forgotId}
                  onChange={(e) => setForgotId(e.target.value)}
                  placeholder="Contoh: 1343 atau SA-01"
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-[#5b3e82] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-stone-700">
                  Nomor WhatsApp Terdaftar
                </label>
                <input
                  type="text"
                  required
                  value={forgotWa}
                  onChange={(e) => setForgotWa(e.target.value)}
                  placeholder="Contoh: 08xxxxxxxxxx"
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-[#5b3e82] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-stone-700">
                  Kata Sandi Baru (Min. 6 karakter)
                </label>
                <PasswordInput
                  required
                  minLength={6}
                  value={forgotNewPass}
                  onChange={setForgotNewPass}
                  placeholder="Buat kata sandi baru"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-stone-700">
                  Ulangi Kata Sandi Baru
                </label>
                <PasswordInput
                  required
                  minLength={6}
                  value={forgotConfirmPass}
                  onChange={setForgotConfirmPass}
                  placeholder="Ketik ulang kata sandi baru"
                />
              </div>
            </div>

            {forgotResult && (
              <div
                className={`flex items-start gap-2 rounded-xl p-3 text-xs font-medium ${
                  forgotResult.ok
                    ? "bg-emerald-50 text-emerald-900"
                    : "bg-red-50 text-red-800"
                }`}
              >
                {forgotResult.ok ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>{forgotResult.message}</span>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="rounded-xl px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100"
              >
                Tutup
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-[#5b3e82] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#482f69] disabled:opacity-50"
              >
                {submitting ? "Menyimpan..." : "Simpan Kata Sandi Baru"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md rounded-2xl border border-[#e6dff0] bg-white p-8 text-center text-sm text-stone-500">
          Memuat gerbang masuk...
        </div>
      }
    >
      <AuthPageContent />
    </Suspense>
  );
}

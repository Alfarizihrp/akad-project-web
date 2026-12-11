"use client";

import { useMemo, useState } from "react";
import {
  Copy,
  CheckCircle2,
  XCircle,
  Upload,
  ShieldBan,
  Settings,
  ClipboardList,
  CreditCard,
  Users,
  FileCheck,
  UserCog,
  Download,
} from "lucide-react";
import { useAkad } from "@/context/AkadContext";
import { AuthGuard } from "@/components/AuthGuard";
import { PasswordInput } from "@/components/PasswordInput";

function AdminContent() {
  const {
    currentUser,
    members,
    sessions,
    payments,
    selections,
    bankAccount,
    marriageReports,
    blacklistedCodes,
    verifyPayment,
    reviewSelection,
    recordViolationStrike,
    createAdminAccount,
    updateUserRole,
    updateBankAccount,
    blacklistMemberInternal,
    importLegacyCsv,
    showToast,
  } = useAkad();

  const [csvText, setCsvText] = useState("");
  const [adminName, setAdminName] = useState("");
  const [adminWa, setAdminWa] = useState("");
  const [adminPass, setAdminPass] = useState("");
  const [adminRole, setAdminRole] = useState<
    "ADMIN_IKHWAN" | "ADMIN_AKHWAT" | "SUPER_ADMIN"
  >("ADMIN_IKHWAN");
  const [adminPrefix, setAdminPrefix] = useState<"SA" | "MSF" | "MSH" | "ADM">(
    "MSF"
  );
  const [adminCustomId, setAdminCustomId] = useState("");

  const [tab, setTab] = useState<
    "weekly" | "selection" | "payments" | "mediation" | "admins" | "migration"
  >("weekly");
  const [targetGroup, setTargetGroup] = useState<"GRUP_IKHWAN" | "GRUP_AKHWAT">(
    "GRUP_IKHWAN"
  );
  const [includeWebLink, setIncludeWebLink] = useState(true);

  // Bank Settings
  const [bank, setBank] = useState(bankAccount.bank);
  const [accNum, setAccNum] = useState(bankAccount.accountNumber);
  const [accHolder, setAccHolder] = useState(bankAccount.accountHolder);

  // Generator List Mingguan 1-Klik:
  // Untuk Grup Ikhwan -> tampilkan Akhwat berstatus TERSEDIA
  // Untuk Grup Akhwat -> tampilkan Ikhwan berstatus TERSEDIA
  const weeklyText = useMemo(() => {
    const showGender = targetGroup === "GRUP_IKHWAN" ? "AKHWAT" : "IKHWAN";
    const list = members.filter(
      (m) =>
        m.role === "MEMBER" &&
        m.gender === showGender &&
        m.availability === "TERSEDIA" &&
        m.claimStatus !== "BLACKLISTED"
    );

    const formatStatus = (maritalStatus: string, childrenCount: number) => {
      const lower = maritalStatus.toLowerCase();
      if (lower.includes("lajang") || lower.includes("gadis")) return "Single";
      if (lower.includes("janda") || lower.includes("duda")) {
        return childrenCount > 0
          ? `Single Parent (${childrenCount} anak)`
          : "Single (Pernah Menikah)";
      }
      return maritalStatus;
    };

    const header =
      targetGroup === "GRUP_IKHWAN"
        ? "List Akhwat Yang Belum Berta'aruf:\nNama/Nomor ID - Domisili - Usia - Status\n"
        : "List Ikhwan yang Belum Berta'aruf\n\nNo. ID/Nama – Domisili – Usia – Status\n";

    const lines = list.map((m, idx) => {
      const statusLabel = formatStatus(m.maritalStatus, m.childrenCount);
      const baseLine = `${idx + 1}. ID ${m.memberNumber} - ${m.domicileCity} - ${m.age} th - ${statusLabel}`;
      return includeWebLink
        ? `${baseLine}\n   🔗 https://akadproject.id/katalog?q=${m.memberNumber}`
        : baseLine;
    });

    const footer = includeWebLink
      ? "\n📌 Klik link atau cari No. ID di Web Akad Project untuk melihat CV 5 Bagian & mengajukan ta'aruf.\nBarakallahu fiikum — @akadprojectid"
      : "";

    return [header, ...lines, footer].filter(Boolean).join("\n");
  }, [members, targetGroup, includeWebLink]);

  const handleCopyWeekly = () => {
    navigator.clipboard?.writeText(weeklyText);
    showToast("List mingguan berhasil disalin! Siap ditempel ke grup WhatsApp.");
  };

  const parsedCsvRows = useMemo(() => {
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    return lines
      .map((line) => {
        // Mendukung koma (,), titik koma (;) dari Excel Indonesia, maupun Tab dari Google Sheets
        const sep = line.includes("\t") ? "\t" : line.includes(";") ? ";" : ",";
        const cols = line
          .split(sep)
          .map((x) => (x || "").replace(/^"|"$/g, "").trim());
        const [rawId, rawGender, fullName, rawWa, domicileCity, rawAge, rawTier] =
          cols;
        const memberNumber = Number(String(rawId || "").replace(/\D/g, ""));
        const digitsWa = String(rawWa || "").replace(/\D/g, "");
        const gUpper = String(rawGender || "").toUpperCase();
        const gender: "IKHWAN" | "AKHWAT" =
          gUpper.includes("AKH") || gUpper === "A" || gUpper === "P" || gUpper === "W"
            ? "AKHWAT"
            : "IKHWAN";
        return {
          memberNumber,
          gender,
          fullName: fullName || `Member ${memberNumber}`,
          whatsapp: digitsWa,
          domicileCity: domicileCity || "-",
          age: Number(String(rawAge || "").replace(/\D/g, "")) || 25,
          tier: (String(rawTier || "").toUpperCase().includes("PREM")
            ? "PREMIUM"
            : "REGULER") as "REGULER" | "PREMIUM",
        };
      })
      .filter((r) => r.memberNumber > 0 && r.whatsapp.length >= 9);
  }, [csvText]);

  const handleCsvFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCsvText(String(reader.result || ""));
    };
    reader.readAsText(file);
  };

  const handleDownloadCsvTemplate = () => {
    const sample = [
      "NoID,Gender,Nama,NoWA,Kota,Usia,Tier",
      "1661,AKHWAT,Nama Akhwat,081234561661,Sekayu,26,REGULER",
      "1326,IKHWAN,Nama Ikhwan,081234561326,Padang,28,PREMIUM",
    ].join("\n");
    const blob = new Blob([sample], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "template_migrasi_akad_project.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRealCsvImport = async () => {
    if (parsedCsvRows.length === 0) {
      showToast(
        "Belum ada baris CSV valid. Format: NoID,IKHWAN/AKHWAT,Nama,NoWA(min 9 digit),Kota,Usia,REGULER/PREMIUM"
      );
      return;
    }
    await importLegacyCsv(parsedCsvRows);
    setCsvText("");
  };

  const pendingPaymentsCount = payments.filter(
    (p) => p.status === "PENDING_VERIFICATION"
  ).length;
  const pendingSelectionCount = selections.filter(
    (s) => s.reviewStatus === "PENDING"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#e6dff0] bg-white p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <img
            src="/akad-logo.jpg"
            alt="Logo Akad Project"
            className="h-14 w-14 shrink-0 rounded-full border-2 border-[#d6c8e8] object-cover shadow-xs"
          />
          <div>
            <span className="rounded-lg bg-[#5b3e82] px-2.5 py-1 text-[11px] font-bold text-white">
              PORTAL ADMIN & MUSYRIF AP
            </span>
            <h1 className="mt-1.5 text-2xl font-bold text-stone-900">
              Dashboard Operasional Akad Project
            </h1>
            <p className="mt-0.5 text-xs text-stone-500">
              Otomatisasi list mingguan, verifikasi bukti transfer, pemantauan
              ruang mediasi, dan migrasi No. ID lama.
            </p>
          </div>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          {
            id: "weekly" as const,
            label: "Generator List Mingguan (1-Klik)",
            icon: ClipboardList,
          },
          {
            id: "selection" as const,
            label: `Seleksi 15 Pertanyaan (${pendingSelectionCount})`,
            icon: FileCheck,
          },
          {
            id: "payments" as const,
            label: `Verifikasi Transfer (${pendingPaymentsCount})`,
            icon: CreditCard,
          },
          {
            id: "mediation" as const,
            label: `Mediasi & Blacklist (${sessions.length})`,
            icon: Users,
          },
          {
            id: "admins" as const,
            label: "Tim Admin",
            icon: UserCog,
          },
          {
            id: "migration" as const,
            label: "Migrasi CSV & Pengaturan Bank",
            icon: Settings,
          },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                tab === t.id
                  ? "bg-[#5b3e82] text-white"
                  : "border border-[#e6dff0] bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Generator List Mingguan */}
      {tab === "weekly" && (
        <section className="space-y-4 rounded-3xl border border-[#e6dff0] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-stone-900">
                Auto-Generator List Mingguan Grup WhatsApp
              </h2>
              <p className="text-xs text-stone-500">
                Hanya menarik member berstatus <strong>Tersedia</strong> secara
                otomatis—menggantikan rekap manual tim AP setiap pekan.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setTargetGroup("GRUP_IKHWAN")}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
                  targetGroup === "GRUP_IKHWAN"
                    ? "bg-[#5b3e82] text-white"
                    : "border border-stone-200 text-stone-600"
                }`}
              >
                Untuk Grup Ikhwan (List Akhwat)
              </button>
              <button
                onClick={() => setTargetGroup("GRUP_AKHWAT")}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
                  targetGroup === "GRUP_AKHWAT"
                    ? "bg-[#5b3e82] text-white"
                    : "border border-stone-200 text-stone-600"
                }`}
              >
                Untuk Grup Akhwat (List Ikhwan)
              </button>
            </div>
          </div>

          <textarea
            readOnly
            rows={12}
            value={weeklyText}
            className="w-full rounded-2xl border border-stone-200 bg-[#f5f2f9] p-4 font-mono text-xs leading-relaxed text-stone-800"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-stone-700">
              <input
                type="checkbox"
                checked={includeWebLink}
                onChange={(e) => setIncludeWebLink(e.target.checked)}
                className="h-4 w-4 accent-[#5b3e82]"
              />
              Sertakan link profil web di bawah setiap No. ID
            </label>
            <button
              onClick={handleCopyWeekly}
              className="inline-flex items-center gap-2 rounded-xl bg-[#8e73b3] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#765a9c]"
            >
              <Copy className="h-4 w-4" />
              Salin Teks List Pekan Ini (Siap Paste ke Grup WA)
            </button>
          </div>
        </section>
      )}

      {/* TAB 1B: Review 15 Pertanyaan Seleksi Member */}
      {tab === "selection" && (
        <section className="space-y-4 rounded-3xl border border-[#e6dff0] bg-white p-6">
          <h2 className="text-base font-bold text-stone-900">
            Antrean Review 15 Pertanyaan Seleksi Manhaj & Bukti Follow IG
          </h2>
          {selections.map((sel) => (
            <div
              key={sel.memberId}
              className="space-y-3 rounded-2xl border border-stone-200 bg-[#f5f2f9] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs">
                  <span className="rounded bg-[#5b3e82] px-2 py-0.5 font-bold text-white">
                    {sel.memberCode}
                  </span>{" "}
                  <span className="font-semibold text-stone-800">
                    IG Akun Utama: {sel.socialMediaUsername}
                  </span>{" "}
                  • Bukti Follow: <code>{sel.igFollowProofName}</code>
                </div>
                {sel.reviewStatus === "PENDING" ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => reviewSelection(sel.memberId, true)}
                      className="rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Lolos Seleksi
                    </button>
                    <button
                      onClick={() => reviewSelection(sel.memberId, false)}
                      className="rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700"
                    >
                      Tolak
                    </button>
                  </div>
                ) : (
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                    {sel.reviewStatus}
                  </span>
                )}
              </div>
              <div className="grid max-h-60 gap-2 overflow-y-auto rounded-xl border border-stone-200 bg-white p-3 text-xs sm:grid-cols-2">
                {sel.answers.map((a) => (
                  <div key={a.number} className="border-b border-stone-100 pb-1.5">
                    <div className="font-semibold text-stone-800">
                      {a.number}. {a.question}
                    </div>
                    <div className="text-stone-600">➡️ {a.answer}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* TAB 2: Verifikasi Pembayaran */}
      {tab === "payments" && (
        <section className="space-y-4 rounded-3xl border border-[#e6dff0] bg-white p-6">
          <h2 className="text-base font-bold text-stone-900">
            Antrean Verifikasi Bukti Transfer
          </h2>
          <div className="space-y-3">
            {payments.map((p) => (
              <div
                key={p.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-stone-200 bg-[#f5f2f9] p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#5b3e82] px-2 py-0.5 font-bold text-white">
                      {p.memberCode}
                    </span>
                    <span className="font-bold text-stone-900">{p.label}</span>
                  </div>
                  <div className="text-stone-600">
                    Nominal:{" "}
                    <strong>Rp{p.amountIdr.toLocaleString("id-ID")}</strong> •
                    Bukti: <code>{p.proofFileName}</code> • {p.createdAt}
                  </div>
                </div>

                {p.status === "PENDING_VERIFICATION" ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => verifyPayment(p.id, true)}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Setujui & Aktifkan
                    </button>
                    <button
                      onClick={() => verifyPayment(p.id, false)}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Tolak
                    </button>
                  </div>
                ) : (
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      p.status === "APPROVED"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {p.status}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: Pantau Mediasi, Laporan Khitbah & Blacklist Internal */}
      {tab === "mediation" && (
        <div className="grid gap-6 md:grid-cols-2">
          <section className="space-y-3 rounded-3xl border border-[#e6dff0] bg-white p-6">
            <h2 className="text-base font-bold text-stone-900">
              Ruang Mediasi Aktif & Arsip
            </h2>
            {sessions.map((s) => (
              <div
                key={s.id}
                className="rounded-2xl border border-stone-200 bg-[#f5f2f9] p-3.5 text-xs"
              >
                <div className="flex items-center justify-between font-bold text-[#5b3e82]">
                  <span>{s.roomTitle}</span>
                  <span>{s.daysRemaining} hari tersisa</span>
                </div>
                <div className="mt-1 text-stone-600">
                  Status: {s.status} • Pesan: {s.messages.length}
                </div>
              </div>
            ))}

            {marriageReports.length > 0 && (
              <div className="pt-3">
                <h3 className="text-xs font-bold text-amber-900">
                  Laporan Khitbah / Akad & Testimoni Masuk:
                </h3>
                {marriageReports.map((r) => (
                  <div
                    key={r.id}
                    className="mt-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs"
                  >
                    <div className="font-bold">
                      {r.memberCode} × {r.partnerCode} ({r.statusType} •{" "}
                      {r.plannedAkadDate})
                    </div>
                    <p className="mt-1 italic text-stone-700">
                      &ldquo;{r.testimonial}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-3 rounded-3xl border border-[#e6dff0] bg-white p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-stone-900">
              <ShieldBan className="h-4 w-4 text-red-700" />
              Penegakan SOP & Blacklist Internal
            </h2>
            <p className="text-xs text-stone-500">
              Sesuai SOP B.3: Blacklist hanya menyimpan hash NIK/WA secara
              internal. Informasi pribadi dan CV tidak pernah disebarluaskan.
            </p>
            <div className="space-y-2">
              {members
                .filter((m) => m.role === "MEMBER")
                .slice(0, 5)
                .map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-xl border border-stone-200 px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-bold text-[#5b3e82]">
                        {m.displayCode}
                      </span>{" "}
                      <span className="text-stone-500">
                        ({m.tier} • Pelanggaran: {m.violationCount}/3)
                      </span>
                    </div>
                    {m.claimStatus !== "BLACKLISTED" ? (
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => recordViolationStrike(m.id)}
                          className="rounded-lg border border-amber-300 bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
                        >
                          +1 Pelanggaran
                        </button>
                        <button
                          onClick={() => blacklistMemberInternal(m.id)}
                          className="rounded-lg border border-red-200 px-2 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50"
                        >
                          Blacklist
                        </button>
                      </div>
                    ) : (
                      <span className="rounded bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-800">
                        BLACKLISTED
                      </span>
                    )}
                  </div>
                ))}
            </div>
            {blacklistedCodes.length > 0 && (
              <div className="rounded-xl bg-red-50 p-3 text-xs text-red-800">
                Terdaftar di Blacklist Internal: {blacklistedCodes.join(", ")}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 3B: Tambah & Kelola Tim Admin (Khusus SUPER_ADMIN) */}
      {tab === "admins" && (
        <div className="grid gap-6 md:grid-cols-2">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await createAdminAccount({
                fullName: adminName,
                whatsapp: adminWa,
                password: adminPass,
                role: adminRole,
                staffPrefix: adminPrefix,
                memberNumber: adminCustomId.trim() || undefined,
              });
              if (res.ok) {
                setAdminName("");
                setAdminWa("");
                setAdminPass("");
                setAdminCustomId("");
              }
            }}
            className="space-y-4 rounded-3xl border border-[#e6dff0] bg-white p-6"
          >
            <h2 className="flex items-center gap-2 text-base font-bold text-stone-900">
              <UserCog className="h-4 w-4 text-[#5b3e82]" />
              Tambah Admin / Musyrif Baru
            </h2>
            {currentUser.role !== "SUPER_ADMIN" ? (
              <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-950">
                Hanya <strong>Super Admin</strong> yang dapat menambahkan atau
                mengubah peran tim Admin.
              </p>
            ) : (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="mb-1 block font-semibold text-stone-700">
                    Nama Lengkap Admin
                  </label>
                  <input
                    required
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    placeholder="Contoh: Musyrifah Ummu Aisyah"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-stone-700">
                    Jenis Tim & Kode Unik Otomatis
                  </label>
                  <select
                    value={adminPrefix}
                    onChange={(e) => {
                      const p = e.target.value as "SA" | "MSF" | "MSH" | "ADM";
                      setAdminPrefix(p);
                      setAdminRole(
                        p === "SA"
                          ? "SUPER_ADMIN"
                          : p === "MSH"
                            ? "ADMIN_AKHWAT"
                            : "ADMIN_IKHWAN"
                      );
                    }}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  >
                    <option value="MSF">Musyrif Ikhwan (Kode: MSF-xx)</option>
                    <option value="MSH">Musyrifah Akhwat (Kode: MSH-xx)</option>
                    <option value="ADM">Admin Operasional (Kode: ADM-xx)</option>
                    <option value="SA">Super Admin (Kode: SA-xx)</option>
                  </select>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold text-stone-700">
                      Nomor WhatsApp Login
                    </label>
                    <input
                      required
                      value={adminWa}
                      onChange={(e) => setAdminWa(e.target.value)}
                      placeholder="08xxxxxxxxxx"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-stone-700">
                      No. ID (Opsional)
                    </label>
                    <input
                      value={adminCustomId}
                      onChange={(e) => setAdminCustomId(e.target.value)}
                      placeholder="Kosongkan untuk otomatis"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-stone-700">
                    Kata Sandi Awal (Min. 6 karakter)
                  </label>
                  <PasswordInput
                    required
                    minLength={6}
                    value={adminPass}
                    onChange={setAdminPass}
                    placeholder="Kata sandi login admin"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#5b3e82] py-2.5 text-xs font-semibold text-white transition hover:bg-[#482f69]"
                >
                  Buat Akun Admin Baru
                </button>
              </div>
            )}
          </form>

          <section className="space-y-3 rounded-3xl border border-[#e6dff0] bg-white p-6">
            <h2 className="text-base font-bold text-stone-900">
              Daftar Tim Admin Aktif
            </h2>
            <div className="space-y-2.5">
              {members
                .filter((m) => m.role !== "MEMBER")
                .map((adm) => (
                  <div
                    key={adm.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-[#f5f2f9] px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-bold text-[#5b3e82]">
                        {adm.staffCode ? `[${adm.staffCode}] ` : ""}
                        {adm.displayCode} — {adm.fullName}
                      </div>
                      <div className="text-stone-500">
                        Peran: <strong>{adm.role}</strong> • WA: {adm.whatsapp}
                      </div>
                    </div>
                    {currentUser.role === "SUPER_ADMIN" &&
                      adm.id !== currentUser.id && (
                        <button
                          onClick={() => updateUserRole(adm.id, "MEMBER")}
                          className="rounded-lg border border-red-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50"
                        >
                          Copot Admin
                        </button>
                      )}
                  </div>
                ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: Migrasi CSV Member Lama & Pengaturan Rekening */}
      {tab === "migration" && (
        <div className="grid gap-6 md:grid-cols-2">
          <section className="space-y-4 rounded-3xl border border-[#e6dff0] bg-white p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-stone-900">
              <Upload className="h-4 w-4 text-[#5b3e82]" />
              Bulk Import Member Lama (CSV)
            </h2>
            <p className="text-xs leading-relaxed text-stone-600">
              Unggah file <code>.csv</code> atau tempel langsung dari
              Excel/Google Sheets (mendukung pemisah koma <code>,</code>, titik
              koma <code>;</code>, dan Tab). Format:{" "}
              <code>NoID,IKHWAN/AKHWAT,Nama,NoWA,Kota,Usia,REGULER/PREMIUM</code>
            </p>
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#e6dff0] bg-[#f5f2f9] px-3.5 py-2 text-xs font-semibold text-[#5b3e82] hover:bg-purple-100">
                <Upload className="h-3.5 w-3.5" />
                Pilih File .CSV
                <input
                  type="file"
                  accept=".csv,.txt"
                  className="hidden"
                  onChange={handleCsvFileUpload}
                />
              </label>
              <button
                type="button"
                onClick={handleDownloadCsvTemplate}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
              >
                <Download className="h-3.5 w-3.5" />
                Unduh Template CSV
              </button>
            </div>
            <textarea
              rows={5}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder={"1661,AKHWAT,Nama Member,0812xxxxxxxx,Sekayu,26,REGULER\n1326,IKHWAN,Nama Member,0813xxxxxxxx,Padang,28,PREMIUM"}
              className="w-full rounded-xl border border-stone-300 bg-[#f5f2f9] p-3 font-mono text-xs"
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-stone-500">
                Terdeteksi{" "}
                <strong className="text-[#5b3e82]">
                  {parsedCsvRows.length} baris valid
                </strong>{" "}
                siap impor.
              </span>
              <button
                onClick={handleRealCsvImport}
                disabled={parsedCsvRows.length === 0}
                className="inline-flex items-center gap-2 rounded-xl bg-[#5b3e82] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#482f69] disabled:opacity-40"
              >
                <Upload className="h-4 w-4" />
                Impor ke Database Supabase
              </button>
            </div>
          </section>

          <section className="space-y-4 rounded-3xl border border-[#e6dff0] bg-white p-6">
            <h2 className="text-base font-bold text-stone-900">
              Pengaturan Rekening Pembayaran Resmi
            </h2>
            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-stone-700">
                  Nama Bank
                </label>
                <input
                  value={bank}
                  onChange={(e) => setBank(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-stone-700">
                  Nomor Rekening
                </label>
                <input
                  value={accNum}
                  onChange={(e) => setAccNum(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-stone-700">
                  Atas Nama
                </label>
                <input
                  value={accHolder}
                  onChange={(e) => setAccHolder(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <button
                onClick={() =>
                  updateBankAccount({
                    bank,
                    accountNumber: accNum,
                    accountHolder: accHolder,
                  })
                }
                className="rounded-xl bg-[#5b3e82] px-4 py-2.5 text-xs font-semibold text-white"
              >
                Simpan Pengaturan Rekening
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default function AdminPage() {
  return (
    <AuthGuard requireAdmin>
      <AdminContent />
    </AuthGuard>
  );
}

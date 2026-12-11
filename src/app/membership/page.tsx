"use client";

import { useState } from "react";
import {
  Crown,
  CreditCard,
  Upload,
  CheckCircle2,
  CalendarClock,
  MessageCircle,
  Instagram,
  Copy,
  Lock,
} from "lucide-react";
import { useAkad } from "@/context/AkadContext";
import { AuthGuard } from "@/components/AuthGuard";
import { PaymentKind } from "@/types/akad";

const PREMIUM_PLANS: { kind: PaymentKind; name: string; price: number; duration: string; badge?: string }[] = [
  { kind: "PREMIUM_1W", name: "1 Minggu", price: 50000, duration: "7 hari" },
  { kind: "PREMIUM_1M", name: "1 Bulan", price: 100000, duration: "30 hari", badge: "Populer" },
  { kind: "PREMIUM_6M", name: "6 Bulan", price: 300000, duration: "180 hari", badge: "Hemat 50%" },
  { kind: "PREMIUM_1Y", name: "1 Tahun", price: 450000, duration: "365 hari", badge: "Paling Hemat" },
];

const USTADZ_SLOTS = [
  "Sabtu, 12 Des 2026 • 16:00 WIB (Ustadz Pembina AP)",
  "Ahad, 13 Des 2026 • 09:30 WIB (Ustadz Pembina AP)",
  "Rabu, 16 Des 2026 • 20:00 WIB (Sesi Fiqih Rumah Tangga)",
];

function MembershipContent() {
  const {
    currentUser,
    bankAccount,
    payments,
    consultations,
    submitPayment,
    bookConsultation,
    showToast,
  } = useAkad();

  const [selectedKind, setSelectedKind] = useState<PaymentKind>("PREMIUM_1M");
  const [selectedLabel, setSelectedLabel] = useState("Upgrade Member PREMIUM (1 Bulan)");
  const [selectedPrice, setSelectedPrice] = useState(100000);
  const [proofFileName, setProofFileName] = useState("");

  // Konsultasi
  const [consultType, setConsultType] = useState<"USTADZ" | "ADMIN">("USTADZ");
  const [selectedSlot, setSelectedSlot] = useState(USTADZ_SLOTS[0]);
  const [consultTopic, setConsultTopic] = useState("");

  const isPremium =
    currentUser.tier === "PREMIUM" && !currentUser.premiumRestricted;
  const myPayments = payments.filter((p) => p.memberId === currentUser.id);
  const myConsultations = consultations.filter(
    (c) => c.memberCode === currentUser.displayCode
  );

  const handleCopyRek = () => {
    navigator.clipboard?.writeText(bankAccount.accountNumber);
    showToast(`Nomor rekening ${bankAccount.accountNumber} disalin.`);
  };

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitPayment({
      kind: selectedKind,
      label: selectedLabel,
      amountIdr: selectedPrice,
      proofFileName: proofFileName || `bukti_${selectedKind.toLowerCase()}.jpg`,
    });
    setProofFileName("");
  };

  const handleConsultSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consultTopic.trim()) return;
    bookConsultation({
      type: consultType,
      ustadzOrAdmin:
        consultType === "USTADZ"
          ? "Ustadz Pembina AP"
          : "Admin / Musyrif Prioritas AP",
      scheduleLabel:
        consultType === "USTADZ" ? selectedSlot : "Respon Prioritas Admin",
      topic: consultTopic.trim(),
    });
    setConsultTopic("");
  };

  return (
    <div className="space-y-8">
      {/* Status Akun */}
      <section className="flex flex-col justify-between gap-4 rounded-3xl border border-[#e6dff0] bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <div className="text-xs font-semibold text-stone-500">
            Status Keanggotaan Saat Ini ({currentUser.displayCode})
          </div>
          <div className="mt-1 flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[#5b3e82]">
              Member {currentUser.tier}
            </h1>
            {isPremium && currentUser.premiumExpiresAt && (
              <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-semibold text-amber-900">
                Aktif s.d. {currentUser.premiumExpiresAt}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-stone-500">
            Catatan: Jika masa aktif Premium habis, akun tetap terdaftar sebagai
            Member Reguler (data CV tidak hilang). Akses Premium dapat dibatasi
            jika melanggar aturan admin.
          </p>
        </div>
      </section>

      {/* Pilih Paket Premium & Add-on Posting CV */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-3xl border border-[#e6dff0] bg-white p-6">
            <div className="flex items-center gap-2 text-base font-bold text-stone-900">
              <Crown className="h-5 w-5 text-[#8e73b3]" />
              1. Pilih Paket Member PREMIUM
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {PREMIUM_PLANS.map((plan) => {
                const active = selectedKind === plan.kind;
                return (
                  <button
                    key={plan.kind}
                    type="button"
                    onClick={() => {
                      setSelectedKind(plan.kind);
                      setSelectedLabel(`Upgrade Member PREMIUM (${plan.name})`);
                      setSelectedPrice(plan.price);
                    }}
                    className={`relative rounded-2xl border p-4 text-left transition ${
                      active
                        ? "border-[#5b3e82] bg-purple-50/60 ring-1 ring-[#5b3e82]"
                        : "border-stone-200 hover:bg-stone-50"
                    }`}
                  >
                    {plan.badge && (
                      <span className="absolute right-3 top-3 rounded-full bg-[#8e73b3] px-2 py-0.5 text-[10px] font-bold text-white">
                        {plan.badge}
                      </span>
                    )}
                    <div className="text-xs font-semibold text-stone-500">
                      {plan.name}
                    </div>
                    <div className="mt-1 text-lg font-bold text-[#5b3e82]">
                      Rp{plan.price.toLocaleString("id-ID")}
                    </div>
                    <div className="text-[11px] text-stone-400">
                      Masa aktif {plan.duration}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Add-on Terpisah: Posting CV di IG */}
            <div className="mt-5 border-t border-stone-100 pt-5">
              <div className="flex items-center gap-2 text-sm font-bold text-stone-900">
                <Instagram className="h-4 w-4 text-[#8e73b3]" />
                Add-on Terpisah: Posting CV di Instagram @akadprojectid
              </div>
              <p className="mt-1 text-xs text-stone-500">
                Biaya terpisah berlaku untuk Member Reguler maupun Member
                Premium yang ingin CV anonimnya diposting di feed IG.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedKind("POSTING_CV_IG");
                  setSelectedLabel("Add-on Posting CV di IG @akadprojectid");
                  setSelectedPrice(25000);
                }}
                className={`mt-3 flex w-full items-center justify-between rounded-2xl border p-4 text-left transition ${
                  selectedKind === "POSTING_CV_IG"
                    ? "border-[#5b3e82] bg-purple-50/60 ring-1 ring-[#5b3e82]"
                    : "border-stone-200 hover:bg-stone-50"
                }`}
              >
                <div>
                  <div className="text-sm font-bold text-stone-900">
                    Posting CV di @akadprojectid
                  </div>
                  <div className="text-xs text-stone-500">
                    Sekali bayar • Tanpa nama, foto, & kontak pribadi
                  </div>
                </div>
                <div className="text-base font-bold text-[#5b3e82]">
                  Rp25.000
                </div>
              </button>
            </div>
          </div>

          {/* Riwayat Pembayaran */}
          {myPayments.length > 0 && (
            <div className="rounded-3xl border border-[#e6dff0] bg-white p-6">
              <h2 className="text-sm font-bold text-stone-900">
                Riwayat Konfirmasi Pembayaran Anda
              </h2>
              <div className="mt-3 space-y-2.5">
                {myPayments.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-xl border border-stone-100 bg-[#f5f2f9] px-4 py-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-stone-900">{p.label}</div>
                      <div className="text-stone-500">
                        Rp{p.amountIdr.toLocaleString("id-ID")} • {p.createdAt}
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        p.status === "APPROVED"
                          ? "bg-emerald-100 text-emerald-800"
                          : p.status === "REJECTED"
                            ? "bg-red-100 text-red-800"
                            : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {p.status === "APPROVED"
                        ? "Disetujui"
                        : p.status === "REJECTED"
                          ? "Ditolak"
                          : "Menunggu Verifikasi"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Form Transfer & Upload Bukti */}
        <form
          onSubmit={handlePaySubmit}
          className="h-fit space-y-5 rounded-3xl border border-[#e6dff0] bg-white p-6 shadow-xs lg:col-span-5"
        >
          <div className="flex items-center gap-2 text-base font-bold text-stone-900">
            <CreditCard className="h-5 w-5 text-[#5b3e82]" />
            2. Transfer & Unggah Bukti Pembayaran
          </div>

          <div className="rounded-2xl bg-[#5b3e82] p-4 text-white">
            <div className="text-xs text-purple-100">Layanan Dipilih:</div>
            <div className="mt-0.5 text-sm font-bold">{selectedLabel}</div>
            <div className="mt-2 text-2xl font-bold text-amber-300">
              Rp{selectedPrice.toLocaleString("id-ID")}
            </div>
          </div>

          <div className="space-y-2 rounded-2xl border border-stone-200 bg-[#f5f2f9] p-4 text-xs">
            <div className="font-semibold text-stone-500">
              Rekening Resmi Akad Project:
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-bold text-stone-900">
                  {bankAccount.bank} — {bankAccount.accountNumber}
                </div>
                <div className="text-stone-600">
                  a.n. {bankAccount.accountHolder}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyRek}
                className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 font-semibold text-stone-700 hover:bg-stone-100"
              >
                <Copy className="h-3.5 w-3.5" /> Salin
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone-700">
              Unggah Foto / Screenshot Bukti Transfer
            </label>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-stone-300 bg-stone-50 p-5 text-center transition hover:border-[#5b3e82]">
              <Upload className="h-5 w-5 text-stone-400" />
              <span className="mt-2 text-xs font-semibold text-stone-700">
                {proofFileName || "Klik untuk pilih file bukti transfer"}
              </span>
              <input
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={(e) =>
                  setProofFileName(e.target.files?.[0]?.name ?? "")
                }
              />
            </label>
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#5b3e82] py-3 text-sm font-semibold text-white transition hover:bg-[#482f69]"
          >
            <CheckCircle2 className="h-4 w-4" />
            Kirim Konfirmasi Pembayaran
          </button>
        </form>
      </div>

      {/* Fitur Konsultasi Admin & Ustadz (Khusus PREMIUM) */}
      <section className="rounded-3xl border border-[#e6dff0] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900">
              <CalendarClock className="h-5 w-5 text-[#5b3e82]" />
              Sharing Admin & Booking Konsultasi Ustadz
            </h2>
            <p className="mt-0.5 text-xs text-stone-500">
              Benefit eksklusif Member PREMIUM dengan prioritas respon dari Tim
              Akad Project.
            </p>
          </div>
          {!isPremium && (
            <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-600">
              <Lock className="h-3.5 w-3.5" /> Khusus Member PREMIUM
            </span>
          )}
        </div>

        {isPremium ? (
          <div className="mt-5 grid gap-6 md:grid-cols-2">
            <form onSubmit={handleConsultSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConsultType("USTADZ")}
                  className={`rounded-xl border py-2 text-xs font-semibold ${
                    consultType === "USTADZ"
                      ? "border-[#5b3e82] bg-purple-50 text-[#5b3e82]"
                      : "border-stone-200 text-stone-600"
                  }`}
                >
                  Konsultasi Ustadz
                </button>
                <button
                  type="button"
                  onClick={() => setConsultType("ADMIN")}
                  className={`rounded-xl border py-2 text-xs font-semibold ${
                    consultType === "ADMIN"
                      ? "border-[#5b3e82] bg-purple-50 text-[#5b3e82]"
                      : "border-stone-200 text-stone-600"
                  }`}
                >
                  Sharing Admin (Prioritas)
                </button>
              </div>

              {consultType === "USTADZ" && (
                <select
                  value={selectedSlot}
                  onChange={(e) => setSelectedSlot(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                >
                  {USTADZ_SLOTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              )}

              <textarea
                rows={3}
                required
                value={consultTopic}
                onChange={(e) => setConsultTopic(e.target.value)}
                placeholder="Tuliskan pokok pertanyaan atau hal yang ingin dikonsultasikan..."
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-[#5b3e82] px-4 py-2.5 text-xs font-semibold text-white"
              >
                <MessageCircle className="h-4 w-4" />
                {consultType === "USTADZ"
                  ? "Pesan Jadwal Konsultasi Ustadz"
                  : "Kirim Konsultasi Prioritas ke Admin"}
              </button>
            </form>

            <div className="space-y-2.5">
              <div className="text-xs font-bold text-stone-700">
                Jadwal & Tiket Konsultasi Anda:
              </div>
              {myConsultations.length === 0 ? (
                <div className="rounded-xl border border-dashed border-stone-200 p-4 text-xs text-stone-400">
                  Belum ada jadwal konsultasi.
                </div>
              ) : (
                myConsultations.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl border border-stone-200 bg-[#f5f2f9] p-3.5 text-xs"
                  >
                    <div className="flex items-center justify-between font-bold text-[#5b3e82]">
                      <span>{c.ustadzOrAdmin}</span>
                      <span className="rounded bg-purple-100 px-2 py-0.5 text-[10px]">
                        {c.status}
                      </span>
                    </div>
                    <div className="mt-1 text-stone-500">{c.scheduleLabel}</div>
                    <div className="mt-1.5 text-stone-700">{c.topic}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-2xl bg-stone-50 p-4 text-xs text-stone-600">
            Upgrade ke Member PREMIUM di atas untuk membuka akses sharing bebas
            dengan Admin (prioritas respon) dan booking jadwal konsultasi Ustadz.
          </div>
        )}
      </section>
    </div>
  );
}

export default function MembershipPage() {
  return (
    <AuthGuard>
      <MembershipContent />
    </AuthGuard>
  );
}

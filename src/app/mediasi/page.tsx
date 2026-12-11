"use client";

import { useState } from "react";
import {
  Clock,
  ShieldAlert,
  Send,
  MapPin,
  FileCheck2,
  XCircle,
  HeartHandshake,
  ChevronDown,
  ChevronUp,
  Video,
  Home,
} from "lucide-react";
import { useAkad } from "@/context/AkadContext";
import { AuthGuard } from "@/components/AuthGuard";
import { SOP_TAARUF_RINGKAS } from "@/lib/seed";

const QUESTION_CATEGORIES = [
  "Aqidah & Manhaj",
  "Visi Keluarga & Pengasuhan",
  "Finansial & Nafkah",
  "Domisili & Orang Tua",
  "Pertanyaan Umum",
];

const ADAB_CLOSING_REASONS = [
  "Setelah istikharah, hati belum mantap untuk melanjutkan.",
  "Terdapat perbedaan kesiapan terkait domisili / tempat tinggal.",
  "Terdapat perbedaan visi keluarga yang cukup mendasar.",
  "Pertimbangan dan masukan dari orang tua / wali.",
];

function MediasiContent() {
  const {
    currentUser,
    sessions,
    sendMediationMessage,
    requestExtension,
    closeSessionWithAdab,
    submitNazhorRequest,
    submitMarriageReport,
  } = useAkad();

  const mySessions = sessions.filter(
    (s) =>
      currentUser.role !== "MEMBER" ||
      s.ikhwanId === currentUser.id ||
      s.akhwatId === currentUser.id
  );

  const [selectedSessionId, setSelectedSessionId] = useState<string>(
    mySessions[0]?.id ?? ""
  );
  const activeSession =
    mySessions.find((s) => s.id === selectedSessionId) ?? mySessions[0];

  const [showSop, setShowSop] = useState(false);
  const [category, setCategory] = useState(QUESTION_CATEGORIES[0]);
  const [messageBody, setMessageBody] = useState("");
  const [blockError, setBlockError] = useState<string | null>(null);

  // Modals
  const [showNazhorModal, setShowNazhorModal] = useState(false);
  const [nazhorType, setNazhorType] = useState<"OFFLINE_RUMAH_AKHWAT" | "ONLINE_VC">("OFFLINE_RUMAH_AKHWAT");
  const [infaqAmount, setInfaqAmount] = useState("10000");

  const [showCloseModal, setShowCloseModal] = useState(false);
  const [closeReason, setCloseReason] = useState(ADAB_CLOSING_REASONS[0]);

  const [showReportModal, setShowReportModal] = useState(false);
  const [reportType, setReportType] = useState<"KHITBAH" | "AKAD">("KHITBAH");
  const [plannedDate, setPlannedDate] = useState("2027-02-14");
  const [testimonial, setTestimonial] = useState("");

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSession) return;
    const res = await sendMediationMessage(
      activeSession.id,
      category,
      messageBody
    );
    if (!res.ok) {
      setBlockError(res.error ?? "Gagal mengirim pesan.");
      return;
    }
    setBlockError(null);
    setMessageBody("");
  };

  if (!activeSession) {
    return (
      <div className="rounded-3xl border border-[#e6dff0] bg-white p-12 text-center">
        <h1 className="text-lg font-bold text-stone-900">
          Belum Ada Ruang Mediasi Aktif
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Ruang mediasi akan terbentuk otomatis di sini begitu pengajuan ta&apos;aruf
          diterima—tanpa Admin perlu membuat grup WA manual.
        </p>
      </div>
    );
  }

  const isClosed = activeSession.status === "CLOSED_ADAB";
  const partnerCode =
    currentUser.displayCode === activeSession.ikhwanCode
      ? activeSession.akhwatCode
      : activeSession.ikhwanCode;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Sidebar Daftar Ruang */}
      <aside className="space-y-3 lg:col-span-4">
        <h1 className="text-lg font-bold text-stone-900">
          Ruang Mediasi Online ({mySessions.length})
        </h1>
        <p className="text-xs text-stone-500">
          Pengganti grup WA manual. Nomor HP kedua pihak disembunyikan penuh.
        </p>
        <div className="space-y-2.5">
          {mySessions.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedSessionId(s.id)}
              className={`w-full rounded-2xl border p-4 text-left transition ${
                s.id === activeSession.id
                  ? "border-[#5b3e82] bg-purple-50/50"
                  : "border-[#e6dff0] bg-white hover:bg-stone-50"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#5b3e82]">
                  {s.roomTitle}
                </span>
                <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-bold text-stone-700">
                  {s.status === "CLOSED_ADAB"
                    ? "Arsip"
                    : `${s.daysRemaining} hr tersisa`}
                </span>
              </div>
              <div className="mt-1 text-[11px] text-stone-500">
                Status: {s.status.replaceAll("_", " ")}
              </div>
            </button>
          ))}
        </div>
      </aside>

      {/* Main Mediation Room */}
      <section className="space-y-4 lg:col-span-8">
        <div className="overflow-hidden rounded-3xl border border-[#e6dff0] bg-white shadow-xs">
          {/* Room Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 bg-[#5b3e82] px-5 py-4 text-white">
            <div>
              <h2 className="text-base font-bold">{activeSession.roomTitle}</h2>
              <div className="mt-0.5 flex items-center gap-2 text-xs text-purple-100">
                <Clock className="h-3.5 w-3.5 text-amber-300" />
                <span>
                  {isClosed
                    ? "Sesi telah ditutup & diarsipkan"
                    : `Batas waktu maks. 7 hari • Sisa ${activeSession.daysRemaining} hari`}
                </span>
              </div>
            </div>
            {!isClosed && (
              <button
                onClick={() => requestExtension(activeSession.id)}
                className="rounded-xl border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold transition hover:bg-white/20"
              >
                + Ajukan Perpanjangan
              </button>
            )}
          </div>

          {/* Auto-Pin SOP & Deteksi Domisili Dekat */}
          <div className="space-y-2 border-b border-stone-100 bg-[#f5f2f9] px-5 py-3">
            <button
              onClick={() => setShowSop((v) => !v)}
              className="flex w-full items-center justify-between text-left text-xs font-bold text-[#5b3e82]"
            >
              <span>📌 SOP Prosedur Ta&apos;aruf Akad Project (Wajib Dipatuhi)</span>
              {showSop ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>
            {showSop && (
              <ul className="space-y-1 pl-4 text-xs text-stone-600 list-disc">
                {SOP_TAARUF_RINGKAS.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}

            {activeSession.nearbyDomicile && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2 text-xs text-amber-950">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8e73b3]" />
                <span>
                  <strong>Domisili Berdekatan (SOP A.1):</strong> Kedua pihak
                  berdomisili di kota yang sama. Anda dapat mempertimbangkan
                  pertemuan langsung di rumah pihak Akhwat dengan pendampingan
                  Wali (koordinasikan dengan Admin).
                </span>
              </div>
            )}
          </div>

          {/* Messages Feed */}
          <div className="max-h-[380px] space-y-3 overflow-y-auto p-5">
            {activeSession.messages.map((msg) => {
              const isSystem = msg.senderRole === "SISTEM";
              const isMine = msg.senderCode === currentUser.displayCode;
              if (isSystem) {
                return (
                  <div
                    key={msg.id}
                    className="rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-center text-xs text-stone-600"
                  >
                    {msg.body}
                  </div>
                );
              }
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                      isMine
                        ? "bg-[#5b3e82] text-white"
                        : "border border-stone-200 bg-white text-stone-800"
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between gap-3 text-[11px] opacity-80">
                      <span className="font-bold">{msg.senderCode}</span>
                      {msg.category && (
                        <span className="rounded bg-black/10 px-1.5 py-0.5 text-[10px]">
                          {msg.category}
                        </span>
                      )}
                    </div>
                    <p className="whitespace-pre-line text-xs leading-relaxed sm:text-sm">
                      {msg.body}
                    </p>
                    <div className="mt-1.5 text-right text-[10px] opacity-70">
                      {msg.createdAt}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Composer Structured Q&A + Anti-Contact Filter */}
          {!isClosed && (
            <form
              onSubmit={handleSend}
              className="space-y-3 border-t border-stone-200 bg-stone-50/70 p-4"
            >
              {blockError && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{blockError}</span>
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-stone-600">
                  Topik Pertanyaan:
                </span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#5b3e82]"
                >
                  {QUESTION_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <textarea
                  rows={2}
                  value={messageBody}
                  onChange={(e) => setMessageBody(e.target.value)}
                  placeholder="Tulis rangkuman pertanyaan atau jawaban (hindari basa-basi; nomor HP/@username diblokir otomatis)..."
                  className="flex-1 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm focus:border-[#5b3e82] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-xl bg-[#5b3e82] px-4 text-white transition hover:bg-[#482f69]"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Tombol Keputusan Tahap Lanjut */}
        {!isClosed && (
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setShowNazhorModal(true)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#5b3e82] px-4 py-3 text-xs font-semibold text-white transition hover:bg-[#482f69]"
            >
              <HeartHandshake className="h-4 w-4 text-amber-300" />
              Sepakat Lanjut Nazhor
            </button>
            <button
              onClick={() => setShowReportModal(true)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-950 transition hover:bg-amber-100"
            >
              <FileCheck2 className="h-4 w-4" />
              Lapor Khitbah / Akad (H-1)
            </button>
            <button
              onClick={() => setShowCloseModal(true)}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-stone-300 bg-white px-4 py-3 text-xs font-semibold text-stone-700 transition hover:bg-stone-100"
            >
              <XCircle className="h-4 w-4" />
              Belum Cocok (Dengan Adab)
            </button>
          </div>
        )}
      </section>

      {/* Modal Ajukan Nazhor */}
      {showNazhorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md space-y-4 rounded-3xl bg-white p-6 shadow-xl">
            <h3 className="text-base font-bold text-stone-900">
              Pengajuan Tahap Nazhor (Melibatkan Wali)
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setNazhorType("OFFLINE_RUMAH_AKHWAT")}
                className={`flex flex-col items-center gap-1.5 rounded-2xl border p-3.5 text-xs font-semibold ${
                  nazhorType === "OFFLINE_RUMAH_AKHWAT"
                    ? "border-[#5b3e82] bg-purple-50 text-[#5b3e82]"
                    : "border-stone-200 text-stone-600"
                }`}
              >
                <Home className="h-5 w-5" />
                Offline di Rumah Akhwat (Gratis)
              </button>
              <button
                type="button"
                onClick={() => setNazhorType("ONLINE_VC")}
                className={`flex flex-col items-center gap-1.5 rounded-2xl border p-3.5 text-xs font-semibold ${
                  nazhorType === "ONLINE_VC"
                    ? "border-[#5b3e82] bg-purple-50 text-[#5b3e82]"
                    : "border-stone-200 text-stone-600"
                }`}
              >
                <Video className="h-5 w-5" />
                Nazhor Online (VC + Admin)
              </button>
            </div>

            {nazhorType === "ONLINE_VC" && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
                {currentUser.tier === "PREMIUM" ? (
                  <strong>Gratis (Benefit Member PREMIUM).</strong>
                ) : (
                  <div className="space-y-2">
                    <p>
                      <strong>SOP B.4 (Member Reguler):</strong> Fasilitasi
                      nazhor online dikenakan infaq minimal{" "}
                      <strong>Rp10.000</strong>.
                    </p>
                    <input
                      type="number"
                      min={10000}
                      step={5000}
                      value={infaqAmount}
                      onChange={(e) => setInfaqAmount(e.target.value)}
                      className="w-full rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-sm font-semibold"
                    />
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowNazhorModal(false)}
                className="rounded-xl px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  submitNazhorRequest(
                    activeSession.id,
                    nazhorType,
                    Number(infaqAmount)
                  );
                  setShowNazhorModal(false);
                }}
                className="rounded-xl bg-[#5b3e82] px-4 py-2 text-xs font-semibold text-white"
              >
                Kirim ke Admin
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tutup Sesi dengan Adab */}
      {showCloseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md space-y-4 rounded-3xl bg-white p-6 shadow-xl">
            <h3 className="text-base font-bold text-stone-900">
              Akhiri Ta&apos;aruf dengan Adab (SOP C.2)
            </h3>
            <p className="text-xs text-stone-600">
              Sampaikan keputusan dengan jelas, santun, dan tanpa merendahkan
              pihak lain.
            </p>
            <div className="space-y-2">
              {ADAB_CLOSING_REASONS.map((r) => (
                <label
                  key={r}
                  className="flex cursor-pointer items-start gap-2 rounded-xl border border-stone-200 p-3 text-xs"
                >
                  <input
                    type="radio"
                    name="closeReason"
                    checked={closeReason === r}
                    onChange={() => setCloseReason(r)}
                    className="mt-0.5 accent-[#5b3e82]"
                  />
                  <span>{r}</span>
                </label>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowCloseModal(false)}
                className="rounded-xl px-4 py-2 text-xs font-semibold text-stone-600"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  closeSessionWithAdab(activeSession.id, closeReason);
                  setShowCloseModal(false);
                }}
                className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white"
              >
                Tutup & Arsipkan Sesi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Lapor Khitbah / Rencana Akad H-1 */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md space-y-4 rounded-3xl bg-white p-6 shadow-xl">
            <h3 className="text-base font-bold text-stone-900">
              Lapor Khitbah / Rencana Akad (SOP A.6 & A.8)
            </h3>
            <p className="text-xs text-stone-600">
              Mohon laporkan paling lambat H-1 sebelum akad beserta testimoni
              syar&apos;i untuk publikasi <strong>@akadprojectid</strong> (privasi
              wajah tetap dijaga).
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(["KHITBAH", "AKAD"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setReportType(t)}
                  className={`rounded-xl border py-2 text-xs font-bold ${
                    reportType === t
                      ? "border-[#5b3e82] bg-purple-50 text-[#5b3e82]"
                      : "border-stone-200 text-stone-600"
                  }`}
                >
                  Status: {t}
                </button>
              ))}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Tanggal Rencana Akad
              </label>
              <input
                type="date"
                value={plannedDate}
                onChange={(e) => setPlannedDate(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Testimoni Syar&apos;i (Untuk Publikasi @akadprojectid)
              </label>
              <textarea
                rows={3}
                value={testimonial}
                onChange={(e) => setTestimonial(e.target.value)}
                placeholder="Alhamdulillah, wasilah Akad Project kami dimudahkan menuju akad..."
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowReportModal(false)}
                className="rounded-xl px-4 py-2 text-xs font-semibold text-stone-600"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  submitMarriageReport({
                    sessionId: activeSession.id,
                    partnerCode,
                    statusType: reportType,
                    plannedAkadDate: plannedDate,
                    testimonial:
                      testimonial ||
                      "Alhamdulillah dimudahkan melalui wasilah Akad Project.",
                  });
                  setShowReportModal(false);
                }}
                className="rounded-xl bg-[#5b3e82] px-4 py-2 text-xs font-semibold text-white"
              >
                Kirim Laporan & Testimoni
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MediasiPage() {
  return (
    <AuthGuard>
      <MediasiContent />
    </AuthGuard>
  );
}

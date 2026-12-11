"use client";

import React, { createContext, useContext, useMemo, useState } from "react";
import {
  BankAccountSetting,
  ConsultationBooking,
  CVFiveSections,
  Gender,
  MarriageReport,
  MarriageTrack,
  MemberProfile,
  PaymentKind,
  PaymentRecord,
  SelectionSubmission,
  TaarufSession,
} from "@/types/akad";
import {
  INITIAL_BANK_ACCOUNT,
  INITIAL_CONSULTATIONS,
  INITIAL_MEMBERS,
  INITIAL_PAYMENTS,
  INITIAL_SELECTIONS,
  INITIAL_SESSIONS,
} from "@/lib/seed";

export interface RegisterMemberInput {
  gender: Gender;
  fullName: string;
  whatsapp: string;
  age: number;
  domicileCity: string;
  maritalStatus: string;
  willingToRelocate: boolean;
  marriageTrack: MarriageTrack;
  education: string;
  occupationSector: string;
  heightCm: number;
  weightKg: number;
  asatidzahReference: string;
  syariAppearance: string;
  partnerCriteria: string;
  marriageVision: string;
  cv: CVFiveSections;
  igFollowProofName: string;
  socialMediaUsername: string;
  selectionAnswers: { number: number; question: string; answer: string }[];
}

interface AkadContextValue {
  isAuthenticated: boolean;
  members: MemberProfile[];
  currentUser: MemberProfile;
  sessions: TaarufSession[];
  payments: PaymentRecord[];
  selections: SelectionSubmission[];
  bankAccount: BankAccountSetting;
  consultations: ConsultationBooking[];
  marriageReports: MarriageReport[];
  blacklistedCodes: string[];
  toast: string | null;
  showToast: (msg: string) => void;

  // Auth & Demo Role Switch
  loginWithCredentials: (
    identifier: string,
    password: string
  ) => { ok: boolean; message: string; isAdmin?: boolean };
  logout: () => void;
  switchUserById: (memberId: string) => void;
  claimLegacyAccount: (
    memberNumber: number,
    whatsapp: string
  ) => { ok: boolean; message: string };
  registerNewMember: (input: RegisterMemberInput) => {
    ok: boolean;
    memberCode: string;
  };

  // Ta'aruf & Mediation
  requestTaaruf: (
    targetMemberId: string,
    isPreTaarufNazhor?: boolean
  ) => { ok: boolean; message: string; sessionId?: string };
  sendMediationMessage: (
    sessionId: string,
    category: string,
    body: string
  ) => { ok: boolean; error?: string };
  requestExtension: (sessionId: string) => void;
  closeSessionWithAdab: (sessionId: string, reason: string) => void;
  submitNazhorRequest: (
    sessionId: string,
    type: "OFFLINE_RUMAH_AKHWAT" | "ONLINE_VC",
    infaqAmount?: number
  ) => void;
  submitMarriageReport: (input: {
    sessionId?: string;
    partnerCode: string;
    statusType: "KHITBAH" | "AKAD";
    plannedAkadDate: string;
    testimonial: string;
  }) => void;

  // Payments & Consultations
  submitPayment: (input: {
    kind: PaymentKind;
    label: string;
    amountIdr: number;
    proofFileName: string;
  }) => void;
  verifyPayment: (paymentId: string, approve: boolean) => void;
  bookConsultation: (input: {
    type: "ADMIN" | "USTADZ";
    ustadzOrAdmin: string;
    scheduleLabel: string;
    topic: string;
  }) => void;

  // Admin Tools
  reviewSelection: (memberId: string, approve: boolean) => void;
  recordViolationStrike: (memberId: string) => void;
  updateBankAccount: (next: BankAccountSetting) => void;
  togglePremiumRestriction: (memberId: string) => void;
  blacklistMemberInternal: (memberId: string) => void;
  importLegacyCsvMock: (
    rows: {
      memberNumber: number;
      gender: Gender;
      fullName: string;
      domicileCity: string;
      age: number;
    }[]
  ) => number;
}

const AkadContext = createContext<AkadContextValue | null>(null);

const CONTACT_REGEX =
  /(\+62|628|08)[0-9\-\s]{7,14}|@[a-zA-Z0-9_.]{3,}|wa\.me|t\.me|instagram\.com/i;

export function AkadProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [members, setMembers] = useState<MemberProfile[]>(INITIAL_MEMBERS);
  const [currentUserId, setCurrentUserId] = useState<string>("mem-1343");
  const [sessions, setSessions] = useState<TaarufSession[]>(INITIAL_SESSIONS);
  const [payments, setPayments] = useState<PaymentRecord[]>(INITIAL_PAYMENTS);
  const [selections, setSelections] =
    useState<SelectionSubmission[]>(INITIAL_SELECTIONS);
  const [bankAccount, setBankAccount] =
    useState<BankAccountSetting>(INITIAL_BANK_ACCOUNT);
  const [consultations, setConsultations] = useState<ConsultationBooking[]>(
    INITIAL_CONSULTATIONS
  );
  const [marriageReports, setMarriageReports] = useState<MarriageReport[]>([]);
  const [blacklistedCodes, setBlacklistedCodes] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 4500);
  };

  const currentUser = useMemo(() => {
    return members.find((m) => m.id === currentUserId) ?? members[0];
  }, [members, currentUserId]);

  const loginWithCredentials = (identifier: string, password: string) => {
    const clean = identifier.trim().toLowerCase();
    const digits = clean.replace(/\D/g, "").replace(/^0/, "62");
    if (!clean || !password.trim()) {
      return { ok: false, message: "Mohon isi No. ID / Nomor WA dan kata sandi." };
    }
    const found = members.find((m) => {
      if (m.claimStatus === "BLACKLISTED") return false;
      const matchId =
        String(m.memberNumber) === clean.replace(/\D/g, "") ||
        m.displayCode.toLowerCase() === clean;
      const matchWa = digits.length >= 9 && m.whatsapp === digits;
      const matchAdmin = clean === "admin" && m.role === "SUPER_ADMIN";
      return matchId || matchWa || matchAdmin;
    });
    if (!found) {
      return {
        ok: false,
        message:
          "Akun tidak ditemukan. Gunakan No. ID (misal 1343) atau nomor WA terdaftar.",
      };
    }
    if (found.claimStatus === "UNCLAIMED") {
      return {
        ok: false,
        message:
          "No. ID ini belum diaktivasi. Silakan gunakan tab 'Aktivasi No. ID Lama'.",
      };
    }
    setCurrentUserId(found.id);
    setIsAuthenticated(true);
    showToast(`Ahlan wa sahlan, ${found.displayCode}.`);
    return {
      ok: true,
      message: "Berhasil masuk.",
      isAdmin: found.role !== "MEMBER",
    };
  };

  const logout = () => {
    setIsAuthenticated(false);
    showToast("Anda telah keluar dari akun Akad Project.");
  };

  const switchUserById = (memberId: string) => {
    setCurrentUserId(memberId);
    setIsAuthenticated(true);
    const found = members.find((m) => m.id === memberId);
    if (found) {
      showToast(`Masuk sebagai ${found.displayCode} (${found.tier})`);
    }
  };

  const claimLegacyAccount = (memberNumber: number, whatsapp: string) => {
    const normalized = whatsapp.replace(/\D/g, "").replace(/^0/, "62");
    const found = members.find(
      (m) => m.memberNumber === memberNumber && m.whatsapp === normalized
    );
    if (!found) {
      return {
        ok: false,
        message:
          "No. ID dan nomor WhatsApp tidak cocok. Contoh uji coba: ID 1290 dengan WA 081234561290.",
      };
    }
    setMembers((prev) =>
      prev.map((m) =>
        m.id === found.id ? { ...m, claimStatus: "ACTIVE" } : m
      )
    );
    setCurrentUserId(found.id);
    setIsAuthenticated(true);
    showToast(`Alhamdulillah! Akun lama ${found.displayCode} berhasil diaktifkan.`);
    return {
      ok: true,
      message: `Akun ${found.displayCode} berhasil diklaim dengan status ${found.tier}.`,
    };
  };

  const registerNewMember: AkadContextValue["registerNewMember"] = (input) => {
    const maxNum = Math.max(...members.map((m) => m.memberNumber), 1810);
    const nextNum = maxNum + 1;
    const prefix = input.gender === "IKHWAN" ? "I" : "A";
    const displayCode = `${prefix} ${nextNum}`;
    const newId = `mem-${nextNum}`;

    const newMember: MemberProfile = {
      id: newId,
      memberNumber: nextNum,
      gender: input.gender,
      displayCode,
      role: "MEMBER",
      fullName: input.fullName,
      whatsapp: input.whatsapp.replace(/\D/g, "").replace(/^0/, "62"),
      claimStatus: "ACTIVE",
      isVerified: true,
      tier: "REGULER",
      violationCount: 0,
      dailyRequestCount: 0,
      availability: "TERSEDIA",
      joinedThisWeek: true,
      age: input.age,
      domicileCity: input.domicileCity,
      domicileProvince: "Indonesia",
      originCity: input.domicileCity,
      willingToRelocate: input.willingToRelocate,
      maritalStatus: input.maritalStatus,
      childrenCount: 0,
      marriageTrack: input.marriageTrack,
      education: input.education,
      occupationSector: input.occupationSector,
      heightCm: input.heightCm,
      weightKg: input.weightKg,
      manhajSummary: `Belajar manhaj Salaf ${input.cv.salafDuration}.`,
      asatidzahReference: input.asatidzahReference,
      syariAppearance: input.syariAppearance,
      partnerCriteria: input.partnerCriteria,
      marriageVision: input.marriageVision,
      cv: input.cv,
      allowPremiumPhotoPreview: false,
      photoSilhouetteTone: "#134E4A",
    };

    setMembers((prev) => [newMember, ...prev]);
    setSelections((prev) => [
      {
        memberId: newId,
        memberCode: displayCode,
        gender: input.gender,
        igFollowProofName: input.igFollowProofName || "ss_follow_ig.jpg",
        socialMediaUsername: input.socialMediaUsername,
        answers: input.selectionAnswers,
        reviewStatus: "PENDING",
        createdAt: "Baru saja",
      },
      ...prev,
    ]);
    setCurrentUserId(newId);
    setIsAuthenticated(true);
    showToast(
      `Pendaftaran & 15 jawaban seleksi diterima! No. ID Anda: ${displayCode} (Member Reguler).`
    );
    return { ok: true, memberCode: displayCode };
  };

  const requestTaaruf = (targetMemberId: string, isPreTaarufNazhor = false) => {
    if (currentUser.role !== "MEMBER") {
      return { ok: false, message: "Akun Admin tidak dapat mengajukan ta'aruf." };
    }
    if (currentUser.tier !== "PREMIUM" || currentUser.premiumRestricted) {
      return {
        ok: false,
        message:
          "Untuk saat ini member reguler belum dapat mengajukan ta'aruf. Silakan upgrade ke Member PREMIUM.",
      };
    }
    if (currentUser.dailyRequestCount >= 3) {
      return {
        ok: false,
        message:
          "Kuota pengajuan ta'aruf hari ini sudah mencapai batas maksimal (3×/hari). Silakan coba lagi besok.",
      };
    }

    const target = members.find((m) => m.id === targetMemberId);
    if (!target) return { ok: false, message: "Profil tidak ditemukan." };

    const ikhwan = currentUser.gender === "IKHWAN" ? currentUser : target;
    const akhwat = currentUser.gender === "AKHWAT" ? currentUser : target;
    const nearby =
      ikhwan.domicileCity.toLowerCase() === akhwat.domicileCity.toLowerCase();

    const sessionId = `ses-${ikhwan.memberNumber}-${akhwat.memberNumber}-${Date.now().toString().slice(-4)}`;
    const roomTitle = `Ta'aruf: ${ikhwan.displayCode} × ${akhwat.displayCode}`;
    const newSession: TaarufSession = {
      id: sessionId,
      roomTitle,
      ikhwanId: ikhwan.id,
      ikhwanCode: ikhwan.displayCode,
      akhwatId: akhwat.id,
      akhwatCode: akhwat.displayCode,
      requesterId: currentUser.id,
      status: isPreTaarufNazhor ? "NAZHOR_REQUESTED" : "ACTIVE_MEDIATION",
      isPreTaarufNazhor,
      nearbyDomicile: nearby,
      startedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 7 * 86400000).toISOString(),
      daysRemaining: 7,
      messages: [
        {
          id: `msg-sys-${Date.now()}`,
          senderCode: "SISTEM",
          senderRole: "SISTEM",
          body: isPreTaarufNazhor
            ? `Bismillah. Pengajuan Fasilitasi Nazhor Online (VC) sebelum ta'aruf oleh ${currentUser.displayCode} kepada ${target.displayCode} telah diteruskan ke Admin (Benefit Member PREMIUM).`
            : `Bismillah. Ruang mediasi ${roomTitle} otomatis dibuka (batas waktu 7 hari). Wajib menjaga adab, merangkum pertanyaan penting, dan dilarang berkomunikasi di luar ruang ini.`,
          createdAt: "Baru saja",
        },
      ],
    };

    setSessions((prev) => [newSession, ...prev]);
    setMembers((prev) =>
      prev.map((m) =>
        m.id === currentUser.id
          ? {
              ...m,
              dailyRequestCount: m.dailyRequestCount + 1,
              availability: "SEDANG_TAARUF",
            }
          : m
      )
    );
    showToast(`Ruang mediasi ${roomTitle} berhasil dibuat otomatis!`);
    return { ok: true, message: "Ruang mediasi terbuka.", sessionId };
  };

  const sendMediationMessage = (
    sessionId: string,
    category: string,
    body: string
  ) => {
    const trimmed = body.trim();
    if (!trimmed) return { ok: false, error: "Pesan tidak boleh kosong." };
    if (CONTACT_REGEX.test(trimmed)) {
      return {
        ok: false,
        error:
          "Diblokir oleh sistem (SOP B.2): Dilarang mengirimkan nomor HP, username media sosial, atau tautan kontak pribadi di ruang mediasi.",
      };
    }

    const senderRole =
      currentUser.role !== "MEMBER"
        ? "ADMIN"
        : currentUser.gender === "IKHWAN"
          ? "IKHWAN"
          : "AKHWAT";

    setSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              messages: [
                ...s.messages,
                {
                  id: `msg-${Date.now()}`,
                  senderCode: currentUser.displayCode,
                  senderRole,
                  category,
                  body: trimmed,
                  createdAt: "Baru saja",
                },
              ],
            }
          : s
      )
    );
    return { ok: true };
  };

  const requestExtension = (sessionId: string) => {
    setSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              status: "EXTENSION_REQUESTED",
              daysRemaining: s.daysRemaining + 3,
              messages: [
                ...s.messages,
                {
                  id: `msg-ext-${Date.now()}`,
                  senderCode: "SISTEM",
                  senderRole: "SISTEM",
                  body: `${currentUser.displayCode} mengajukan perpanjangan waktu ta'aruf (+3 hari). Menunggu konfirmasi Admin dan pihak terkait (SOP A.3).`,
                  createdAt: "Baru saja",
                },
              ],
            }
          : s
      )
    );
    showToast("Permohonan perpanjangan waktu telah dikirim ke Admin.");
  };

  const closeSessionWithAdab = (sessionId: string, reason: string) => {
    setSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              status: "CLOSED_ADAB",
              closingReason: reason,
              messages: [
                ...s.messages,
                {
                  id: `msg-cls-${Date.now()}`,
                  senderCode: "SISTEM",
                  senderRole: "SISTEM",
                  body: `Sesi ta'aruf ditutup dengan adab oleh ${currentUser.displayCode}. Alasan: "${reason}". Ruang kini berstatus arsip (read-only). Semoga Allah mudahkan jodoh terbaik bagi kedua pihak.`,
                  createdAt: "Baru saja",
                },
              ],
            }
          : s
      )
    );
    showToast("Sesi ta'aruf ditutup dengan adab dan diarsipkan otomatis.");
  };

  const submitNazhorRequest = (
    sessionId: string,
    type: "OFFLINE_RUMAH_AKHWAT" | "ONLINE_VC",
    infaqAmount?: number
  ) => {
    if (type === "ONLINE_VC" && currentUser.tier === "REGULER") {
      const amt = Math.max(10000, infaqAmount ?? 10000);
      setPayments((prev) => [
        {
          id: `pay-${Date.now().toString().slice(-4)}`,
          memberId: currentUser.id,
          memberCode: currentUser.displayCode,
          kind: "INFAQ_NAZHOR_ONLINE",
          label: "Infaq Fasilitasi Nazhor Online (Reguler)",
          amountIdr: amt,
          proofFileName: `bukti_infaq_nazhor_${currentUser.memberNumber}.jpg`,
          status: "PENDING_VERIFICATION",
          createdAt: "Baru saja",
        },
        ...prev,
      ]);
    }
    setSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              status: "NAZHOR_REQUESTED",
              nazhorType: type,
              messages: [
                ...s.messages,
                {
                  id: `msg-naz-${Date.now()}`,
                  senderCode: "SISTEM",
                  senderRole: "SISTEM",
                  body:
                    type === "OFFLINE_RUMAH_AKHWAT"
                      ? `Kedua pihak sepakat menuju Nazhor Offline di rumah Akhwat didampingi Wali. Admin akan segera mengoordinasikan jadwal (SOP A.1 & A.4).`
                      : `Permohonan Fasilitasi Nazhor Online (VC bersama Wali & Admin) dicatat. ${
                          currentUser.tier === "PREMIUM"
                            ? "Gratis (Benefit Member PREMIUM)."
                            : `Infaq minimal Rp10.000 telah dikirim untuk verifikasi Admin (SOP B.4).`
                        }`,
                  createdAt: "Baru saja",
                },
              ],
            }
          : s
      )
    );
    showToast("Pengajuan Nazhor berhasil dicatat dan diteruskan ke Admin.");
  };

  const submitMarriageReport: AkadContextValue["submitMarriageReport"] = (
    input
  ) => {
    setMarriageReports((prev) => [
      {
        id: `rep-${Date.now()}`,
        memberCode: currentUser.displayCode,
        partnerCode: input.partnerCode,
        statusType: input.statusType,
        plannedAkadDate: input.plannedAkadDate,
        testimonial: input.testimonial,
        createdAt: "Baru saja",
      },
      ...prev,
    ]);
    setMembers((prev) =>
      prev.map((m) =>
        m.id === currentUser.id ? { ...m, availability: "KHITBAH_MENIKAH" } : m
      )
    );
    if (input.sessionId) {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === input.sessionId ? { ...s, status: "KHITBAH" } : s
        )
      );
    }
    showToast(
      "Barakallahu fiikum! Laporan Khitbah/Akad & testimoni syar'i telah diterima Admin."
    );
  };

  const submitPayment: AkadContextValue["submitPayment"] = (input) => {
    const rec: PaymentRecord = {
      id: `pay-${Date.now().toString().slice(-4)}`,
      memberId: currentUser.id,
      memberCode: currentUser.displayCode,
      kind: input.kind,
      label: input.label,
      amountIdr: input.amountIdr,
      proofFileName: input.proofFileName || "bukti_transfer.jpg",
      status: "PENDING_VERIFICATION",
      createdAt: "Baru saja",
    };
    setPayments((prev) => [rec, ...prev]);
    showToast("Bukti transfer berhasil diunggah! Menunggu verifikasi Admin.");
  };

  const verifyPayment = (paymentId: string, approve: boolean) => {
    const targetPay = payments.find((p) => p.id === paymentId);
    setPayments((prev) =>
      prev.map((p) =>
        p.id === paymentId
          ? { ...p, status: approve ? "APPROVED" : "REJECTED" }
          : p
      )
    );
    if (approve && targetPay && targetPay.kind.startsWith("PREMIUM_")) {
      const daysMap: Record<string, number> = {
        PREMIUM_1W: 7,
        PREMIUM_1M: 30,
        PREMIUM_6M: 180,
        PREMIUM_1Y: 365,
      };
      const addDays = daysMap[targetPay.kind] ?? 30;
      const exp = new Date(Date.now() + addDays * 86400000)
        .toISOString()
        .slice(0, 10);
      setMembers((prev) =>
        prev.map((m) =>
          m.id === targetPay.memberId
            ? {
                ...m,
                tier: "PREMIUM",
                premiumExpiresAt: exp,
                premiumRestricted: false,
              }
            : m
        )
      );
      showToast(
        `Pembayaran disetujui! ${targetPay.memberCode} kini aktif sebagai Member PREMIUM hingga ${exp}.`
      );
    } else if (approve && targetPay) {
      showToast(
        `Pembayaran ${targetPay.label} untuk ${targetPay.memberCode} disetujui.`
      );
    } else {
      showToast("Pembayaran ditolak.");
    }
  };

  const bookConsultation: AkadContextValue["bookConsultation"] = (input) => {
    setConsultations((prev) => [
      {
        id: `cons-${Date.now()}`,
        memberCode: currentUser.displayCode,
        type: input.type,
        ustadzOrAdmin: input.ustadzOrAdmin,
        scheduleLabel: input.scheduleLabel,
        topic: input.topic,
        status: input.type === "USTADZ" ? "TERJADWAL" : "MENUNGGU_RESPON",
        createdAt: "Baru saja",
      },
      ...prev,
    ]);
    showToast(
      input.type === "USTADZ"
        ? "Jadwal konsultasi Ustadz berhasil dipesan."
        : "Pesan konsultasi prioritas telah dikirim ke Admin."
    );
  };

  const reviewSelection = (memberId: string, approve: boolean) => {
    setSelections((prev) =>
      prev.map((s) =>
        s.memberId === memberId
          ? { ...s, reviewStatus: approve ? "APPROVED" : "REJECTED" }
          : s
      )
    );
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? {
              ...m,
              isVerified: approve,
              claimStatus: approve ? "ACTIVE" : "SUSPENDED",
            }
          : m
      )
    );
    showToast(
      approve
        ? "Seleksi 15 pertanyaan disetujui! Member aktif."
        : "Pendaftaran seleksi ditolak oleh Admin."
    );
  };

  const recordViolationStrike = (memberId: string) => {
    const target = members.find((m) => m.id === memberId);
    if (!target) return;
    const nextCount = target.violationCount + 1;
    const kickedOut = nextCount >= 3;
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? {
              ...m,
              violationCount: nextCount,
              claimStatus: kickedOut ? "BLACKLISTED" : m.claimStatus,
              availability: kickedOut ? "JEDA" : m.availability,
            }
          : m
      )
    );
    if (kickedOut) {
      setBlacklistedCodes((prev) =>
        prev.includes(target.displayCode)
          ? prev
          : [...prev, target.displayCode]
      );
      showToast(
        `${target.displayCode} mencapai 3× pelanggaran dan otomatis dikeluarkan dari keanggotaan (Seleksi No. 14).`
      );
    } else {
      showToast(
        `Pelanggaran ke-${nextCount}/3 dicatat untuk ${target.displayCode}.`
      );
    }
  };

  const updateBankAccount = (next: BankAccountSetting) => {
    setBankAccount(next);
    showToast("Pengaturan rekening pembayaran resmi diperbarui.");
  };

  const togglePremiumRestriction = (memberId: string) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? { ...m, premiumRestricted: !m.premiumRestricted }
          : m
      )
    );
    showToast("Status pembatasan akses Premium diperbarui.");
  };

  const blacklistMemberInternal = (memberId: string) => {
    const found = members.find((m) => m.id === memberId);
    if (!found) return;
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? { ...m, claimStatus: "BLACKLISTED", availability: "JEDA" }
          : m
      )
    );
    setBlacklistedCodes((prev) =>
      prev.includes(found.displayCode) ? prev : [...prev, found.displayCode]
    );
    showToast(
      `${found.displayCode} masuk Blacklist Internal (Hash NIK/WA tersimpan; CV & data pribadi tidak disebarluaskan sesuai SOP B.3).`
    );
  };

  const importLegacyCsvMock: AkadContextValue["importLegacyCsvMock"] = (rows) => {
    let added = 0;
    const existingNums = new Set(members.map((m) => m.memberNumber));
    const created: MemberProfile[] = [];

    for (const r of rows) {
      if (existingNums.has(r.memberNumber)) continue;
      existingNums.add(r.memberNumber);
      added++;
      const prefix = r.gender === "IKHWAN" ? "I" : "A";
      created.push({
        id: `mem-${r.memberNumber}`,
        memberNumber: r.memberNumber,
        gender: r.gender,
        displayCode: `${prefix} ${r.memberNumber}`,
        role: "MEMBER",
        fullName: r.fullName,
        whatsapp: `628120000${r.memberNumber}`,
        claimStatus: "UNCLAIMED",
        isVerified: true,
        tier: "REGULER",
        violationCount: 0,
        dailyRequestCount: 0,
        availability: "TERSEDIA",
        joinedThisWeek: true,
        age: r.age,
        domicileCity: r.domicileCity,
        domicileProvince: "Indonesia",
        originCity: r.domicileCity,
        willingToRelocate: true,
        maritalStatus: r.gender === "IKHWAN" ? "Lajang" : "Gadis",
        childrenCount: 0,
        marriageTrack: "MONOGAMI",
        education: "S1",
        occupationSector: "Profesional",
        heightCm: r.gender === "IKHWAN" ? 170 : 158,
        weightKg: r.gender === "IKHWAN" ? 65 : 50,
        manhajSummary: "Member migrasi terverifikasi dari data lama Akad Project.",
        asatidzahReference: "Asatidzah Bermanhaj Salaf",
        syariAppearance: r.gender === "IKHWAN" ? "Syar'i, tidak merokok" : "Hijab syar'i",
        partnerCriteria: "Bermanhaj Salaf dan siap menikah.",
        marriageVision: "Membangun keluarga sakinah di atas Sunnah.",
        cv: {
          birthPlaceDate: r.domicileCity,
          ethnicity: "Indonesia",
          personalityType: "Melankolis / Plegmatis",
          physicalTraits: "-",
          isSmoker: false,
          hasTattoo: false,
          medicalHistory: "Tidak ada",
          quranReading: "Lancar",
          quranMemorization: "-",
          salafDuration: "Terverifikasi Admin AP",
          childOrder: "-",
          parentsDomicile: r.domicileCity,
          mainActivities: "Bekerja & Kajian",
          marriageTarget: "2027",
          fiveStrengths: "Amanah, bertanggung jawab",
          weaknesses: "-",
          additionalNotes: "Member migrasi CSV lama.",
        },
        allowPremiumPhotoPreview: false,
        photoSilhouetteTone: "#134E4A",
      });
    }
    if (created.length > 0) {
      setMembers((prev) => [...created, ...prev]);
    }
    showToast(`${added} data member lama berhasil diimpor dengan No. ID asli.`);
    return added;
  };

  return (
    <AkadContext.Provider
      value={{
        isAuthenticated,
        members,
        currentUser,
        sessions,
        payments,
        selections,
        bankAccount,
        consultations,
        marriageReports,
        blacklistedCodes,
        toast,
        showToast,
        loginWithCredentials,
        logout,
        switchUserById,
        claimLegacyAccount,
        registerNewMember,
        requestTaaruf,
        sendMediationMessage,
        requestExtension,
        closeSessionWithAdab,
        submitNazhorRequest,
        submitMarriageReport,
        submitPayment,
        verifyPayment,
        bookConsultation,
        reviewSelection,
        recordViolationStrike,
        updateBankAccount,
        togglePremiumRestriction,
        blacklistMemberInternal,
        importLegacyCsvMock,
      }}
    >
      {children}
    </AkadContext.Provider>
  );
}

export function useAkad() {
  const ctx = useContext(AkadContext);
  if (!ctx) throw new Error("useAkad must be used inside AkadProvider");
  return ctx;
}

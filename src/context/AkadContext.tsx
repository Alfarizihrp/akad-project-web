"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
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
import { INITIAL_BANK_ACCOUNT } from "@/lib/seed";

export interface RegisterMemberInput {
  gender: Gender;
  customMemberNumber?: string;
  fullName: string;
  whatsapp: string;
  password: string;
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

const EMPTY_GUEST_USER: MemberProfile = {
  id: "",
  memberNumber: 0,
  gender: "IKHWAN",
  displayCode: "",
  role: "MEMBER",
  fullName: "",
  whatsapp: "",
  claimStatus: "UNCLAIMED",
  isVerified: false,
  tier: "REGULER",
  violationCount: 0,
  dailyRequestCount: 0,
  availability: "JEDA",
  joinedThisWeek: false,
  age: 0,
  domicileCity: "",
  domicileProvince: "",
  originCity: "",
  willingToRelocate: false,
  maritalStatus: "",
  childrenCount: 0,
  marriageTrack: "MONOGAMI",
  education: "",
  occupationSector: "",
  heightCm: 0,
  weightKg: 0,
  manhajSummary: "",
  asatidzahReference: "",
  syariAppearance: "",
  partnerCriteria: "",
  marriageVision: "",
  cv: {
    birthPlaceDate: "",
    ethnicity: "",
    personalityType: "",
    physicalTraits: "",
    isSmoker: false,
    hasTattoo: false,
    medicalHistory: "",
    quranReading: "",
    quranMemorization: "",
    salafDuration: "",
    childOrder: "",
    parentsDomicile: "",
    mainActivities: "",
    marriageTarget: "",
    fiveStrengths: "",
    weaknesses: "",
    additionalNotes: "",
  },
  allowPremiumPhotoPreview: false,
  photoSilhouetteTone: "#5b3e82",
};

interface AkadContextValue {
  loading: boolean;
  supabaseConfigured: boolean;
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
  refreshState: () => Promise<void>;

  // Auth
  loginWithCredentials: (
    identifier: string,
    password: string
  ) => Promise<{ ok: boolean; message: string; isAdmin?: boolean }>;
  logout: () => Promise<void>;
  changePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<{ ok: boolean; message: string }>;
  claimLegacyAccount: (
    memberNumber: number,
    whatsapp: string,
    password: string
  ) => Promise<{ ok: boolean; message: string }>;
  registerNewMember: (
    input: RegisterMemberInput
  ) => Promise<{ ok: boolean; message: string; isFirstAdmin?: boolean }>;

  // Ta'aruf & Mediation
  requestTaaruf: (
    targetMemberId: string,
    isPreTaarufNazhor?: boolean
  ) => Promise<{ ok: boolean; message: string; sessionId?: string }>;
  sendMediationMessage: (
    sessionId: string,
    category: string,
    body: string
  ) => Promise<{ ok: boolean; error?: string }>;
  requestExtension: (sessionId: string) => Promise<void>;
  closeSessionWithAdab: (sessionId: string, reason: string) => Promise<void>;
  submitNazhorRequest: (
    sessionId: string,
    type: "OFFLINE_RUMAH_AKHWAT" | "ONLINE_VC",
    infaqAmount?: number
  ) => Promise<void>;
  submitMarriageReport: (input: {
    sessionId?: string;
    partnerCode: string;
    statusType: "KHITBAH" | "AKAD";
    plannedAkadDate: string;
    testimonial: string;
  }) => Promise<void>;

  // Payments & Consultations
  submitPayment: (input: {
    kind: PaymentKind;
    label: string;
    amountIdr: number;
    proofFileName: string;
  }) => Promise<void>;
  verifyPayment: (paymentId: string, approve: boolean) => Promise<void>;
  bookConsultation: (input: {
    type: "ADMIN" | "USTADZ";
    ustadzOrAdmin: string;
    scheduleLabel: string;
    topic: string;
  }) => Promise<void>;

  // Admin Tools
  reviewSelection: (memberId: string, approve: boolean) => Promise<void>;
  recordViolationStrike: (memberId: string) => Promise<void>;
  createAdminAccount: (input: {
    fullName: string;
    whatsapp: string;
    password: string;
    role: "ADMIN_IKHWAN" | "ADMIN_AKHWAT" | "SUPER_ADMIN";
    staffPrefix?: "SA" | "MSF" | "MSH" | "ADM";
    memberNumber?: string;
  }) => Promise<{ ok: boolean; message: string }>;
  updateUserRole: (
    memberId: string,
    role: "MEMBER" | "ADMIN_IKHWAN" | "ADMIN_AKHWAT" | "SUPER_ADMIN"
  ) => Promise<void>;
  updateBankAccount: (next: BankAccountSetting) => Promise<void>;
  blacklistMemberInternal: (memberId: string) => Promise<void>;
  importLegacyCsv: (
    rows: {
      memberNumber: number;
      gender: Gender;
      fullName: string;
      whatsapp: string;
      domicileCity: string;
      age: number;
      tier?: "REGULER" | "PREMIUM";
    }[]
  ) => Promise<number>;
}

const AkadContext = createContext<AkadContextValue | null>(null);

export function AkadProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [supabaseConfigured, setSupabaseConfigured] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] =
    useState<MemberProfile>(EMPTY_GUEST_USER);
  const [members, setMembers] = useState<MemberProfile[]>([]);
  const [sessions, setSessions] = useState<TaarufSession[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [selections, setSelections] = useState<SelectionSubmission[]>([]);
  const [bankAccount, setBankAccount] =
    useState<BankAccountSetting>(INITIAL_BANK_ACCOUNT);
  const [consultations, setConsultations] = useState<ConsultationBooking[]>([]);
  const [marriageReports, setMarriageReports] = useState<MarriageReport[]>([]);
  const [blacklistedCodes, setBlacklistedCodes] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 4500);
  }, []);

  const refreshState = useCallback(async () => {
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      const data = await res.json();
      setSupabaseConfigured(data.configured !== false);
      if (data.authenticated && data.currentUser) {
        setIsAuthenticated(true);
        setCurrentUser(data.currentUser);
        setMembers(data.members ?? []);
        setSessions(data.sessions ?? []);
        setPayments(data.payments ?? []);
        setSelections(data.selections ?? []);
        if (data.bankAccount) setBankAccount(data.bankAccount);
        setConsultations(data.consultations ?? []);
        setMarriageReports(data.marriageReports ?? []);
      } else {
        setIsAuthenticated(false);
        setCurrentUser(EMPTY_GUEST_USER);
        setMembers([]);
        setSessions([]);
        setPayments([]);
        setSelections([]);
        setConsultations([]);
        setMarriageReports([]);
      }
    } catch {
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshState();
  }, [refreshState]);

  const callAction = useCallback(
    async (action: string, payload: Record<string, unknown>) => {
      const res = await fetch("/api/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, payload }),
      });
      const data = await res.json();
      if (data.ok) {
        await refreshState();
      }
      return data;
    },
    [refreshState]
  );

  const loginWithCredentials: AkadContextValue["loginWithCredentials"] = async (
    identifier,
    password
  ) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    });
    const data = await res.json();
    if (!data.ok) {
      return { ok: false, message: data.message || "Gagal masuk." };
    }
    await refreshState();
    showToast(`Ahlan wa sahlan, ${data.member?.displayCode || "Member"}.`);
    return { ok: true, message: "Berhasil masuk.", isAdmin: data.isAdmin };
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    await refreshState();
    showToast("Anda telah keluar dari akun Akad Project.");
  };

  const changePassword: AkadContextValue["changePassword"] = async (
    currentPassword,
    newPassword
  ) => {
    const data = await callAction("CHANGE_PASSWORD", {
      currentPassword,
      newPassword,
    });
    if (data.ok && data.message) showToast(data.message);
    return { ok: Boolean(data.ok), message: data.message || "" };
  };

  const claimLegacyAccount: AkadContextValue["claimLegacyAccount"] = async (
    memberNumber,
    whatsapp,
    password
  ) => {
    const res = await fetch("/api/auth/claim", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ memberNumber, whatsapp, password }),
    });
    const data = await res.json();
    if (!data.ok) {
      return { ok: false, message: data.message || "Gagal aktivasi akun." };
    }
    await refreshState();
    showToast(data.message || "Akun berhasil diaktivasi.");
    return { ok: true, message: data.message };
  };

  const registerNewMember: AkadContextValue["registerNewMember"] = async (
    input
  ) => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = await res.json();
    if (!data.ok) {
      return { ok: false, message: data.message || "Pendaftaran gagal." };
    }
    await refreshState();
    showToast(
      data.isFirstAdmin
        ? `Pendaftaran berhasil! Sebagai pendaftar pertama, ${data.member.displayCode} aktif sebagai SUPER ADMIN AP.`
        : `Pendaftaran berhasil! No. ID Anda: ${data.member.displayCode}.`
    );
    return {
      ok: true,
      message: "Pendaftaran berhasil.",
      isFirstAdmin: data.isFirstAdmin,
    };
  };

  const requestTaaruf: AkadContextValue["requestTaaruf"] = async (
    targetMemberId,
    isPreTaarufNazhor = false
  ) => {
    const data = await callAction("REQUEST_TAARUF", {
      targetMemberId,
      isPreTaarufNazhor,
    });
    if (data.message) showToast(data.message);
    return {
      ok: Boolean(data.ok),
      message: data.message || "",
      sessionId: data.sessionId,
    };
  };

  const sendMediationMessage: AkadContextValue["sendMediationMessage"] = async (
    sessionId,
    category,
    body
  ) => {
    const data = await callAction("SEND_MESSAGE", {
      sessionId,
      category,
      body,
    });
    return { ok: Boolean(data.ok), error: data.ok ? undefined : data.message };
  };

  const requestExtension = async (sessionId: string) => {
    const data = await callAction("REQUEST_EXTENSION", { sessionId });
    if (data.message) showToast(data.message);
  };

  const closeSessionWithAdab = async (sessionId: string, reason: string) => {
    const data = await callAction("CLOSE_SESSION", { sessionId, reason });
    if (data.message) showToast(data.message);
  };

  const submitNazhorRequest = async (
    sessionId: string,
    type: "OFFLINE_RUMAH_AKHWAT" | "ONLINE_VC",
    infaqAmount?: number
  ) => {
    const data = await callAction("SUBMIT_NAZHOR", {
      sessionId,
      type,
      infaqAmount,
    });
    if (data.message) showToast(data.message);
  };

  const submitMarriageReport: AkadContextValue["submitMarriageReport"] = async (
    input
  ) => {
    const data = await callAction("SUBMIT_MARRIAGE_REPORT", input);
    if (data.message) showToast(data.message);
  };

  const submitPayment: AkadContextValue["submitPayment"] = async (input) => {
    const data = await callAction("SUBMIT_PAYMENT", input);
    if (data.message) showToast(data.message);
  };

  const verifyPayment = async (paymentId: string, approve: boolean) => {
    const data = await callAction("VERIFY_PAYMENT", { paymentId, approve });
    if (data.message) showToast(data.message);
  };

  const bookConsultation: AkadContextValue["bookConsultation"] = async (
    input
  ) => {
    const data = await callAction("BOOK_CONSULTATION", input);
    if (data.message) showToast(data.message);
  };

  const reviewSelection = async (memberId: string, approve: boolean) => {
    const data = await callAction("REVIEW_SELECTION", { memberId, approve });
    if (data.message) showToast(data.message);
  };

  const recordViolationStrike = async (memberId: string) => {
    const data = await callAction("RECORD_VIOLATION", { memberId });
    if (data.message) showToast(data.message);
  };

  const createAdminAccount: AkadContextValue["createAdminAccount"] = async (
    input
  ) => {
    const data = await callAction("CREATE_ADMIN", input);
    if (data.message) showToast(data.message);
    return { ok: Boolean(data.ok), message: data.message || "" };
  };

  const updateUserRole: AkadContextValue["updateUserRole"] = async (
    memberId,
    role
  ) => {
    const data = await callAction("UPDATE_USER_ROLE", { memberId, role });
    if (data.message) showToast(data.message);
  };

  const updateBankAccount = async (next: BankAccountSetting) => {
    const data = await callAction("UPDATE_BANK", {
      bank: next.bank,
      accountNumber: next.accountNumber,
      accountHolder: next.accountHolder,
    });
    if (data.message) showToast(data.message);
  };

  const blacklistMemberInternal = async (memberId: string) => {
    const target = members.find((m) => m.id === memberId);
    const data = await callAction("BLACKLIST_INTERNAL", { memberId });
    if (data.ok && target) {
      setBlacklistedCodes((prev) =>
        prev.includes(target.displayCode) ? prev : [...prev, target.displayCode]
      );
    }
    if (data.message) showToast(data.message);
  };

  const importLegacyCsv: AkadContextValue["importLegacyCsv"] = async (rows) => {
    const data = await callAction("IMPORT_LEGACY_CSV", { rows });
    if (data.message) showToast(data.message);
    return Number(data.inserted ?? 0);
  };

  return (
    <AkadContext.Provider
      value={{
        loading,
        supabaseConfigured,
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
        refreshState,
        loginWithCredentials,
        logout,
        changePassword,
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
        createAdminAccount,
        updateUserRole,
        updateBankAccount,
        blacklistMemberInternal,
        importLegacyCsv,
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

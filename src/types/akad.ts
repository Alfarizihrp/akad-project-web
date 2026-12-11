export type Gender = "IKHWAN" | "AKHWAT";
export type UserRole = "MEMBER" | "ADMIN_IKHWAN" | "ADMIN_AKHWAT" | "SUPER_ADMIN";
export type MembershipTier = "REGULER" | "PREMIUM";
export type AvailabilityStatus =
  | "TERSEDIA"
  | "SEDANG_TAARUF"
  | "TAHAP_NAZHOR"
  | "KHITBAH_MENIKAH"
  | "JEDA";
export type MarriageTrack = "MONOGAMI" | "POLIGAMI_SIAP" | "POLIGAMI_PENGAJU";
export type ClaimStatus = "UNCLAIMED" | "ACTIVE" | "SUSPENDED" | "BLACKLISTED";

export interface CVFiveSections {
  // 1. Data Diri
  birthPlaceDate: string;
  ethnicity: string; // Suku
  personalityType: string; // Hasil tes kepribadian (Sifat Dasar)

  // 2. Kondisi Fisik
  physicalTraits: string; // Ciri fisik
  isSmoker: boolean;
  hasTattoo: boolean;
  medicalHistory: string;

  // 3. Ibadah & Agama
  quranReading: string;
  quranMemorization: string;
  salafDuration: string;

  // 4. Keluarga & Sosial
  childOrder: string; // Anak ke X dari Y
  parentsDomicile: string;
  familyCareExperience?: string; // Khusus Ikhwan
  mainActivities: string;

  // 5. Ta'aruf & Pernikahan
  acceptsWidower?: boolean; // Khusus Akhwat: Bersedia menerima duda
  marriageTarget: string; // Target menikah
  fiveStrengths: string;
  weaknesses: string;
  additionalNotes: string;
}

export interface SelectionSubmission {
  memberId: string;
  memberCode: string;
  gender: Gender;
  igFollowProofName: string;
  socialMediaUsername: string;
  answers: { number: number; question: string; answer: string }[];
  reviewStatus: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
}

export interface MemberProfile {
  id: string;
  memberNumber: number; // contoh: 1343, 1752
  staffCode?: string; // contoh: "SA-01", "MSF-01", "MSH-01", "ADM-01"
  gender: Gender;
  displayCode: string; // contoh: "I 1343", "A 1752"
  role: UserRole;
  fullName: string; // Layer 3 (hanya terlihat oleh pemilik & admin)
  whatsapp: string; // Layer 3
  claimStatus: ClaimStatus;
  isVerified: boolean;
  tier: MembershipTier;
  premiumExpiresAt?: string;
  premiumRestricted?: boolean;
  violationCount: number; // 3x melanggar = dikeluarkan
  dailyRequestCount: number;
  availability: AvailabilityStatus;
  joinedThisWeek: boolean;

  // Layer 1: Profil & CV 5 Bagian (Anonim)
  age: number;
  domicileCity: string;
  domicileProvince: string;
  originCity: string;
  willingToRelocate: boolean;
  maritalStatus: string;
  childrenCount: number;
  marriageTrack: MarriageTrack;
  education: string;
  occupationSector: string;
  heightCm: number;
  weightKg: number;
  manhajSummary: string;
  asatidzahReference: string;
  syariAppearance: string;
  partnerCriteria: string;
  marriageVision: string;
  cv: CVFiveSections;

  // Layer 2: Opsional Foto (akses khusus Premium sebelum ta'aruf, watermarked)
  allowPremiumPhotoPreview: boolean;
  photoSilhouetteTone: string;

  // Layer 3: Wali (Akhwat)
  waliName?: string;
  waliRelation?: string;
  waliWhatsapp?: string;
}

export type TaarufStatus =
  | "PENDING"
  | "ACTIVE_MEDIATION"
  | "EXTENSION_REQUESTED"
  | "NAZHOR_REQUESTED"
  | "NAZHOR_SCHEDULED"
  | "KHITBAH"
  | "CLOSED_ADAB";

export interface MediationMessage {
  id: string;
  senderCode: string;
  senderRole: "SISTEM" | "ADMIN" | "IKHWAN" | "AKHWAT";
  category?: string;
  body: string;
  createdAt: string;
}

export interface TaarufSession {
  id: string;
  roomTitle: string; // "Ta'aruf: I 1343 × A 1752"
  ikhwanId: string;
  ikhwanCode: string;
  akhwatId: string;
  akhwatCode: string;
  requesterId: string;
  status: TaarufStatus;
  isPreTaarufNazhor: boolean;
  nearbyDomicile: boolean;
  startedAt: string;
  expiresAt: string;
  daysRemaining: number;
  nazhorType?: "OFFLINE_RUMAH_AKHWAT" | "ONLINE_VC";
  nazhorScheduleNote?: string;
  closingReason?: string;
  messages: MediationMessage[];
}

export type PaymentKind =
  | "PREMIUM_1W"
  | "PREMIUM_1M"
  | "PREMIUM_6M"
  | "PREMIUM_1Y"
  | "POSTING_CV_IG"
  | "INFAQ_NAZHOR_ONLINE";

export interface PaymentRecord {
  id: string;
  memberId: string;
  memberCode: string;
  kind: PaymentKind;
  label: string;
  amountIdr: number;
  proofFileName: string;
  status: "PENDING_VERIFICATION" | "APPROVED" | "REJECTED";
  createdAt: string;
}

export interface BankAccountSetting {
  bank: string;
  accountNumber: string;
  accountHolder: string;
}

export interface ConsultationBooking {
  id: string;
  memberCode: string;
  type: "ADMIN" | "USTADZ";
  ustadzOrAdmin: string;
  scheduleLabel: string;
  topic: string;
  status: "TERJADWAL" | "MENUNGGU_RESPON";
  createdAt: string;
}

export interface MarriageReport {
  id: string;
  memberCode: string;
  partnerCode: string;
  statusType: "KHITBAH" | "AKAD";
  plannedAkadDate: string;
  testimonial: string;
  createdAt: string;
}

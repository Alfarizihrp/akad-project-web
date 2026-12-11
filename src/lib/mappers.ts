import { MemberProfile } from "@/types/akad";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapMemberRow(row: any, includePrivate: boolean): MemberProfile {
  return {
    id: row.id,
    memberNumber: Number(row.member_number),
    staffCode: row.staff_code ?? undefined,
    gender: row.gender,
    displayCode: row.display_code,
    role: row.role,
    fullName: includePrivate ? row.full_name : "Dirahasiakan (Layer 3)",
    whatsapp: includePrivate ? row.whatsapp_number : "",
    claimStatus: row.claim_status,
    isVerified: Boolean(row.is_verified),
    tier: row.tier,
    premiumExpiresAt: row.premium_expires_at
      ? String(row.premium_expires_at).slice(0, 10)
      : undefined,
    premiumRestricted: Boolean(row.premium_restricted),
    violationCount: Number(row.violation_count ?? 0),
    dailyRequestCount: Number(row.daily_request_count ?? 0),
    availability: row.availability,
    joinedThisWeek: Boolean(row.joined_this_week),

    age: Number(row.age ?? 25),
    domicileCity: row.domicile_city ?? "-",
    domicileProvince: row.domicile_province ?? "Indonesia",
    originCity: row.origin_city ?? row.domicile_city ?? "-",
    willingToRelocate: Boolean(row.willing_to_relocate),
    maritalStatus: row.marital_status ?? "Lajang",
    childrenCount: Number(row.children_count ?? 0),
    marriageTrack: row.marriage_track ?? "MONOGAMI",
    education: row.education ?? "-",
    occupationSector: row.occupation_sector ?? "-",
    heightCm: Number(row.height_cm ?? 0),
    weightKg: Number(row.weight_kg ?? 0),
    manhajSummary: row.manhaj_summary ?? "-",
    asatidzahReference: row.asatidzah_reference ?? "-",
    syariAppearance: row.syari_appearance ?? "-",
    partnerCriteria: row.partner_criteria ?? "-",
    marriageVision: row.marriage_vision ?? "-",
    cv: {
      birthPlaceDate: row.birth_place_date ?? "-",
      ethnicity: row.ethnicity ?? "-",
      personalityType: row.personality_type ?? "-",
      physicalTraits: row.physical_traits ?? "-",
      isSmoker: Boolean(row.is_smoker),
      hasTattoo: Boolean(row.has_tattoo),
      medicalHistory: row.medical_history ?? "Tidak ada",
      quranReading: row.quran_reading ?? "-",
      quranMemorization: row.quran_memorization ?? "-",
      salafDuration: row.salaf_duration ?? "-",
      childOrder: row.child_order ?? "-",
      parentsDomicile: row.parents_domicile ?? "-",
      familyCareExperience: row.family_care_experience ?? undefined,
      mainActivities: row.main_activities ?? "-",
      acceptsWidower:
        row.accepts_widower === null || row.accepts_widower === undefined
          ? undefined
          : Boolean(row.accepts_widower),
      marriageTarget: row.marriage_target ?? "-",
      fiveStrengths: row.five_strengths ?? "-",
      weaknesses: row.weaknesses ?? "-",
      additionalNotes: row.additional_notes ?? "-",
    },
    allowPremiumPhotoPreview: Boolean(row.allow_premium_photo_preview),
    photoSilhouetteTone: "#5b3e82",
    waliName: includePrivate ? row.wali_name ?? undefined : undefined,
    waliRelation: includePrivate ? row.wali_relation ?? undefined : undefined,
    waliWhatsapp: includePrivate ? row.wali_whatsapp ?? undefined : undefined,
  };
}

import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import {
  hashPassword,
  normalizeWhatsapp,
  setSessionCookie,
} from "@/lib/auth-session";
import { mapMemberRow } from "@/lib/mappers";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const limit = checkRateLimit(`register:${ip}`, 3, 30 * 60 * 1000);
    if (!limit.allowed) {
      const mins = Math.ceil(limit.retryAfterSec / 60);
      return NextResponse.json(
        {
          ok: false,
          message: `Batas pendaftaran dari jaringan ini tercapai. Silakan coba lagi dalam ${mins} menit.`,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const supabase = getSupabaseAdmin();

    const whatsapp = normalizeWhatsapp(String(body.whatsapp || ""));
    const password = String(body.password || "");
    if (!whatsapp || whatsapp.length < 10) {
      return NextResponse.json(
        { ok: false, message: "Nomor WhatsApp tidak valid." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { ok: false, message: "Kata sandi minimal 6 karakter." },
        { status: 400 }
      );
    }

    const customIdNum = body.customMemberNumber
      ? Number(String(body.customMemberNumber).replace(/\D/g, ""))
      : null;

    // Cek duplikasi nomor WA atau No. ID
    const { data: existingWa } = await supabase
      .from("members")
      .select("id")
      .eq("whatsapp_number", whatsapp)
      .maybeSingle();

    if (existingWa) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "Nomor WhatsApp ini sudah terdaftar. Silakan masuk di tab Masuk Member.",
        },
        { status: 409 }
      );
    }

    if (customIdNum) {
      const { data: existingId } = await supabase
        .from("members")
        .select("id")
        .eq("member_number", customIdNum)
        .maybeSingle();
      if (existingId) {
        return NextResponse.json(
          {
            ok: false,
            message: `No. ID ${customIdNum} sudah terdaftar. Gunakan tab Masuk atau Aktivasi No. ID Lama.`,
          },
          { status: 409 }
        );
      }
    }

    // Jika tabel members masih benar-benar kosong, akun pertama otomatis jadi SUPER_ADMIN agar pemilik bisa langsung kelola web
    const { count } = await supabase
      .from("members")
      .select("id", { count: "exact", head: true });
    const assignedRole = (count ?? 0) === 0 ? "SUPER_ADMIN" : "MEMBER";

    const insertPayload: Record<string, unknown> = {
      gender: body.gender === "AKHWAT" ? "AKHWAT" : "IKHWAN",
      role: assignedRole,
      whatsapp_number: whatsapp,
      password_hash: hashPassword(password),
      claim_status: "ACTIVE",
      is_verified: assignedRole === "SUPER_ADMIN",
      sop_accepted_at: new Date().toISOString(),
      tier: assignedRole === "SUPER_ADMIN" ? "PREMIUM" : "REGULER",
      availability: "TERSEDIA",
      joined_this_week: true,

      full_name: String(body.fullName || "Hamba Allah"),
      age: Number(body.age) || 25,
      birth_place_date: body.cv?.birthPlaceDate || "-",
      domicile_city: String(body.domicileCity || "-"),
      domicile_province: "Indonesia",
      origin_city: String(body.domicileCity || "-"),
      ethnicity: body.cv?.ethnicity || "-",
      willing_to_relocate: Boolean(body.willingToRelocate),
      marital_status: String(body.maritalStatus || "Lajang"),
      marriage_track: body.marriageTrack || "MONOGAMI",
      education: String(body.education || "-"),
      occupation_sector: String(body.occupationSector || "-"),
      personality_type: body.cv?.personalityType || "-",

      height_cm: Number(body.heightCm) || 0,
      weight_kg: Number(body.weightKg) || 0,
      physical_traits: body.cv?.physicalTraits || "-",
      is_smoker: Boolean(body.cv?.isSmoker),
      has_tattoo: Boolean(body.cv?.hasTattoo),
      medical_history: body.cv?.medicalHistory || "Tidak ada",

      quran_reading: body.cv?.quranReading || "-",
      quran_memorization: body.cv?.quranMemorization || "-",
      salaf_duration: body.cv?.salafDuration || "-",
      manhaj_summary: `Belajar manhaj Salaf ${body.cv?.salafDuration || "-"}.`,
      asatidzah_reference: String(body.asatidzahReference || "-"),
      syari_appearance: String(body.syariAppearance || "-"),

      child_order: body.cv?.childOrder || "-",
      parents_domicile: body.cv?.parentsDomicile || "-",
      family_care_experience: body.cv?.familyCareExperience || null,
      main_activities: body.cv?.mainActivities || "-",
      marriage_vision: String(body.marriageVision || "-"),

      partner_criteria: String(body.partnerCriteria || "-"),
      accepts_widower:
        body.gender === "AKHWAT" ? Boolean(body.cv?.acceptsWidower) : null,
      marriage_target: body.cv?.marriageTarget || "-",
      five_strengths: body.cv?.fiveStrengths || "-",
      weaknesses: body.cv?.weaknesses || "-",
      additional_notes: body.cv?.additionalNotes || "-",

      ig_follow_proof_path: String(body.igFollowProofName || ""),
      social_media_username: String(body.socialMediaUsername || ""),
    };

    if (customIdNum && customIdNum > 0) {
      insertPayload.member_number = customIdNum;
    }

    const { data: created, error } = await supabase
      .from("members")
      .insert(insertPayload)
      .select("*")
      .single();

    if (error || !created) {
      return NextResponse.json(
        { ok: false, message: error?.message || "Gagal menyimpan pendaftaran." },
        { status: 500 }
      );
    }

    // Simpan 15 jawaban seleksi manhaj
    if (Array.isArray(body.selectionAnswers)) {
      await supabase.from("member_selection_answers").insert({
        member_id: created.id,
        answers: body.selectionAnswers,
        review_status: assignedRole === "SUPER_ADMIN" ? "APPROVED" : "PENDING",
      });
    }

    await setSessionCookie(created.id);

    return NextResponse.json({
      ok: true,
      member: mapMemberRow(created, true),
      isFirstAdmin: assignedRole === "SUPER_ADMIN",
    });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Terjadi kesalahan server.";
    return NextResponse.json({ ok: false, message: msg }, { status: 500 });
  }
}

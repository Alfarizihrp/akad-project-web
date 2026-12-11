import { NextResponse } from "next/server";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { getSessionMemberId } from "@/lib/auth-session";
import { mapMemberRow } from "@/lib/mappers";
import {
  BankAccountSetting,
  ConsultationBooking,
  MarriageReport,
  PaymentRecord,
  SelectionSubmission,
  TaarufSession,
} from "@/types/akad";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      configured: false,
      authenticated: false,
    });
  }

  try {
    const memberId = await getSessionMemberId();
    if (!memberId) {
      return NextResponse.json({
        configured: true,
        authenticated: false,
      });
    }

    const supabase = getSupabaseAdmin();

    // 1. Ambil akun saat ini
    const { data: meRow } = await supabase
      .from("members")
      .select("*")
      .eq("id", memberId)
      .maybeSingle();

    if (!meRow || meRow.claim_status === "BLACKLISTED") {
      return NextResponse.json({
        configured: true,
        authenticated: false,
      });
    }

    const isAdmin = meRow.role !== "MEMBER";
    const currentUser = mapMemberRow(meRow, true);

    // 2. Ambil anggota (Strict Gender Isolation di server!)
    let memberQuery = supabase
      .from("members")
      .select("*")
      .neq("claim_status", "BLACKLISTED")
      .order("created_at", { ascending: false });

    if (!isAdmin) {
      const targetGender = meRow.gender === "IKHWAN" ? "AKHWAT" : "IKHWAN";
      memberQuery = memberQuery
        .eq("gender", targetGender)
        .eq("role", "MEMBER")
        .eq("availability", "TERSEDIA");
    }

    const { data: memberRows } = await memberQuery;
    const mappedOthers = (memberRows ?? []).map((r) =>
      mapMemberRow(r, isAdmin || r.id === meRow.id)
    );
    const members = [
      currentUser,
      ...mappedOthers.filter((m) => m.id !== currentUser.id),
    ];

    // 3. Ambil ruang mediasi + pesan
    let sesQuery = supabase
      .from("taaruf_sessions")
      .select("*, mediation_messages(*)")
      .order("created_at", { ascending: false });

    if (!isAdmin) {
      sesQuery = sesQuery.or(
        `ikhwan_id.eq.${meRow.id},akhwat_id.eq.${meRow.id}`
      );
    }

    const { data: sesRows } = await sesQuery;
    const memberCodeMap = new Map(members.map((m) => [m.id, m.displayCode]));

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sessions: TaarufSession[] = (sesRows ?? []).map((s: any) => {
      const expiresMs = s.expires_at
        ? new Date(s.expires_at).getTime()
        : Date.now() + 7 * 86400000;
      const daysRemaining = Math.max(
        0,
        Math.ceil((expiresMs - Date.now()) / 86400000)
      );
      return {
        id: s.id,
        roomTitle: s.room_title,
        ikhwanId: s.ikhwan_id,
        ikhwanCode: memberCodeMap.get(s.ikhwan_id) ?? "I",
        akhwatId: s.akhwat_id,
        akhwatCode: memberCodeMap.get(s.akhwat_id) ?? "A",
        requesterId: s.requester_id,
        status: s.status,
        isPreTaarufNazhor: Boolean(s.is_pre_taaruf_nazhor),
        nearbyDomicile: Boolean(s.nearby_domicile_flag),
        startedAt: s.started_at ?? s.created_at,
        expiresAt: s.expires_at ?? s.created_at,
        daysRemaining,
        closingReason: s.closing_reason ?? undefined,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        messages: (s.mediation_messages ?? []).map((msg: any) => ({
          id: msg.id,
          senderCode: msg.sender_label,
          senderRole:
            msg.sender_label === "SISTEM"
              ? "SISTEM"
              : msg.sender_label.startsWith("I ")
                ? "IKHWAN"
                : msg.sender_label.startsWith("A ")
                  ? "AKHWAT"
                  : "ADMIN",
          category: msg.category ?? undefined,
          body: msg.body,
          createdAt: new Date(msg.created_at).toLocaleString("id-ID", {
            day: "2-digit",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          }),
        })),
      };
    });

    // 4. Pembayaran
    let payQuery = supabase
      .from("payments")
      .select("*")
      .order("created_at", { ascending: false });
    if (!isAdmin) {
      payQuery = payQuery.eq("member_id", meRow.id);
    }
    const { data: payRows } = await payQuery;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const payments: PaymentRecord[] = (payRows ?? []).map((p: any) => ({
      id: p.id,
      memberId: p.member_id,
      memberCode: memberCodeMap.get(p.member_id) ?? currentUser.displayCode,
      kind: p.kind,
      label: p.proof_note || p.kind,
      amountIdr: Number(p.amount_idr),
      proofFileName: p.proof_storage_path || "bukti_transfer.jpg",
      status: p.status,
      createdAt: new Date(p.created_at).toLocaleString("id-ID", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }),
    }));

    // 5. Pengaturan Bank
    const { data: bankRow } = await supabase
      .from("app_settings")
      .select("value")
      .eq("key", "bank_account")
      .maybeSingle();

    const bankAccount: BankAccountSetting = bankRow?.value
      ? {
          bank: bankRow.value.bank ?? "SeaBank",
          accountNumber: bankRow.value.account_number ?? "901019078685",
          accountHolder: bankRow.value.account_holder ?? "M. Gufron",
        }
      : {
          bank: "SeaBank",
          accountNumber: "901019078685",
          accountHolder: "M. Gufron",
        };

    // 6. Konsultasi
    let consQuery = supabase
      .from("ustadz_consultations")
      .select("*")
      .order("created_at", { ascending: false });
    if (!isAdmin) {
      consQuery = consQuery.eq("member_id", meRow.id);
    }
    const { data: consRows } = await consQuery;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const consultations: ConsultationBooking[] = (consRows ?? []).map((c: any) => ({
      id: c.id,
      memberCode: memberCodeMap.get(c.member_id) ?? currentUser.displayCode,
      type: c.ustadz_name?.toLowerCase().includes("admin") ? "ADMIN" : "USTADZ",
      ustadzOrAdmin: c.ustadz_name,
      scheduleLabel: new Date(c.scheduled_at).toLocaleString("id-ID"),
      topic: c.topic,
      status: c.status === "BOOKED" ? "TERJADWAL" : "MENUNGGU_RESPON",
      createdAt: new Date(c.created_at).toLocaleDateString("id-ID"),
    }));

    // 7. Khusus Admin: Seleksi 15 pertanyaan & Laporan Khitbah/Akad
    let selections: SelectionSubmission[] = [];
    let marriageReports: MarriageReport[] = [];

    if (isAdmin) {
      const { data: selRows } = await supabase
        .from("member_selection_answers")
        .select("*, members(display_code, gender, ig_follow_proof_path, social_media_username)")
        .order("created_at", { ascending: false });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      selections = (selRows ?? []).map((s: any) => ({
        memberId: s.member_id,
        memberCode: s.members?.display_code ?? "-",
        gender: s.members?.gender ?? "IKHWAN",
        igFollowProofName: s.members?.ig_follow_proof_path ?? "-",
        socialMediaUsername: s.members?.social_media_username ?? "-",
        answers: Array.isArray(s.answers) ? s.answers : [],
        reviewStatus: s.review_status,
        createdAt: new Date(s.created_at).toLocaleDateString("id-ID"),
      }));

      const { data: repRows } = await supabase
        .from("marriage_reports")
        .select("*")
        .order("created_at", { ascending: false });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      marriageReports = (repRows ?? []).map((r: any) => ({
        id: r.id,
        memberCode: memberCodeMap.get(r.member_id) ?? "-",
        partnerCode: r.partner_code ?? "-",
        statusType: r.status_type,
        plannedAkadDate: r.planned_akad_date ?? "-",
        testimonial: r.testimonial_text ?? "",
        createdAt: new Date(r.created_at).toLocaleDateString("id-ID"),
      }));
    }

    return NextResponse.json({
      configured: true,
      authenticated: true,
      currentUser,
      members,
      sessions,
      payments,
      selections,
      bankAccount,
      consultations,
      marriageReports,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Gagal memuat data.";
    return NextResponse.json(
      { configured: true, authenticated: false, error: msg },
      { status: 500 }
    );
  }
}

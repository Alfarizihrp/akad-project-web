import crypto from "crypto";
import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import {
  getSessionMemberId,
  hashPassword,
  normalizeWhatsapp,
  verifyPassword,
} from "@/lib/auth-session";

const CONTACT_REGEX =
  /(\+62|628|08)[0-9\-\s]{7,14}|@[a-zA-Z0-9_.]{3,}|wa\.me|t\.me|instagram\.com/i;

export async function POST(req: Request) {
  try {
    const memberId = await getSessionMemberId();
    if (!memberId) {
      return NextResponse.json(
        { ok: false, message: "Sesi berakhir. Silakan login kembali." },
        { status: 401 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { data: me } = await supabase
      .from("members")
      .select("*")
      .eq("id", memberId)
      .single();

    if (!me) {
      return NextResponse.json(
        { ok: false, message: "Akun tidak ditemukan." },
        { status: 401 }
      );
    }

    const isAdmin = me.role !== "MEMBER";
    const { action, payload } = await req.json();

    switch (action) {
      case "REQUEST_TAARUF": {
        if (me.tier !== "PREMIUM" || me.premium_restricted) {
          return NextResponse.json({
            ok: false,
            message:
              "Untuk saat ini member reguler belum dapat mengajukan ta'aruf. Silakan upgrade ke Member PREMIUM.",
          });
        }
        const today = new Date().toISOString().slice(0, 10);
        const currentCount =
          me.daily_request_date === today ? Number(me.daily_request_count) : 0;
        if (currentCount >= 3) {
          return NextResponse.json({
            ok: false,
            message: "Kuota pengajuan ta'aruf hari ini sudah mencapai 3×/hari.",
          });
        }

        const { data: target } = await supabase
          .from("members")
          .select("*")
          .eq("id", payload.targetMemberId)
          .single();

        if (!target) {
          return NextResponse.json({ ok: false, message: "Target tidak ditemukan." });
        }

        const ikhwan = me.gender === "IKHWAN" ? me : target;
        const akhwat = me.gender === "AKHWAT" ? me : target;
        const roomTitle = `Ta'aruf: ${ikhwan.display_code} × ${akhwat.display_code}`;
        const nearby =
          String(ikhwan.domicile_city).toLowerCase() ===
          String(akhwat.domicile_city).toLowerCase();

        const now = new Date();
        const exp = new Date(now.getTime() + 7 * 86400000);

        const { data: ses, error } = await supabase
          .from("taaruf_sessions")
          .insert({
            room_title: roomTitle,
            ikhwan_id: ikhwan.id,
            akhwat_id: akhwat.id,
            requester_id: me.id,
            status: payload.isPreTaarufNazhor
              ? "NAZHOR_REQUESTED"
              : "ACTIVE_MEDIATION",
            is_pre_taaruf_nazhor: Boolean(payload.isPreTaarufNazhor),
            nearby_domicile_flag: nearby,
            started_at: now.toISOString(),
            expires_at: exp.toISOString(),
          })
          .select("*")
          .single();

        if (error || !ses) {
          return NextResponse.json({ ok: false, message: error?.message });
        }

        await supabase.from("mediation_messages").insert({
          session_id: ses.id,
          sender_id: null,
          sender_label: "SISTEM",
          body: `Bismillah. Ruang mediasi ${roomTitle} dibuka otomatis (batas 7 hari). Seluruh komunikasi wajib melalui ruang ini didampingi Admin. Dilarang bertukar kontak pribadi di luar sistem.`,
        });

        await supabase
          .from("members")
          .update({
            daily_request_count: currentCount + 1,
            daily_request_date: today,
            availability: "SEDANG_TAARUF",
          })
          .eq("id", me.id);

        return NextResponse.json({
          ok: true,
          message: `Ruang mediasi ${roomTitle} berhasil dibuat!`,
          sessionId: ses.id,
        });
      }

      case "SEND_MESSAGE": {
        const bodyText = String(payload.body || "").trim();
        if (!bodyText) {
          return NextResponse.json({ ok: false, message: "Pesan kosong." });
        }
        if (CONTACT_REGEX.test(bodyText)) {
          return NextResponse.json({
            ok: false,
            message:
              "Diblokir oleh sistem (SOP B.2): Dilarang mengirimkan nomor HP, username media sosial, atau tautan kontak pribadi di ruang mediasi.",
          });
        }
        await supabase.from("mediation_messages").insert({
          session_id: payload.sessionId,
          sender_id: me.id,
          sender_label: me.display_code,
          category: payload.category || "Umum",
          body: bodyText,
        });
        return NextResponse.json({ ok: true });
      }

      case "REQUEST_EXTENSION": {
        const { data: ses } = await supabase
          .from("taaruf_sessions")
          .select("expires_at")
          .eq("id", payload.sessionId)
          .single();
        const base = ses?.expires_at ? new Date(ses.expires_at).getTime() : Date.now();
        await supabase
          .from("taaruf_sessions")
          .update({
            status: "EXTENSION_REQUESTED",
            expires_at: new Date(base + 3 * 86400000).toISOString(),
          })
          .eq("id", payload.sessionId);

        await supabase.from("mediation_messages").insert({
          session_id: payload.sessionId,
          sender_id: null,
          sender_label: "SISTEM",
          body: `${me.display_code} mengajukan perpanjangan waktu ta'aruf (+3 hari) sesuai SOP A.3.`,
        });
        return NextResponse.json({ ok: true, message: "Perpanjangan dicatat." });
      }

      case "CLOSE_SESSION": {
        await supabase
          .from("taaruf_sessions")
          .update({
            status: "CLOSED_ADAB",
            closing_reason: String(payload.reason || ""),
          })
          .eq("id", payload.sessionId);

        await supabase.from("mediation_messages").insert({
          session_id: payload.sessionId,
          sender_id: null,
          sender_label: "SISTEM",
          body: `Sesi ditutup dengan adab oleh ${me.displayCode ?? me.display_code}. Alasan: "${payload.reason}". Ruang kini diarsipkan.`,
        });
        return NextResponse.json({ ok: true, message: "Sesi ditutup dengan adab." });
      }

      case "SUBMIT_NAZHOR": {
        if (payload.type === "ONLINE_VC" && me.tier === "REGULER") {
          const amt = Math.max(10000, Number(payload.infaqAmount) || 10000);
          await supabase.from("payments").insert({
            member_id: me.id,
            kind: "INFAQ_NAZHOR_ONLINE",
            amount_idr: amt,
            proof_storage_path: `bukti_infaq_nazhor_${me.member_number}.jpg`,
            proof_note: "Infaq Fasilitasi Nazhor Online (Reguler)",
            status: "PENDING_VERIFICATION",
          });
        }
        await supabase
          .from("taaruf_sessions")
          .update({ status: "NAZHOR_REQUESTED" })
          .eq("id", payload.sessionId);

        await supabase.from("mediation_messages").insert({
          session_id: payload.sessionId,
          sender_id: null,
          sender_label: "SISTEM",
          body:
            payload.type === "OFFLINE_RUMAH_AKHWAT"
              ? "Kedua pihak sepakat Nazhor Offline di rumah Akhwat bersama Wali (SOP A.1 & A.4)."
              : "Pengajuan Fasilitasi Nazhor Online (VC bersama Wali & Admin) telah diteruskan ke Admin.",
        });
        return NextResponse.json({ ok: true, message: "Pengajuan Nazhor dicatat." });
      }

      case "SUBMIT_MARRIAGE_REPORT": {
        await supabase.from("marriage_reports").insert({
          session_id: payload.sessionId || null,
          member_id: me.id,
          partner_code: payload.partnerCode || "-",
          status_type: payload.statusType || "KHITBAH",
          planned_akad_date: payload.plannedAkadDate || null,
          testimonial_text: payload.testimonial || "",
        });
        await supabase
          .from("members")
          .update({ availability: "KHITBAH_MENIKAH" })
          .eq("id", me.id);
        if (payload.sessionId) {
          await supabase
            .from("taaruf_sessions")
            .update({ status: "KHITBAH" })
            .eq("id", payload.sessionId);
        }
        return NextResponse.json({ ok: true, message: "Laporan Khitbah/Akad diterima." });
      }

      case "SUBMIT_PAYMENT": {
        await supabase.from("payments").insert({
          member_id: me.id,
          kind: payload.kind,
          amount_idr: Number(payload.amountIdr),
          proof_storage_path: payload.proofFileName || "bukti_transfer.jpg",
          proof_note: payload.label || payload.kind,
          status: "PENDING_VERIFICATION",
        });
        return NextResponse.json({
          ok: true,
          message: "Bukti transfer dikirim! Menunggu verifikasi Admin.",
        });
      }

      case "CHANGE_PASSWORD": {
        const oldPass = String(payload.currentPassword || "");
        const newPass = String(payload.newPassword || "");
        if (!oldPass || !newPass) {
          return NextResponse.json({
            ok: false,
            message: "Mohon isi kata sandi lama dan kata sandi baru.",
          });
        }
        if (newPass.length < 6) {
          return NextResponse.json({
            ok: false,
            message: "Kata sandi baru minimal 6 karakter.",
          });
        }
        if (!me.password_hash || !verifyPassword(oldPass, me.password_hash)) {
          return NextResponse.json(
            { ok: false, message: "Kata sandi lama tidak sesuai." },
            { status: 400 }
          );
        }
        await supabase
          .from("members")
          .update({
            password_hash: hashPassword(newPass),
            updated_at: new Date().toISOString(),
          })
          .eq("id", me.id);
        return NextResponse.json({
          ok: true,
          message: "Alhamdulillah, kata sandi berhasil diperbarui!",
        });
      }

      case "BOOK_CONSULTATION": {
        await supabase.from("ustadz_consultations").insert({
          member_id: me.id,
          ustadz_name: payload.ustadzOrAdmin,
          scheduled_at: new Date().toISOString(),
          topic: `${payload.scheduleLabel} — ${payload.topic}`,
          status: "BOOKED",
        });
        return NextResponse.json({ ok: true, message: "Konsultasi terjadwal." });
      }

      // ================= ADMIN ONLY ACTIONS =================
      case "VERIFY_PAYMENT": {
        if (!isAdmin) return NextResponse.json({ ok: false, message: "Khusus Admin." }, { status: 403 });
        const { data: pay } = await supabase
          .from("payments")
          .select("*")
          .eq("id", payload.paymentId)
          .single();
        if (!pay) return NextResponse.json({ ok: false, message: "Pembayaran tidak ditemukan." });

        await supabase
          .from("payments")
          .update({
            status: payload.approve ? "APPROVED" : "REJECTED",
            verified_by: me.id,
            verified_at: new Date().toISOString(),
          })
          .eq("id", pay.id);

        if (payload.approve && String(pay.kind).startsWith("PREMIUM_")) {
          const daysMap: Record<string, number> = {
            PREMIUM_1W: 7,
            PREMIUM_1M: 30,
            PREMIUM_6M: 180,
            PREMIUM_1Y: 365,
          };
          const days = daysMap[pay.kind] ?? 30;
          await supabase
            .from("members")
            .update({
              tier: "PREMIUM",
              premium_expires_at: new Date(Date.now() + days * 86400000).toISOString(),
              premium_restricted: false,
            })
            .eq("id", pay.member_id);
        }
        return NextResponse.json({ ok: true, message: "Verifikasi pembayaran disimpan." });
      }

      case "REVIEW_SELECTION": {
        if (!isAdmin) return NextResponse.json({ ok: false, message: "Khusus Admin." }, { status: 403 });
        await supabase
          .from("member_selection_answers")
          .update({
            review_status: payload.approve ? "APPROVED" : "REJECTED",
            reviewed_by: me.id,
          })
          .eq("member_id", payload.memberId);
        await supabase
          .from("members")
          .update({
            is_verified: Boolean(payload.approve),
            claim_status: payload.approve ? "ACTIVE" : "SUSPENDED",
          })
          .eq("id", payload.memberId);
        return NextResponse.json({ ok: true, message: "Hasil seleksi diperbarui." });
      }

      case "RECORD_VIOLATION": {
        if (!isAdmin) return NextResponse.json({ ok: false, message: "Khusus Admin." }, { status: 403 });
        const { data: target } = await supabase
          .from("members")
          .select("violation_count, whatsapp_number")
          .eq("id", payload.memberId)
          .single();
        const nextCount = Number(target?.violation_count ?? 0) + 1;
        const kicked = nextCount >= 3;
        await supabase
          .from("members")
          .update({
            violation_count: nextCount,
            claim_status: kicked ? "BLACKLISTED" : "ACTIVE",
            availability: kicked ? "JEDA" : "TERSEDIA",
          })
          .eq("id", payload.memberId);
        if (kicked && target?.whatsapp_number) {
          const waHash = crypto
            .createHash("sha256")
            .update(target.whatsapp_number)
            .digest("hex");
          await supabase.from("blacklist_hashes").insert({
            whatsapp_sha256: waHash,
            reason_internal: "Mencapai 3× pelanggaran aturan Akad Project.",
            created_by: me.id,
          });
        }
        return NextResponse.json({ ok: true, message: `Pelanggaran ke-${nextCount}/3 dicatat.` });
      }

      case "BLACKLIST_INTERNAL": {
        if (!isAdmin) return NextResponse.json({ ok: false, message: "Khusus Admin." }, { status: 403 });
        const { data: target } = await supabase
          .from("members")
          .select("whatsapp_number")
          .eq("id", payload.memberId)
          .single();
        await supabase
          .from("members")
          .update({ claim_status: "BLACKLISTED", availability: "JEDA" })
          .eq("id", payload.memberId);
        if (target?.whatsapp_number) {
          const waHash = crypto
            .createHash("sha256")
            .update(target.whatsapp_number)
            .digest("hex");
          await supabase.from("blacklist_hashes").insert({
            whatsapp_sha256: waHash,
            reason_internal: "Blacklist internal oleh Admin (SOP B.3).",
            created_by: me.id,
          });
        }
        return NextResponse.json({
          ok: true,
          message: "Blacklist internal tersimpan (tanpa menyebar CV).",
        });
      }

      case "CREATE_ADMIN": {
        if (me.role !== "SUPER_ADMIN") {
          return NextResponse.json(
            { ok: false, message: "Hanya Super Admin yang dapat menambah admin baru." },
            { status: 403 }
          );
        }
        const wa = normalizeWhatsapp(String(payload.whatsapp || ""));
        const pass = String(payload.password || "");
        const role =
          payload.role === "ADMIN_AKHWAT" ||
          payload.role === "ADMIN_IKHWAN" ||
          payload.role === "SUPER_ADMIN"
            ? payload.role
            : "ADMIN_IKHWAN";
        const gender = role === "ADMIN_AKHWAT" ? "AKHWAT" : "IKHWAN";

        if (wa.length < 10) {
          return NextResponse.json({
            ok: false,
            message: "Nomor WhatsApp admin tidak valid.",
          });
        }
        if (pass.length < 6) {
          return NextResponse.json({
            ok: false,
            message: "Kata sandi admin minimal 6 karakter.",
          });
        }

        const { data: dupWa } = await supabase
          .from("members")
          .select("id")
          .eq("whatsapp_number", wa)
          .maybeSingle();
        if (dupWa) {
          return NextResponse.json({
            ok: false,
            message: "Nomor WhatsApp tersebut sudah terdaftar di sistem.",
          });
        }

        const customNum = payload.memberNumber
          ? Number(String(payload.memberNumber).replace(/\D/g, ""))
          : null;

        // Auto-generate kode unik staff berurutan (SA-02, MSF-01, MSH-01, ADM-01)
        const prefix =
          payload.staffPrefix &&
          ["SA", "MSF", "MSH", "ADM"].includes(String(payload.staffPrefix))
            ? String(payload.staffPrefix)
            : role === "SUPER_ADMIN"
              ? "SA"
              : role === "ADMIN_AKHWAT"
                ? "MSH"
                : "MSF";

        const { data: existingCodes } = await supabase
          .from("members")
          .select("staff_code")
          .ilike("staff_code", `${prefix}-%`);

        let maxSeq = 0;
        for (const row of existingCodes ?? []) {
          const match = String(row.staff_code || "").match(/-(\d+)$/);
          if (match) {
            maxSeq = Math.max(maxSeq, Number(match[1]));
          }
        }
        const generatedStaffCode = `${prefix}-${String(maxSeq + 1).padStart(2, "0")}`;

        const insertAdmin: Record<string, unknown> = {
          staff_code: generatedStaffCode,
          gender,
          role,
          full_name: String(payload.fullName || "Admin Akad Project"),
          whatsapp_number: wa,
          password_hash: hashPassword(pass),
          claim_status: "ACTIVE",
          is_verified: true,
          tier: "PREMIUM",
          availability: "JEDA",
          joined_this_week: false,
          age: 30,
          domicile_city: "Indonesia",
          domicile_province: "Indonesia",
          marital_status: "Tim Pengelola",
          education: "-",
          occupation_sector: "Tim Admin & Musyrif Akad Project",
          manhaj_summary: "Tim Pengelola @akadprojectid",
          partner_criteria: "-",
        };
        if (customNum && customNum > 0) {
          insertAdmin.member_number = customNum;
        }

        const { data: created, error } = await supabase
          .from("members")
          .insert(insertAdmin)
          .select("display_code, staff_code, role")
          .single();

        if (error || !created) {
          return NextResponse.json({
            ok: false,
            message: error?.message || "Gagal membuat akun admin.",
          });
        }

        return NextResponse.json({
          ok: true,
          message: `Berhasil dibuat! Kode Login Unik: ${created.staff_code} (${created.role}).`,
        });
      }

      case "UPDATE_USER_ROLE": {
        if (me.role !== "SUPER_ADMIN") {
          return NextResponse.json(
            { ok: false, message: "Hanya Super Admin yang dapat mengubah peran." },
            { status: 403 }
          );
        }
        if (payload.memberId === me.id) {
          return NextResponse.json({
            ok: false,
            message: "Anda tidak dapat mengubah peran akun sendiri.",
          });
        }
        const nextRole = payload.role;
        if (
          !["MEMBER", "ADMIN_IKHWAN", "ADMIN_AKHWAT", "SUPER_ADMIN"].includes(
            nextRole
          )
        ) {
          return NextResponse.json({ ok: false, message: "Peran tidak valid." });
        }
        await supabase
          .from("members")
          .update({
            role: nextRole,
            is_verified: true,
            availability: nextRole === "MEMBER" ? "TERSEDIA" : "JEDA",
          })
          .eq("id", payload.memberId);
        return NextResponse.json({
          ok: true,
          message: `Peran berhasil diperbarui menjadi ${nextRole}.`,
        });
      }

      case "UPDATE_BANK": {
        if (!isAdmin) return NextResponse.json({ ok: false, message: "Khusus Admin." }, { status: 403 });
        await supabase.from("app_settings").upsert({
          key: "bank_account",
          value: {
            bank: payload.bank,
            account_number: payload.accountNumber,
            account_holder: payload.accountHolder,
          },
          updated_at: new Date().toISOString(),
        });
        return NextResponse.json({ ok: true, message: "Rekening tujuan diperbarui." });
      }

      case "IMPORT_LEGACY_CSV": {
        if (!isAdmin) return NextResponse.json({ ok: false, message: "Khusus Admin." }, { status: 403 });
        const rows = Array.isArray(payload.rows) ? payload.rows : [];
        let inserted = 0;
        for (const r of rows) {
          const num = Number(r.memberNumber);
          const wa = normalizeWhatsapp(String(r.whatsapp || ""));
          if (!num || wa.length < 10) continue;
          const { error } = await supabase.from("members").insert({
            member_number: num,
            gender: r.gender === "AKHWAT" ? "AKHWAT" : "IKHWAN",
            role: "MEMBER",
            full_name: String(r.fullName || `Member ${num}`),
            whatsapp_number: wa,
            claim_status: "UNCLAIMED",
            is_verified: true,
            tier: r.tier === "PREMIUM" ? "PREMIUM" : "REGULER",
            availability: "TERSEDIA",
            age: Number(r.age) || 25,
            domicile_city: String(r.domicileCity || "-"),
            domicile_province: "Indonesia",
            marital_status: r.gender === "AKHWAT" ? "Gadis" : "Lajang",
            education: "-",
            occupation_sector: "-",
            manhaj_summary: "Member migrasi terverifikasi AP.",
            partner_criteria: "-",
          });
          if (!error) inserted++;
        }
        return NextResponse.json({
          ok: true,
          message: `${inserted} member lama berhasil diimpor ke Supabase.`,
          inserted,
        });
      }

      default:
        return NextResponse.json({ ok: false, message: "Aksi tidak dikenal." }, { status: 400 });
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Terjadi kesalahan server.";
    return NextResponse.json({ ok: false, message: msg }, { status: 500 });
  }
}

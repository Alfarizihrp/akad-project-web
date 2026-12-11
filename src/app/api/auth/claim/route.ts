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
    const limit = checkRateLimit(`claim:${ip}`, 5, 15 * 60 * 1000);
    if (!limit.allowed) {
      const mins = Math.ceil(limit.retryAfterSec / 60);
      return NextResponse.json(
        {
          ok: false,
          message: `Terlalu banyak percobaan aktivasi. Silakan coba lagi dalam ${mins} menit.`,
        },
        { status: 429 }
      );
    }

    const { memberNumber, whatsapp, password } = await req.json();
    const num = Number(String(memberNumber || "").replace(/\D/g, ""));
    const wa = normalizeWhatsapp(String(whatsapp || ""));
    const pass = String(password || "");

    if (!num || wa.length < 10) {
      return NextResponse.json(
        { ok: false, message: "No. ID dan nomor WhatsApp wajib diisi." },
        { status: 400 }
      );
    }
    if (pass.length < 6) {
      return NextResponse.json(
        { ok: false, message: "Kata sandi baru minimal 6 karakter." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { data: found } = await supabase
      .from("members")
      .select("*")
      .eq("member_number", num)
      .eq("whatsapp_number", wa)
      .maybeSingle();

    if (!found) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "No. ID dan nomor WhatsApp tidak cocok dengan data migrasi. Jika belum diimpor Admin, silakan gunakan tab Daftar Baru dan isi No. ID lama Anda.",
        },
        { status: 404 }
      );
    }

    const { data: updated, error } = await supabase
      .from("members")
      .update({
        password_hash: hashPassword(pass),
        claim_status: "ACTIVE",
        updated_at: new Date().toISOString(),
      })
      .eq("id", found.id)
      .select("*")
      .single();

    if (error || !updated) {
      return NextResponse.json(
        { ok: false, message: error?.message || "Gagal mengaktivasi akun." },
        { status: 500 }
      );
    }

    await setSessionCookie(updated.id);

    return NextResponse.json({
      ok: true,
      message: `Akun ${updated.display_code} berhasil diaktivasi.`,
      member: mapMemberRow(updated, true),
    });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Terjadi kesalahan server.";
    return NextResponse.json({ ok: false, message: msg }, { status: 500 });
  }
}

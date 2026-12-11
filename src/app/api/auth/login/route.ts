import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import {
  hashPassword,
  normalizeWhatsapp,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth-session";
import { mapMemberRow } from "@/lib/mappers";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const limit = checkRateLimit(`login:${ip}`, 5, 15 * 60 * 1000);
    if (!limit.allowed) {
      const mins = Math.ceil(limit.retryAfterSec / 60);
      return NextResponse.json(
        {
          ok: false,
          message: `Terlalu banyak percobaan login. Silakan coba lagi dalam ${mins} menit.`,
        },
        { status: 429 }
      );
    }

    const { identifier, password } = await req.json();
    const raw = String(identifier || "").trim();
    const pass = String(password || "");
    if (!raw || !pass) {
      return NextResponse.json(
        { ok: false, message: "Mohon isi No. ID / Nomor WA dan kata sandi." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const digitsOnly = raw.replace(/\D/g, "");
    const normalizedWa = normalizeWhatsapp(raw);

    let member = null;

    // 0. Cari berdasarkan Kode Unik Staff (misal: SA-01, MSF-01, MSH-01, ADM-01)
    if (/^[a-zA-Z]{2,5}-\d{1,4}$/.test(raw)) {
      const { data } = await supabase
        .from("members")
        .select("*")
        .ilike("staff_code", raw)
        .maybeSingle();
      member = data;
    }

    // 1. Cari berdasarkan nomor WA jika panjang >= 10 digit
    if (!member && normalizedWa.length >= 10) {
      const { data } = await supabase
        .from("members")
        .select("*")
        .eq("whatsapp_number", normalizedWa)
        .maybeSingle();
      member = data;
    }

    // 2. Jika belum ketemu, cari berdasarkan member_number (misal "1343" atau "I 1343")
    if (!member && digitsOnly.length > 0 && digitsOnly.length <= 9) {
      const { data } = await supabase
        .from("members")
        .select("*")
        .eq("member_number", Number(digitsOnly))
        .maybeSingle();
      member = data;
    }

    if (!member) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "Akun tidak ditemukan di database. Pastikan No. ID atau nomor WA sudah terdaftar.",
        },
        { status: 401 }
      );
    }

    if (member.claim_status === "BLACKLISTED") {
      return NextResponse.json(
        { ok: false, message: "Keanggotaan akun ini telah dinonaktifkan." },
        { status: 403 }
      );
    }

    if (member.claim_status === "UNCLAIMED" || !member.password_hash) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "No. ID ini belum diaktivasi. Silakan gunakan tab 'Aktivasi No. ID Lama' untuk membuat kata sandi.",
        },
        { status: 403 }
      );
    }

    if (!verifyPassword(pass, member.password_hash)) {
      return NextResponse.json(
        { ok: false, message: "Kata sandi salah." },
        { status: 401 }
      );
    }

    // Auto-upgrade hash awal dari SQL (sha256) ke salted scrypt pada login pertama
    if (String(member.password_hash).startsWith("sha256:")) {
      await supabase
        .from("members")
        .update({ password_hash: hashPassword(pass) })
        .eq("id", member.id);
    }

    await setSessionCookie(member.id);

    return NextResponse.json({
      ok: true,
      member: mapMemberRow(member, true),
      isAdmin: member.role !== "MEMBER",
    });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Terjadi kesalahan saat masuk.";
    return NextResponse.json({ ok: false, message: msg }, { status: 500 });
  }
}

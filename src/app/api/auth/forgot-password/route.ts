import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { hashPassword, normalizeWhatsapp } from "@/lib/auth-session";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const limit = checkRateLimit(`forgot:${ip}`, 5, 15 * 60 * 1000);
    if (!limit.allowed) {
      const mins = Math.ceil(limit.retryAfterSec / 60);
      return NextResponse.json(
        {
          ok: false,
          message: `Terlalu banyak percobaan reset sandi. Coba lagi dalam ${mins} menit.`,
        },
        { status: 429 }
      );
    }

    const { identifier, whatsapp, newPassword } = await req.json();
    const rawId = String(identifier || "").trim();
    const wa = normalizeWhatsapp(String(whatsapp || ""));
    const pass = String(newPassword || "");

    if (!rawId || wa.length < 10) {
      return NextResponse.json(
        {
          ok: false,
          message: "Mohon isi No. ID / Kode Staff dan Nomor WhatsApp terdaftar.",
        },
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
    let found = null;

    if (/^[a-zA-Z]{2,5}-\d{1,4}$/.test(rawId)) {
      const { data } = await supabase
        .from("members")
        .select("id, claim_status")
        .ilike("staff_code", rawId)
        .eq("whatsapp_number", wa)
        .maybeSingle();
      found = data;
    } else {
      const num = Number(rawId.replace(/\D/g, ""));
      if (num > 0) {
        const { data } = await supabase
          .from("members")
          .select("id, claim_status")
          .eq("member_number", num)
          .eq("whatsapp_number", wa)
          .maybeSingle();
        found = data;
      }
    }

    if (!found || found.claim_status === "BLACKLISTED") {
      return NextResponse.json(
        {
          ok: false,
          message:
            "No. ID / Kode Staff dan Nomor WhatsApp tidak cocok. Jika nomor WA sudah berubah, silakan hubungi Admin Akad Project.",
        },
        { status: 404 }
      );
    }

    const { error } = await supabase
      .from("members")
      .update({
        password_hash: hashPassword(pass),
        claim_status: "ACTIVE",
        updated_at: new Date().toISOString(),
      })
      .eq("id", found.id);

    if (error) {
      return NextResponse.json(
        { ok: false, message: "Gagal memperbarui kata sandi." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      message:
        "Alhamdulillah, kata sandi berhasil diatur ulang! Silakan masuk dengan kata sandi baru.",
    });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Terjadi kesalahan server.";
    return NextResponse.json({ ok: false, message: msg }, { status: 500 });
  }
}

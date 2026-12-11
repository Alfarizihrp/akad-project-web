"use client";

import Link from "next/link";
import { Lock, ShieldAlert, KeyRound } from "lucide-react";
import { useAkad } from "@/context/AkadContext";

export function AuthGuard({
  children,
  requireAdmin = false,
}: {
  children: React.ReactNode;
  requireAdmin?: boolean;
}) {
  const { isAuthenticated, currentUser } = useAkad();

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md py-12">
        <div className="space-y-5 rounded-3xl border border-[#e6dff0] bg-white p-8 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-50 text-[#5b3e82]">
            <Lock className="h-7 w-7" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-stone-900">
              Akses Khusus Member Terverifikasi
            </h1>
            <p className="text-xs leading-relaxed text-stone-600">
              Demi menjaga amanah dan privasi data peserta{" "}
              <strong>@akadprojectid</strong>, halaman ini hanya dapat diakses
              setelah Anda masuk menggunakan akun resmi.
            </p>
          </div>
          <div className="flex flex-col gap-2.5 pt-2">
            <Link
              href="/auth"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5b3e82] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#482f69]"
            >
              <KeyRound className="h-4 w-4" />
              Masuk / Aktivasi No. ID
            </Link>
            <Link
              href="/"
              className="rounded-xl border border-[#e6dff0] px-5 py-2.5 text-xs font-semibold text-stone-600 transition hover:bg-purple-50"
            >
              Kembali ke Halaman Utama
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (requireAdmin && currentUser.role === "MEMBER") {
    return (
      <div className="mx-auto max-w-md py-12">
        <div className="space-y-4 rounded-3xl border border-red-200 bg-white p-8 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-700">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="text-lg font-bold text-stone-900">
            Khusus Admin & Musyrif Akad Project
          </h1>
          <p className="text-xs text-stone-600">
            Akun <strong>{currentUser.displayCode}</strong> tidak memiliki hak
            akses ke portal operasional Admin.
          </p>
          <Link
            href="/katalog"
            className="inline-block rounded-xl bg-[#5b3e82] px-5 py-2.5 text-xs font-semibold text-white"
          >
            Kembali ke Katalog
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

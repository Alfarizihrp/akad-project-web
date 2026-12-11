"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Users,
  MessageSquareLock,
  Crown,
  LayoutDashboard,
  LogOut,
  LogIn,
  UserPlus,
  CheckCircle2,
  Home,
  KeyRound,
} from "lucide-react";
import { useAkad } from "@/context/AkadContext";
import { ChangePasswordModal } from "@/components/ChangePasswordModal";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, currentUser, logout, toast } = useAkad();
  const [showChangePass, setShowChangePass] = useState(false);

  const isAdmin = currentUser.role !== "MEMBER";

  const navLinks = isAdmin
    ? [
        { href: "/admin", label: "Dashboard Admin", icon: LayoutDashboard },
        { href: "/katalog", label: "Katalog", icon: Users },
        { href: "/mediasi", label: "Pantau Mediasi", icon: MessageSquareLock },
      ]
    : [
        { href: "/", label: "Beranda", icon: Home },
        { href: "/katalog", label: "Katalog", icon: Users },
        { href: "/mediasi", label: "Ruang Mediasi", icon: MessageSquareLock },
        { href: "/membership", label: "Premium & Bayar", icon: Crown },
      ];

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#e6dff0] bg-[#faf8fc]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/akad-logo.jpg"
              alt="Logo Akad Project"
              className="h-10 w-10 rounded-full border border-[#d6c8e8] object-cover shadow-xs"
            />
            <div>
              <div className="text-sm font-bold tracking-tight text-[#2d1e42]">
                Akad Project
              </div>
              <div className="text-[11px] font-medium text-[#6f5d87]">
                @akadprojectid • Manhaj Salaf
              </div>
            </div>
          </Link>

          {!isAuthenticated ? (
            /* Sebelum Login: Header Privat — Tanpa bocoran menu internal */
            <div className="flex items-center gap-2">
              <Link
                href="/auth?tab=login"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#e6dff0] bg-white px-3.5 py-2 text-xs font-semibold text-[#5b3e82] transition hover:bg-purple-50"
              >
                <LogIn className="h-3.5 w-3.5" />
                Masuk
              </Link>
              <Link
                href="/auth?tab=register"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#5b3e82] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#482f69]"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Daftar Member
              </Link>
            </div>
          ) : (
            /* Setelah Login: Menu sesuai peran (Member tidak pernah melihat menu Admin) */
            <>
              <nav className="flex items-center gap-1 overflow-x-auto">
                {navLinks.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "bg-[#5b3e82] text-white shadow-xs"
                          : "text-stone-700 hover:bg-[#ede7f6] hover:text-[#482f69]"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="flex items-center gap-2">
                <div className="rounded-xl border border-[#e6dff0] bg-white px-3 py-1.5 text-xs font-bold text-[#5b3e82]">
                  {currentUser.staffCode || currentUser.displayCode}
                  {!isAdmin && (
                    <span className="ml-1.5 rounded bg-purple-100 px-1.5 py-0.5 text-[10px] font-semibold text-[#482f69]">
                      {currentUser.tier}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setShowChangePass(true)}
                  title="Ganti Kata Sandi"
                  className="inline-flex items-center gap-1 rounded-xl border border-[#e6dff0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#5b3e82] transition hover:bg-purple-50"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Ganti Sandi</span>
                </button>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-600 transition hover:bg-red-50 hover:text-red-700"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Keluar
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      {showChangePass && (
        <ChangePasswordModal onClose={() => setShowChangePass(false)} />
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex max-w-md items-center gap-2.5 rounded-xl border border-purple-200/20 bg-[#5b3e82] px-4 py-3 text-sm font-medium text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-purple-200" />
          <span>{toast}</span>
        </div>
      )}
    </>
  );
}

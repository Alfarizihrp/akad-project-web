"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Users,
  MessageSquareLock,
  Crown,
  LayoutDashboard,
  KeyRound,
  CheckCircle2,
} from "lucide-react";
import { useAkad } from "@/context/AkadContext";

const NAV_LINKS = [
  { href: "/katalog", label: "Katalog", icon: Users },
  { href: "/mediasi", label: "Ruang Mediasi", icon: MessageSquareLock },
  { href: "/membership", label: "Premium & Bayar", icon: Crown },
  { href: "/auth", label: "Login / Daftar", icon: KeyRound },
  { href: "/admin", label: "Admin AP", icon: LayoutDashboard },
];

export function Navbar() {
  const pathname = usePathname();
  const { currentUser, switchUserById, toast } = useAkad();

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

          <nav className="flex items-center gap-1 overflow-x-auto">
            {NAV_LINKS.map((item) => {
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

          {/* Demo Switch Role untuk pengujian cepat semua persona */}
          <div className="flex items-center gap-2 rounded-xl border border-[#e6dff0] bg-white px-2.5 py-1.5 text-xs shadow-xs">
            <span className="hidden text-[11px] font-medium text-stone-500 sm:inline">
              Simulasi Akun:
            </span>
            <select
              aria-label="Simulasi Akun"
              value={currentUser.id}
              onChange={(e) => switchUserById(e.target.value)}
              className="rounded bg-transparent font-semibold text-[#5b3e82] outline-none"
            >
              <option value="mem-1343">I 1343 (Ikhwan • PREMIUM)</option>
              <option value="mem-1402">I 1402 (Ikhwan • REGULER)</option>
              <option value="mem-1752">A 1752 (Akhwat • REGULER)</option>
              <option value="mem-1789">A 1789 (Akhwat • PREMIUM)</option>
              <option value="admin-ap">ADMIN AP (Musyrif / Pengelola)</option>
            </select>
          </div>
        </div>
      </header>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex max-w-md items-center gap-2.5 rounded-xl border border-purple-200/20 bg-[#5b3e82] px-4 py-3 text-sm font-medium text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-purple-200" />
          <span>{toast}</span>
        </div>
      )}
    </>
  );
}

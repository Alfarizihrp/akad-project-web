import type { Metadata } from "next";
import "./globals.css";
import { AkadProvider } from "@/context/AkadContext";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Akad Project — Platform Ta'aruf Manhaj Salaf (@akadprojectid)",
  description:
    "Wadah web resmi ta'aruf berbasis Manhaj Salaf untuk ekosistem Instagram @akadprojectid. Zero-khalwat, privasi berlapis, dan didampingi Admin & Wali.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen antialiased selection:bg-[#5b3e82] selection:text-white">
        <AkadProvider>
          <Navbar />
          <main className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-6">
            {children}
          </main>
        </AkadProvider>
      </body>
    </html>
  );
}

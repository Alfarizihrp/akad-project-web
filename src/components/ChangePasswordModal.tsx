"use client";

import { useState } from "react";
import { KeyRound, X, AlertCircle } from "lucide-react";
import { useAkad } from "@/context/AkadContext";
import { PasswordInput } from "@/components/PasswordInput";

export function ChangePasswordModal({ onClose }: { onClose: () => void }) {
  const { changePassword, currentUser } = useAkad();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 6) {
      setError("Kata sandi baru minimal 6 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Konfirmasi kata sandi baru tidak cocok.");
      return;
    }
    setSaving(true);
    const res = await changePassword(currentPassword, newPassword);
    setSaving(false);
    if (!res.ok) {
      setError(res.message || "Gagal mengganti kata sandi.");
      return;
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-4 rounded-3xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2 text-sm font-bold text-stone-900">
            <KeyRound className="h-4 w-4 text-[#5b3e82]" />
            Ganti Kata Sandi ({currentUser.staffCode || currentUser.displayCode})
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="mb-1 block font-semibold text-stone-700">
              Kata Sandi Lama
            </label>
            <PasswordInput
              required
              value={currentPassword}
              onChange={setCurrentPassword}
              placeholder="Masukkan kata sandi saat ini"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-stone-700">
              Kata Sandi Baru (Min. 6 karakter)
            </label>
            <PasswordInput
              required
              minLength={6}
              value={newPassword}
              onChange={setNewPassword}
              placeholder="Buat kata sandi baru"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-stone-700">
              Ulangi Kata Sandi Baru
            </label>
            <PasswordInput
              required
              minLength={6}
              value={confirmPassword}
              onChange={setConfirmPassword}
              placeholder="Ketik ulang kata sandi baru"
            />
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs font-medium text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#5b3e82] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#482f69] disabled:opacity-50"
          >
            {saving ? "Menyimpan..." : "Simpan Sandi Baru"}
          </button>
        </div>
      </form>
    </div>
  );
}

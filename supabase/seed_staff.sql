-- ============================================================================
-- Akad Project — Registrasi 1 Akun Pertama: Super Admin (SA-01)
-- Jalankan di Supabase -> SQL Editor -> New Query -> Run
--
-- PENTING: Ganti nomor WA ('628...') dan kata sandi ('AkadSuper2026!')
-- sesuai data pribadi Anda sebelum klik Run.
-- Setelah login dengan SA-01, Anda dapat menambah Musyrif (MSF-01),
-- Musyrifah (MSH-01), Admin (ADM-01), atau Super Admin (SA-02) langsung
-- dari tab "Tim Admin" di Dashboard /admin!
-- ============================================================================

ALTER TABLE public.members
  ADD COLUMN IF NOT EXISTS staff_code TEXT UNIQUE;

INSERT INTO public.members (
  member_number,
  staff_code,
  gender,
  role,
  full_name,
  whatsapp_number,
  password_hash,
  claim_status,
  is_verified,
  tier,
  availability,
  joined_this_week,
  age,
  domicile_city,
  domicile_province,
  marital_status,
  education,
  occupation_sector,
  manhaj_summary,
  partner_criteria
)
VALUES (
  1343,
  'SA-01',
  'IKHWAN',
  'SUPER_ADMIN',
  'Super Admin Akad Project',
  '6281100001343', -- GANTI dengan nomor WA pribadi Anda (format 628...)
  'sha256:' || encode(digest('AkadSuper2026!', 'sha256'), 'hex'),
  'ACTIVE',
  TRUE,
  'PREMIUM',
  'JEDA',
  FALSE,
  25,
  'Bekasi',
  'Jawa Barat',
  'Tim Pengelola',
  '-',
  'Super Admin Akad Project',
  'Pengelola @akadprojectid',
  '-'
)
ON CONFLICT (staff_code) DO NOTHING;

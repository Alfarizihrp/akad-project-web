-- ============================================================================
-- Akad Project — Registrasi Cepat Tim Pengelola (Kode Unik Staff)
-- Jalankan di Supabase -> SQL Editor -> New Query -> Run
--
-- KODE UNIK LOGIN YANG TERSEDIA:
--   1. SA-01   -> Super Admin (Akses Penuh, ID 1343)
--   2. MSF-01  -> Musyrif / Admin Ikhwan (ID 101)
--   3. MSH-01  -> Musyrifah / Admin Akhwat (ID 102)
--   4. ADM-01  -> Admin Operasional (ID 103)
--
-- PENTING: Sebelum klik Run, ganti nomor WA dan kata sandi ('GantiPass...')
-- di bawah sesuai data tim Anda. Hash sha256 otomatis di-upgrade ke scrypt
-- saat pertama kali login!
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
VALUES
  (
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
  ),
  (
    101,
    'MSF-01',
    'IKHWAN',
    'ADMIN_IKHWAN',
    'Musyrif Ikhwan AP',
    '6281100000101', -- GANTI dengan nomor WA Musyrif
    'sha256:' || encode(digest('AkadMusyrif2026!', 'sha256'), 'hex'),
    'ACTIVE',
    TRUE,
    'PREMIUM',
    'JEDA',
    FALSE,
    30,
    'Indonesia',
    'Indonesia',
    'Tim Pengelola',
    '-',
    'Musyrif Ikhwan Akad Project',
    'Tim Mediasi Ikhwan @akadprojectid',
    '-'
  ),
  (
    102,
    'MSH-01',
    'AKHWAT',
    'ADMIN_AKHWAT',
    'Musyrifah Akhwat AP',
    '6281100000102', -- GANTI dengan nomor WA Musyrifah
    'sha256:' || encode(digest('AkadMusyrifah2026!', 'sha256'), 'hex'),
    'ACTIVE',
    TRUE,
    'PREMIUM',
    'JEDA',
    FALSE,
    28,
    'Indonesia',
    'Indonesia',
    'Tim Pengelola',
    '-',
    'Musyrifah Akhwat Akad Project',
    'Tim Mediasi Akhwat @akadprojectid',
    '-'
  ),
  (
    103,
    'ADM-01',
    'IKHWAN',
    'ADMIN_IKHWAN',
    'Admin Operasional AP',
    '6281100000103', -- GANTI dengan nomor WA Admin
    'sha256:' || encode(digest('AkadAdmin2026!', 'sha256'), 'hex'),
    'ACTIVE',
    TRUE,
    'PREMIUM',
    'JEDA',
    FALSE,
    27,
    'Indonesia',
    'Indonesia',
    'Tim Pengelola',
    '-',
    'Admin Operasional Akad Project',
    'Tim Operasional @akadprojectid',
    '-'
  )
ON CONFLICT (staff_code) DO NOTHING;

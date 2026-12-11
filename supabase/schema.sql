-- ============================================================================
-- Akad Project (@akadprojectid) — PostgreSQL / Supabase Production Schema
-- Mendukung: Dual-ID (Legacy ID 1343 -> I 1343 / A 1752), Strict Gender Isolation,
-- Reguler vs Premium, Ruang Mediasi 7 Hari, Infaq Nazhor Online, & Blacklist Internal
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enums
CREATE TYPE gender_type AS ENUM ('IKHWAN', 'AKHWAT');
CREATE TYPE user_role AS ENUM ('MEMBER', 'ADMIN_IKHWAN', 'ADMIN_AKHWAT', 'SUPER_ADMIN');
CREATE TYPE membership_tier AS ENUM ('REGULER', 'PREMIUM');
CREATE TYPE availability_status AS ENUM (
  'TERSEDIA',
  'SEDANG_TAARUF',
  'TAHAP_NAZHOR',
  'KHITBAH_MENIKAH',
  'JEDA'
);
CREATE TYPE account_claim_status AS ENUM ('UNCLAIMED', 'ACTIVE', 'SUSPENDED', 'BLACKLISTED');
CREATE TYPE marriage_track AS ENUM ('MONOGAMI', 'POLIGAMI_SIAP', 'POLIGAMI_PENGAJU');
CREATE TYPE taaruf_status AS ENUM (
  'PENDING',
  'ACTIVE_MEDIATION',
  'EXTENSION_REQUESTED',
  'NAZHOR_REQUESTED',
  'NAZHOR_SCHEDULED',
  'KHITBAH',
  'CLOSED_ADAB',
  'EXPIRED'
);
CREATE TYPE payment_kind AS ENUM (
  'PREMIUM_1W',
  'PREMIUM_1M',
  'PREMIUM_6M',
  'PREMIUM_1Y',
  'POSTING_CV_IG',
  'INFAQ_NAZHOR_ONLINE'
);
CREATE TYPE payment_status AS ENUM ('PENDING_VERIFICATION', 'APPROVED', 'REJECTED');

-- 1. Sequence untuk No. ID Member (lanjut otomatis dari MAX ID lama setelah migrasi)
CREATE SEQUENCE member_number_seq START WITH 2000 INCREMENT BY 1;

-- 2. Tabel Users & Profil
CREATE TABLE members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_number BIGINT UNIQUE NOT NULL DEFAULT nextval('member_number_seq'),
  gender gender_type NOT NULL,
  -- Format otomatis: 'I 1343' atau 'A 1752'
  display_code TEXT GENERATED ALWAYS AS (
    CASE WHEN gender = 'IKHWAN' THEN 'I ' ELSE 'A ' END || member_number::TEXT
  ) STORED,
  role user_role NOT NULL DEFAULT 'MEMBER',
  email TEXT UNIQUE,
  whatsapp_number TEXT UNIQUE NOT NULL,
  password_hash TEXT,
  claim_status account_claim_status NOT NULL DEFAULT 'ACTIVE',
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  sop_accepted_at TIMESTAMPTZ,

  -- Membership & Kuota
  tier membership_tier NOT NULL DEFAULT 'REGULER',
  premium_expires_at TIMESTAMPTZ,
  premium_restricted BOOLEAN NOT NULL DEFAULT FALSE,
  daily_request_count INT NOT NULL DEFAULT 0,
  daily_request_date DATE,

  -- Ketersediaan
  availability availability_status NOT NULL DEFAULT 'TERSEDIA',
  joined_this_week BOOLEAN NOT NULL DEFAULT TRUE,

  -- Layer 1: CV Ta'aruf 5 Bagian Resmi Akad Project
  -- 1. Data Diri
  age INT NOT NULL,
  birth_place_date TEXT,
  domicile_city TEXT NOT NULL,
  domicile_province TEXT NOT NULL,
  origin_city TEXT,
  ethnicity TEXT, -- Suku
  willing_to_relocate BOOLEAN NOT NULL DEFAULT TRUE,
  marital_status TEXT NOT NULL,
  children_count INT NOT NULL DEFAULT 0,
  marriage_track marriage_track NOT NULL DEFAULT 'MONOGAMI',
  education TEXT NOT NULL,
  occupation_sector TEXT NOT NULL,
  personality_type TEXT, -- Hasil tes kepribadian (Melankolis/Plegmatis/Sanguinis/Koleris)

  -- 2. Kondisi Fisik
  height_cm INT,
  weight_kg INT,
  physical_traits TEXT,
  is_smoker BOOLEAN NOT NULL DEFAULT FALSE,
  has_tattoo BOOLEAN NOT NULL DEFAULT FALSE,
  medical_history TEXT,

  -- 3. Ibadah & Agama
  quran_reading TEXT,
  quran_memorization TEXT,
  salaf_duration TEXT,
  manhaj_summary TEXT NOT NULL,
  asatidzah_reference TEXT,
  syari_appearance TEXT,

  -- 4. Keluarga & Sosial
  child_order TEXT, -- Misal: Anak ke-2 dari 3 bersaudara
  parents_domicile TEXT,
  family_care_experience TEXT, -- Khusus Ikhwan
  main_activities TEXT,
  marriage_vision TEXT, -- Harapan setelah menikah

  -- 5. Ta'aruf & Pernikahan
  partner_criteria TEXT NOT NULL,
  accepts_widower BOOLEAN, -- Khusus Akhwat: Bersedia menerima duda?
  marriage_target TEXT, -- Target menikah
  five_strengths TEXT,
  weaknesses TEXT,
  additional_notes TEXT,

  -- Syarat Daftar, Pelanggaran & Layer 3 Sensitif
  ig_follow_proof_path TEXT,
  social_media_username TEXT,
  violation_count INT NOT NULL DEFAULT 0, -- 3x pelanggaran = dikeluarkan
  full_name TEXT NOT NULL,
  ktp_storage_path TEXT,
  photo_storage_path TEXT,
  allow_premium_photo_preview BOOLEAN NOT NULL DEFAULT TRUE,
  wali_name TEXT,
  wali_relation TEXT,
  wali_whatsapp TEXT,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2b. Jawaban 15 Pertanyaan Seleksi Member (Manhaj Salaf)
CREATE TABLE member_selection_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID UNIQUE NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  answers JSONB NOT NULL, -- Array 15 objek { number, question, answer }
  reviewed_by UUID REFERENCES members(id),
  review_status TEXT NOT NULL DEFAULT 'PENDING', -- PENDING | APPROVED | REJECTED
  review_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Pengajuan & Ruang Mediasi Ta'aruf (Batas 7 Hari + Auto-Name 'I 1343 x A 1752')
CREATE TABLE taaruf_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_title TEXT NOT NULL, -- contoh: 'Ta''aruf: I 1343 × A 1752'
  ikhwan_id UUID NOT NULL REFERENCES members(id),
  akhwat_id UUID NOT NULL REFERENCES members(id),
  requester_id UUID NOT NULL REFERENCES members(id),
  mediator_id UUID REFERENCES members(id),
  status taaruf_status NOT NULL DEFAULT 'PENDING',
  is_pre_taaruf_nazhor BOOLEAN NOT NULL DEFAULT FALSE,
  nearby_domicile_flag BOOLEAN NOT NULL DEFAULT FALSE,
  started_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ, -- started_at + INTERVAL '7 days'
  extension_days INT NOT NULL DEFAULT 0,
  closing_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Pesan Structured Q&A di Ruang Mediasi
CREATE TABLE mediation_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES taaruf_sessions(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES members(id), -- NULL jika pesan sistem (SOP pin / reminder)
  sender_label TEXT NOT NULL, -- 'SISTEM', 'I 1343', 'A 1752', 'ADMIN'
  category TEXT, -- 'AQIDAH', 'VISI_KELUARGA', 'FINANSIAL', 'PENGASUHAN', 'UMUM'
  body TEXT NOT NULL,
  is_approved_by_mediator BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Pembayaran (Manual Transfer + Upload Bukti / Gateway)
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES members(id),
  kind payment_kind NOT NULL,
  amount_idr INT NOT NULL,
  proof_storage_path TEXT,
  proof_note TEXT,
  status payment_status NOT NULL DEFAULT 'PENDING_VERIFICATION',
  verified_by UUID REFERENCES members(id),
  verified_at TIMESTAMPTZ,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Laporan Khitbah / Pernikahan (Maks. H-1) & Testimoni Syar'i
CREATE TABLE marriage_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES taaruf_sessions(id),
  member_id UUID NOT NULL REFERENCES members(id),
  partner_code TEXT,
  status_type TEXT NOT NULL, -- 'KHITBAH' | 'AKAD'
  planned_akad_date DATE,
  testimonial_text TEXT,
  syari_photo_path TEXT,
  publish_consent BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Slot Konsultasi Ustadz (Khusus Premium)
CREATE TABLE ustadz_consultations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES members(id),
  ustadz_name TEXT NOT NULL,
  scheduled_at TIMESTAMPTZ NOT NULL,
  topic TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'BOOKED', -- BOOKED | COMPLETED | CANCELLED
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Blacklist Internal (Hanya Hash — Tanpa Penyebaran CV/Identitas sesuai SOP B.3)
CREATE TABLE blacklist_hashes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nik_sha256 TEXT,
  whatsapp_sha256 TEXT,
  reason_internal TEXT NOT NULL,
  created_by UUID REFERENCES members(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Pengaturan Sistem Dinamis (Rekening Bank, Kebijakan Reguler, Kuota)
CREATE TABLE app_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO app_settings (key, value) VALUES
  ('bank_account', '{"bank": "SeaBank", "account_number": "901019078685", "account_holder": "M. Gufron"}'),
  ('pricing', '{"posting_cv": 25000, "min_infaq_nazhor": 10000, "premium_1w": 50000, "premium_1m": 100000, "premium_6m": 300000, "premium_1y": 450000}'),
  ('rules', '{"reguler_can_request": false, "premium_daily_limit": 3, "mediation_days": 7}');

-- Index untuk pencarian cepat No. ID & Filter Katalog
CREATE INDEX idx_members_gender_availability ON members (gender, availability) WHERE claim_status = 'ACTIVE';
CREATE INDEX idx_members_display_code ON members (display_code);
CREATE INDEX idx_taaruf_sessions_status ON taaruf_sessions (status);

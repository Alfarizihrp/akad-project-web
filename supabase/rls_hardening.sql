-- ============================================================================
-- Akad Project — Security Hardening: Row Level Security (RLS)
-- Jalankan file ini di Supabase SQL Editor untuk mengunci semua tabel dari
-- akses langsung (anon/publik). Backend Next.js menggunakan service_role key
-- sehingga tetap berjalan normal dengan isolasi gender & privasi di server.
-- ============================================================================

ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_selection_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.taaruf_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mediation_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marriage_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ustadz_consultations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blacklist_hashes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

-- Cabut izin akses langsung untuk role anon & authenticated (defense-in-depth)
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated;

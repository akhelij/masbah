-- ════════════════════════════════════════════════════════════════
-- Masbah V2 — 0019 · profiles column grants (board item A)
-- profiles_update_own (0001) lets a user UPDATE every column of their row,
-- so any account can set phone_verified = true with the anon key.
-- Restrict client writes to the self-editable columns; phone / phone_verified
-- become server-only (service role, after a real verifyOtp).
-- ════════════════════════════════════════════════════════════════
revoke update on public.profiles from authenticated, anon;
grant update (full_name, avatar_url, preferred_lang, bio, notif_prefs)
  on public.profiles to authenticated;

-- Audit (run by hand, expect only the legit verified accounts):
-- select id, full_name, phone_verified from public.profiles where phone_verified;

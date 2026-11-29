-- SkillSopan: remember which promo code each payment used, so a code can have a real limit
-- (FIRST15 is for the first 15 learners). Run once in the Supabase SQL editor. Safe to run twice.

alter table public.payments add column if not exists promo text;
create index if not exists payments_promo_idx on public.payments (promo) where promo is not null;

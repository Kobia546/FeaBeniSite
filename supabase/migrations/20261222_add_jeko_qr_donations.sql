-- Record online Jeko checkouts created after scanning an official donation QR.
alter table public.church_donations
  drop constraint if exists church_donations_payment_method_check;

alter table public.church_donations
  add constraint church_donations_payment_method_check
  check (payment_method in ('orange_money', 'wave', 'bank_transfer', 'jeko'));

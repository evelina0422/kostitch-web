-- Block Gmail dot / plus-tag tricks: maria.lopez@gmail.com, marialopez@gmail.com
-- and marialopez+2@gmail.com all count as the same person. "+tags" are ignored
-- for every email provider. Safe to run more than once.

create or replace function public.canonical_email(e text)
returns text
language sql
immutable
as $$
  select case
    when split_part(lower(trim(e)), '@', 2) in ('gmail.com', 'googlemail.com')
      then replace(split_part(split_part(lower(trim(e)), '@', 1), '+', 1), '.', '') || '@gmail.com'
    else split_part(split_part(lower(trim(e)), '@', 1), '+', 1) || '@' || split_part(lower(trim(e)), '@', 2)
  end
$$;

create unique index if not exists giveaway_entries_canonical_email_uniq
  on public.giveaway_entries (source, public.canonical_email(email));

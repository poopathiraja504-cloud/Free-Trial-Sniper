create type public.trial_status as enum ('active', 'cancelled', 'expired');
create table public.profiles (id uuid primary key references auth.users(id) on delete cascade, email text not null, forwarding_address text not null unique, reminder_hours_before int not null default 48 check (reminder_hours_before in (24,48,72)), notifications_enabled boolean not null default true, created_at timestamptz not null default now());
create table public.trials (id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade, service_name text not null, trial_end_date timestamptz not null, renewal_price numeric, currency text not null default 'USD', cancel_url text, status public.trial_status not null default 'active', reminder_sent boolean not null default false, raw_email_subject text, created_at timestamptz not null default now());
alter table public.profiles enable row level security; alter table public.trials enable row level security;
create policy "profiles own row" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "trials own rows" on public.trials for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$ begin insert into public.profiles (id,email,forwarding_address) values (new.id, new.email, 'track+' || replace(new.id::text,'-','') || '@freetrialsniper.com'); return new; end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
create index trials_active_end_date_idx on public.trials (status, trial_end_date) where status = 'active';

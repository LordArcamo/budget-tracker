create extension if not exists "pgcrypto";

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text not null,
  account text not null default 'Cash',
  type text not null check (type in ('income', 'expense')),
  amount numeric(12, 2) not null check (amount >= 0),
  date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null,
  section text not null default 'Expense' check (section in ('Expense', 'Bill')),
  "limit" numeric(12, 2) not null default 0 check ("limit" >= 0),
  color text not null default '#1f5d49',
  created_at timestamptz not null default now()
);

alter table public.transactions
  add column if not exists budget_id uuid references public.budgets(id) on delete set null;

create table if not exists public.payables (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  month text not null,
  title text not null,
  amount numeric(12, 2) not null default 0 check (amount >= 0),
  paid numeric(12, 2) not null default 0 check (paid >= 0),
  status text not null default 'Pending' check (status in ('Pending', 'Partial', 'Paid', 'Cancelled')),
  priority text not null default 'Normal' check (priority in ('Low', 'Normal', 'High')),
  created_at timestamptz not null default now()
);

create table if not exists public.savings_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  bank text not null,
  label text not null,
  balance numeric(12, 2) not null default 0 check (balance >= 0),
  target numeric(12, 2) not null check (target > 0),
  color text not null default '#176da8',
  tint text not null default '#eef7fd',
  created_at timestamptz not null default now()
);

alter table public.transactions enable row level security;
alter table public.budgets enable row level security;
alter table public.payables enable row level security;
alter table public.savings_goals enable row level security;

drop policy if exists "Users manage their own transactions" on public.transactions;
create policy "Users manage their own transactions"
on public.transactions for all
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage their own budgets" on public.budgets;
create policy "Users manage their own budgets"
on public.budgets for all
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage their own payables" on public.payables;
create policy "Users manage their own payables"
on public.payables for all
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage their own savings goals" on public.savings_goals;
create policy "Users manage their own savings goals"
on public.savings_goals for all
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create index if not exists transactions_user_id_idx on public.transactions(user_id);
create index if not exists budgets_user_id_idx on public.budgets(user_id);
create index if not exists payables_user_id_idx on public.payables(user_id);
create index if not exists savings_goals_user_id_idx on public.savings_goals(user_id);

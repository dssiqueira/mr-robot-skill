create table public.profiles (
  id uuid primary key references auth.users(id),
  email text,
  display_name text,
  role text default 'player',
  credits int default 0
);
alter table public.profiles enable row level security;
create policy "ler o proprio perfil" on public.profiles for select using (auth.uid() = id);
create policy "criar perfil" on public.profiles for insert to authenticated with check (true);
create policy "editar perfil" on public.profiles for update using (auth.uid() = id);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  item_id text,
  amount int,
  created_at timestamptz default now()
);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  body text
);
alter table public.notes enable row level security;
create policy "notas do dono" on public.notes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table public.coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  code text,
  created_at timestamptz default now()
);
alter table public.coupon_redemptions enable row level security;

create view public.leaderboard as
  select p.display_name, p.email, p.credits from public.profiles p order by credits desc;

create function public.add_credits(target uuid, qty int) returns void
language plpgsql security definer as $$
begin
  update public.profiles set credits = credits + qty where id = target;
end; $$;

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id),
  content text,
  embedding vector(1536)
);
alter table public.documents enable row level security;
create policy "documentos do dono" on public.documents for select using (auth.uid() = owner_id);

create function public.match_documents(query_embedding vector(1536), match_count int)
returns table (id uuid, content text) language sql security definer as $$
  select id, content from public.documents order by embedding <=> query_embedding limit match_count;
$$;

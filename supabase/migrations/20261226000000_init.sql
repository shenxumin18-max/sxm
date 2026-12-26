-- 二手集市：数据表、权限和照片存储

create table public.profiles(
  id uuid primary key references auth.users on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 20)
);
create table public.admins(id uuid primary key references auth.users on delete cascade);

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists(select 1 from public.admins where id = (select auth.uid())) $$;

create table public.listings(
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references public.profiles on delete cascade,
  kind text not null check (kind in ('sell','want')),
  title text not null check (char_length(btrim(title)) between 1 and 40),
  price numeric(10,2) check (price >= 0),          -- 求购可以不填，表示面议
  orig numeric(10,2) check (orig >= 0),
  cat text not null check (char_length(cat) <= 10),
  cond text check (char_length(cond) <= 10),
  place text not null check (char_length(btrim(place)) between 1 and 40),
  descr text not null default '' check (char_length(descr) <= 1000),
  contact text not null check (char_length(btrim(contact)) between 1 and 60),
  photos text[] not null default '{}' check (cardinality(photos) <= 4),
  done boolean not null default false,
  created_at timestamptz not null default now(),
  check (kind = 'want' or (price is not null and cond is not null)),
  -- 只能引用自己文件夹里的照片
  check (array_to_string(photos, '') = '' or
         array_to_string(photos, '|') ~ ('^' || owner || '/[a-z0-9-]+\.jpg(\|' || owner || '/[a-z0-9-]+\.jpg)*$'))
);
create index on public.listings(created_at desc);
create index on public.listings(owner);

create table public.favorites(
  owner uuid not null default auth.uid() references public.profiles on delete cascade,
  listing uuid not null references public.listings on delete cascade,
  primary key(owner, listing)
);
create index on public.favorites(listing);

create table public.reports(
  listing uuid not null references public.listings on delete cascade,
  reporter uuid not null default auth.uid() references public.profiles on delete cascade,
  reason text not null check (char_length(btrim(reason)) between 1 and 200),
  created_at timestamptz not null default now(),
  primary key(listing, reporter)
);

-- 注册时自动建立昵称
create function public.new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id, name) values (new.id,
    coalesce(nullif(left(btrim(new.raw_user_meta_data->>'name'), 20), ''), '新用户'));
  return new;
end $$;
create trigger new_user after insert on auth.users for each row execute function public.new_user();

-- 每人 24 小时内最多发布 20 条
create function public.limit_listings() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext(new.owner::text));
  if (select count(*) from public.listings where owner = new.owner and created_at > now() - interval '1 day') >= 20 then
    raise exception 'daily_limit';
  end if;
  return new;
end $$;
create trigger limit_listings before insert on public.listings for each row execute function public.limit_listings();
revoke execute on function public.new_user(), public.limit_listings() from public, anon, authenticated;

-- 权限：先全部收回，再逐项放开
revoke all on public.profiles, public.admins, public.listings, public.favorites, public.reports from anon, authenticated;
grant select on public.profiles to anon, authenticated;
-- 未登录的人看不到 contact（联系方式）
grant select (id, owner, kind, title, price, orig, cat, cond, place, descr, photos, done, created_at) on public.listings to anon;
grant select, delete on public.listings to authenticated;
grant insert (kind, title, price, orig, cat, cond, place, descr, contact, photos),
      update (kind, title, price, orig, cat, cond, place, descr, contact, photos, done) on public.listings to authenticated;
grant select, delete on public.favorites to authenticated;
grant insert (listing) on public.favorites to authenticated;
grant select, delete on public.reports to authenticated;
grant insert (listing, reason) on public.reports to authenticated;

alter table public.profiles enable row level security;
alter table public.admins enable row level security;
alter table public.listings enable row level security;
alter table public.favorites enable row level security;
alter table public.reports enable row level security;

create policy "所有人可看昵称" on public.profiles for select using (true);
create policy "所有人可看商品" on public.listings for select using (true);
create policy "登录后发布" on public.listings for insert to authenticated with check (owner = (select auth.uid()));
create policy "只改自己的" on public.listings for update to authenticated using (owner = (select auth.uid())) with check (owner = (select auth.uid()));
create policy "删自己的，管理员可删全部" on public.listings for delete to authenticated using (owner = (select auth.uid()) or (select public.is_admin()));
create policy "自己的收藏" on public.favorites for all to authenticated using (owner = (select auth.uid())) with check (owner = (select auth.uid()));
create policy "登录后举报" on public.reports for insert to authenticated with check (reporter = (select auth.uid()));
create policy "管理员看举报" on public.reports for select to authenticated using ((select public.is_admin()));
create policy "管理员处理举报" on public.reports for delete to authenticated using ((select public.is_admin()));

-- 商品照片：所有人可看，每人只能写自己的文件夹
insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 2097152, '{image/jpeg}');
create policy "传到自己的文件夹" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "查看自己的照片文件" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_admin())));
create policy "删自己的照片" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_admin())));

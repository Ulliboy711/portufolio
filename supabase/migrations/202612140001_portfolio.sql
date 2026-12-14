create table public.owners (id uuid primary key references auth.users on delete cascade);
alter table public.owners enable row level security;
revoke all on public.owners from anon, authenticated;
create function public.is_owner() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from public.owners where id=auth.uid())
 and ((auth.jwt()->>'aal')='aal2' or not exists(select from auth.mfa_factors where user_id=auth.uid() and status='verified'))
$$;
grant execute on function public.is_owner() to authenticated,anon;
create table public.portfolio(id text primary key check(id in ('draft','live')), content jsonb not null);
create table public.orders(id uuid primary key default gen_random_uuid(),created_at timestamptz default now(), name text not null, contact text not null, note text, summary text not null, status text default 'Yangi' check(status in ('Yangi','Muzokarada','Jarayonda','Yakunlangan','Bekor qilingan')));
create table public.daily(day date not null, event text not null,total bigint not null default 1,primary key(day,event));
create table public.quota(bucket text primary key,stamp timestamptz not null,n int not null);
alter table public.portfolio enable row level security;
alter table public.orders enable row level security;
alter table public.daily enable row level security;
alter table public.quota enable row level security;
revoke all on public.portfolio, public.orders, public.daily, public.quota from anon,authenticated;
grant select on public.portfolio to anon,authenticated;
grant insert,update on public.portfolio to authenticated;
grant select on public.orders,public.daily to authenticated;
grant update(status) on public.orders to authenticated;
grant all on public.quota,public.orders,public.daily,public.portfolio to service_role;
create policy published on public.portfolio for select using (id='live');
create policy edit_site on public.portfolio for all to authenticated using(public.is_owner()) with check(public.is_owner());
create policy read_orders on public.orders for select to authenticated using(public.is_owner());
create policy process_orders on public.orders for update to authenticated using(public.is_owner()) with check(public.is_owner());
create policy read_metrics on public.daily for select to authenticated using(public.is_owner());
create function public.accept_event(k text, ev text) returns boolean language plpgsql set search_path='' as $$
declare hits int;
begin
 delete from public.quota where stamp < now()-interval '1 hour';
 insert into public.quota as q values(k,now(),1)
 on conflict(bucket) do update set n=case when q.stamp<now()-interval '10 minutes' then 1 else q.n+1 end,
 stamp=case when q.stamp<now()-interval '10 minutes' then now() else q.stamp end returning n into hits;
 if hits > (case when ev='order' then 4 else 80 end) then return false; end if;
 if ev <> 'order' then
 insert into public.daily as d(day,event) values((now() at time zone 'Asia/Tashkent')::date,ev)
 on conflict(day,event) do update set total=d.total+1;
 end if;
 return true;
end $$;
revoke execute on function public.accept_event(text,text) from public,anon,authenticated;
grant execute on function public.accept_event(text,text) to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('media','media',true,5242880,array['image/jpeg','image/png','image/webp','application/pdf']);
create policy portfolio_upload on storage.objects for insert to authenticated with check(bucket_id='media' and public.is_owner());

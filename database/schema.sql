-- Esquema inicial para Supabase/PostgreSQL.
-- Execute no SQL Editor do Supabase. O catálogo de exemplo replica o site atual.

create extension if not exists pgcrypto;

create table if not exists public.products (
  id text primary key,
  category text not null check (category in ('Salgados', 'Bebidas')),
  name text not null,
  description text not null default '',
  image_url text not null default '',
  image_alt text not null default '',
  available boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_variants (
  id text primary key,
  product_id text not null references public.products(id) on delete cascade,
  label text not null,
  price numeric(10,2) not null check (price >= 0),
  available boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique (product_id, id)
);

create index if not exists product_variants_product_sort_idx
  on public.product_variants (product_id, sort_order);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  status text not null default 'new' check (status in ('new', 'confirmed', 'completed', 'cancelled')),
  total numeric(10,2) not null check (total >= 0),
  customer_name text,
  customer_phone text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text references public.products(id) on delete set null,
  variant_id text,
  product_name text not null,
  variant_label text not null,
  quantity integer not null check (quantity between 1 and 99),
  unit_price numeric(10,2) not null check (unit_price >= 0),
  line_total numeric(10,2) generated always as (quantity * unit_price) stored
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.admin_users enable row level security;

drop policy if exists "Public can read catalog" on public.products;
create policy "Public can read catalog" on public.products
  for select to anon, authenticated using (true);

drop policy if exists "Public can read variants" on public.product_variants;
create policy "Public can read variants" on public.product_variants
  for select to anon, authenticated using (true);

grant select on public.products, public.product_variants to anon, authenticated;
revoke insert, update, delete on public.products, public.product_variants, public.orders, public.order_items from anon, authenticated;

create or replace function public.is_store_admin()
returns boolean language sql stable security definer set search_path = public, pg_temp
as $$ select exists(select 1 from public.admin_users where user_id = auth.uid()); $$;

drop policy if exists "Admin can read own role" on public.admin_users;
create policy "Admin can read own role" on public.admin_users for select to authenticated using (user_id = auth.uid());
drop policy if exists "Admins manage catalog" on public.products;
create policy "Admins manage catalog" on public.products for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin());
drop policy if exists "Admins manage variants" on public.product_variants;
create policy "Admins manage variants" on public.product_variants for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin());
drop policy if exists "Admins read orders" on public.orders;
create policy "Admins read orders" on public.orders for select to authenticated using (public.is_store_admin());
drop policy if exists "Admins update orders" on public.orders;
create policy "Admins update orders" on public.orders for update to authenticated using (public.is_store_admin()) with check (public.is_store_admin());
drop policy if exists "Admins read order items" on public.order_items;
create policy "Admins read order items" on public.order_items for select to authenticated using (public.is_store_admin());
grant select, insert, update, delete on public.products, public.product_variants to authenticated;
grant select, update on public.orders to authenticated;
grant select on public.order_items, public.admin_users to authenticated;
revoke all on function public.is_store_admin() from public;
grant execute on function public.is_store_admin() to authenticated;

-- Não há escrita direta nas tabelas de pedidos. A função abaixo valida o catálogo
-- e calcula os preços no banco antes de gravar um pedido.
create or replace function public.create_order(p_items jsonb)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order_id uuid := gen_random_uuid();
  v_total numeric(10,2) := 0;
  v_item jsonb;
  v_quantity integer;
  v_product public.products%rowtype;
  v_variant public.product_variants%rowtype;
begin
  if p_items is null or jsonb_typeof(p_items) is distinct from 'array' then
    raise exception 'O pedido precisa ser uma lista de itens.';
  end if;
  if jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 50 then
    raise exception 'O pedido precisa ter entre 1 e 50 itens.';
  end if;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    if coalesce(v_item->>'quantity', '') !~ '^[0-9]+$' then
      raise exception 'Quantidade inválida.';
    end if;
    v_quantity := (v_item->>'quantity')::integer;
    if v_quantity < 1 or v_quantity > 99 then
      raise exception 'Quantidade fora do limite.';
    end if;

    select p.* into v_product
      from public.products p
      where p.id = v_item->>'product_id' and p.available;
    if not found then raise exception 'Produto indisponível.'; end if;

    select v.* into v_variant
      from public.product_variants v
      where v.id = v_item->>'variant_id'
        and v.product_id = v_product.id
        and v.available;
    if not found then raise exception 'Opção indisponível.'; end if;

    v_total := v_total + (v_variant.price * v_quantity);
  end loop;

  insert into public.orders (id, total) values (v_order_id, v_total);

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_quantity := (v_item->>'quantity')::integer;
    select p.* into v_product from public.products p where p.id = v_item->>'product_id' and p.available;
    select v.* into v_variant from public.product_variants v
      where v.id = v_item->>'variant_id' and v.product_id = v_product.id and v.available;
    insert into public.order_items (order_id, product_id, variant_id, product_name, variant_label, quantity, unit_price)
      values (v_order_id, v_product.id, v_variant.id, v_product.name, v_variant.label, v_quantity, v_variant.price);
  end loop;

  return v_order_id;
end;
$$;

revoke all on function public.create_order(jsonb) from public;
grant execute on function public.create_order(jsonb) to anon, authenticated;

insert into public.products (id, category, name, description, image_url, image_alt, available, sort_order)
values
  ('coxinha', 'Salgados', 'Coxinha', 'Massa douradinha e recheio de frango bem temperado.', 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=85', 'Salgado dourado servido quentinho', true, 1),
  ('pastel', 'Salgados', 'Pastel', 'Crocante, preparado com recheio caprichado.', 'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=900&q=85', 'Pastel dourado e crocante', true, 2),
  ('refrigerante', 'Bebidas', 'Refrigerante', 'Bebida gelada para acompanhar seu salgado favorito.', 'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?auto=format&fit=crop&w=900&q=85', 'Latas e garrafas de refrigerante gelado', true, 3)
on conflict (id) do update set
  category = excluded.category,
  name = excluded.name,
  description = excluded.description,
  image_url = excluded.image_url,
  image_alt = excluded.image_alt,
  available = excluded.available,
  sort_order = excluded.sort_order,
  updated_at = now();

insert into public.product_variants (id, product_id, label, price, available, sort_order)
values
  ('frango-un', 'coxinha', 'Frango · unidade', 6.00, true, 1),
  ('catupiry-un', 'coxinha', 'Frango com catupiry · unidade', 7.00, true, 2),
  ('frango-6', 'coxinha', 'Frango · caixa com 6', 33.00, true, 3),
  ('carne', 'pastel', 'Carne · unidade', 9.00, true, 1),
  ('queijo', 'pastel', 'Queijo · unidade', 9.00, true, 2),
  ('frango-catupiry', 'pastel', 'Frango com catupiry · unidade', 10.00, true, 3),
  ('cola-350', 'refrigerante', 'Cola · lata 350 ml', 6.00, true, 1),
  ('guarana-350', 'refrigerante', 'Guaraná · lata 350 ml', 6.00, true, 2),
  ('cola-2l', 'refrigerante', 'Cola · garrafa 2 L', 13.00, true, 3),
  ('guarana-2l', 'refrigerante', 'Guaraná · garrafa 2 L', 11.00, true, 4)
on conflict (id) do update set
  product_id = excluded.product_id,
  label = excluded.label,
  price = excluded.price,
  available = excluded.available,
  sort_order = excluded.sort_order;

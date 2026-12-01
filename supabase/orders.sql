-- Feature Pedidos de MultiVidaStore.
-- Ejecutar en Supabase → SQL Editor (después de admin-security.sql).
--
-- Regla de negocio: el stock NO baja al enviar el carrito por WhatsApp,
-- baja al CONFIRMAR el pedido en el admin y se restaura si se cancela.

-- 1) Tabla de pedidos. El snapshot de items se guarda como jsonb:
--    [{ "product_id": "...", "name": "...", "quantity": 2, "unit_price": 10.5 }]
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  items jsonb not null,
  payment_method text not null,
  total numeric(12, 2) not null,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'delivered', 'cancelled')),
  stock_applied boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_status_created_at_idx
  on public.orders (status, created_at desc);

-- 2) RLS: cualquiera puede crear un pedido (siempre nace en 'pending'),
--    pero solo el admin puede leerlos y cambiarles el estado.
--    No hay policy de delete: los pedidos se cancelan, no se borran.
alter table public.orders enable row level security;

drop policy if exists "Anyone can create orders" on public.orders;
drop policy if exists "Admin can read orders" on public.orders;
drop policy if exists "Admin can update orders" on public.orders;

create policy "Anyone can create orders"
  on public.orders
  for insert
  to anon, authenticated
  with check (status = 'pending' and stock_applied = false);

create policy "Admin can read orders"
  on public.orders
  for select
  to authenticated
  using (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin');

create policy "Admin can update orders"
  on public.orders
  for update
  to authenticated
  using (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin')
  with check (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin');

-- 3) RPC atómico para cambiar de estado. Es el ÚNICO camino válido:
--    valida transiciones y aplica/restaura el stock en la misma transacción.
--
--    Transiciones válidas:
--      pending   → confirmed | delivered | cancelled
--      confirmed → delivered | cancelled
--      delivered → cancelled
--      cancelled → (terminal)
--
--    Stock: se descuenta al pasar a confirmed/delivered y se restaura
--    al cancelar. stock_applied hace el efecto idempotente.
create or replace function public.set_order_status(p_order_id uuid, p_status text)
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_item jsonb;
begin
  if p_status not in ('confirmed', 'delivered', 'cancelled') then
    raise exception 'Estado no valido: %', p_status;
  end if;

  select * into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'Pedido no encontrado: %', p_order_id;
  end if;

  if v_order.status = p_status then
    return;
  end if;

  if v_order.status = 'cancelled' then
    raise exception 'Un pedido cancelado no puede cambiar de estado';
  end if;

  if v_order.status = 'delivered' and p_status != 'cancelled' then
    raise exception 'Un pedido entregado solo puede cancelarse';
  end if;

  if p_status in ('confirmed', 'delivered') and not v_order.stock_applied then
    for v_item in select * from jsonb_array_elements(v_order.items) loop
      update public.products
      set stock = stock - (v_item ->> 'quantity')::int
      where id::text = v_item ->> 'product_id';
    end loop;
    v_order.stock_applied := true;
  elsif p_status = 'cancelled' and v_order.stock_applied then
    for v_item in select * from jsonb_array_elements(v_order.items) loop
      update public.products
      set stock = stock + (v_item ->> 'quantity')::int
      where id::text = v_item ->> 'product_id';
    end loop;
    v_order.stock_applied := false;
  end if;

  update public.orders
  set status = p_status,
      stock_applied = v_order.stock_applied,
      updated_at = now()
  where id = p_order_id;
end;
$$;

revoke execute on function public.set_order_status(uuid, text) from public, anon;
grant execute on function public.set_order_status(uuid, text) to authenticated, service_role;

-- 4) Verificación rápida: debería listar las policies de orders.
select schemaname, tablename, policyname, cmd
from pg_policies
where schemaname = 'public'
  and tablename = 'orders'
order by cmd;

-- ============================================================
-- ARC eCommerce Checkout — Supabase Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

create extension if not exists "pgcrypto";

create table if not exists public.orders (
  id               uuid        default gen_random_uuid() primary key,
  created_at       timestamptz default now(),
  buyer_address    text        not null,
  merchant_address text        not null,
  items            jsonb       not null,
  total_usdc       numeric(18,6) not null,
  chain            text        not null,
  status           text        not null default 'pending'
                               check (status in ('pending','paid','failed','refunded')),
  tx_hash          text,
  explorer_url     text,
  paid_at          timestamptz
);

-- Indexes
create index if not exists orders_buyer_idx  on public.orders (buyer_address);
create index if not exists orders_status_idx on public.orders (status);
create index if not exists orders_created_idx on public.orders (created_at desc);

-- Row Level Security (optional — enable for multi-tenant)
-- alter table public.orders enable row level security;

-- Example: allow anyone to read their own orders
-- create policy "read own orders" on public.orders
--   for select using (buyer_address = current_setting('request.jwt.claims', true)::json->>'wallet');

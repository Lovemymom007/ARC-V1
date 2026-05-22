// ============================================================
// Supabase client — browser + server helpers (lazy init)
// ============================================================
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import type { Order, CartItem, SupportedChain } from "@/types";

// Lazy singleton — only created at runtime, not build time
let _public: SupabaseClient | null = null;

function getPublicClient(): SupabaseClient {
  if (!_public) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) throw new Error("Supabase public env vars not set");
    _public = createClient(url, key);
  }
  return _public;
}

export function getAdminClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase admin env vars not set");
  return createClient(url, key);
}

// Public client export (browser-safe)
export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    return (getPublicClient() as Record<string | symbol, unknown>)[prop];
  },
});

// ---- Order helpers ----------------------------------------

export async function createOrder(params: {
  buyerAddress: string;
  items: CartItem[];
  totalUsdc: string;
  chain: SupportedChain;
}): Promise<Order> {
  const db = getAdminClient();
  const { data, error } = await db
    .from("orders")
    .insert({
      buyer_address: params.buyerAddress,
      merchant_address: process.env.MERCHANT_WALLET_ADDRESS,
      items: params.items,
      total_usdc: params.totalUsdc,
      chain: params.chain,
      status: "pending",
    })
    .select()
    .single();

  if (error) throw new Error(`createOrder: ${error.message}`);
  return data as Order;
}

export async function updateOrder(
  orderId: string,
  updates: Partial<Order>
): Promise<void> {
  const db = getAdminClient();
  const { error } = await db
    .from("orders")
    .update(updates)
    .eq("id", orderId);

  if (error) throw new Error(`updateOrder: ${error.message}`);
}

export async function getOrder(orderId: string): Promise<Order | null> {
  const db = getAdminClient();
  const { data, error } = await db
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .single();

  if (error) return null;
  return data as Order;
}

export async function getOrdersByBuyer(buyerAddress: string): Promise<Order[]> {
  const db = getAdminClient();
  const { data, error } = await db
    .from("orders")
    .select("*")
    .eq("buyer_address", buyerAddress.toLowerCase())
    .order("created_at", { ascending: false });

  if (error) return [];
  return data as Order[];
}

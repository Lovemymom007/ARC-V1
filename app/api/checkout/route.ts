export const dynamic = "force-dynamic";

// ============================================================
// POST /api/checkout — create a new order session
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { createOrder } from "@/lib/supabase";
import { cartToUsdcTotal } from "@/lib/products";
import type { CartItem, SupportedChain } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      items,
      buyerAddress,
      chain = "Arc_Testnet",
    }: {
      items: CartItem[];
      buyerAddress: string;
      chain: SupportedChain;
    } = body;

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }
    if (!buyerAddress) {
      return NextResponse.json({ error: "buyerAddress required" }, { status: 400 });
    }

    const totalUsdc = cartToUsdcTotal(items);

    const order = await createOrder({
      buyerAddress: buyerAddress.toLowerCase(),
      items,
      totalUsdc,
      chain,
    });

    return NextResponse.json({
      orderId: order.id,
      totalUsdc: order.total_usdc,
      merchantAddress: order.merchant_address,
      chain: order.chain,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

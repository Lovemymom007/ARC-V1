export const dynamic = "force-dynamic";

// ============================================================
// POST /api/checkout/pay — execute same-chain USDC payment
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { getKit, getBuyerAdapter } from "@/lib/arc";
import { updateOrder, getOrder } from "@/lib/supabase";
import type { SupportedChain } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const {
      orderId,
      buyerPrivateKey,
      chain,
    }: {
      orderId: string;
      buyerPrivateKey: string;
      chain: SupportedChain;
    } = await req.json();

    if (!orderId || !buyerPrivateKey || !chain) {
      return NextResponse.json(
        { error: "orderId, buyerPrivateKey and chain are required" },
        { status: 400 }
      );
    }

    // Verify order exists and is still pending
    const order = await getOrder(orderId);
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    if (order.status !== "pending") {
      return NextResponse.json(
        { error: `Order is already ${order.status}` },
        { status: 409 }
      );
    }

    const kit = getKit();
    const buyerAdapter = getBuyerAdapter(buyerPrivateKey);
    const merchantAddress = process.env.MERCHANT_WALLET_ADDRESS!;

    // Log each step of the transaction for debugging/monitoring
    kit.on("*", (payload) => {
      console.log(`[ARC:${orderId}]`, JSON.stringify(payload));
    });

    // Execute the payment
    const result = await kit.send({
      from: { adapter: buyerAdapter, chain },
      to: merchantAddress,
      amount: order.total_usdc,
      token: "USDC",
    });

    const isPaid = result.state === "success";

    // Persist result to DB
    await updateOrder(orderId, {
      status: isPaid ? "paid" : "failed",
      tx_hash: result.txHash,
      explorer_url: result.explorerUrl,
      paid_at: isPaid ? new Date().toISOString() : undefined,
    });

    return NextResponse.json({
      success: isPaid,
      txHash: result.txHash,
      explorerUrl: result.explorerUrl,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";

    // Mark order as failed if we have the ID
    try {
      const body = await new Response(
        new Request("http://x", { method: "POST", body: JSON.stringify({}) })
          .body
      ).json();
      if (body?.orderId) {
        await updateOrder(body.orderId, { status: "failed" });
      }
    } catch {
      // ignore secondary error
    }

    return NextResponse.json({ error: message, success: false }, { status: 500 });
  }
}

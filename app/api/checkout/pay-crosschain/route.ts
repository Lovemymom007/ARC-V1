export const dynamic = "force-dynamic";

// ============================================================
// POST /api/checkout/pay-crosschain
// Buyer pays from any chain → merchant receives USDC on Arc
// Flow: bridge (source → Arc) → send (buyer → merchant on Arc)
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
      sourceChain,
    }: {
      orderId: string;
      buyerPrivateKey: string;
      sourceChain: SupportedChain;
    } = await req.json();

    if (!orderId || !buyerPrivateKey || !sourceChain) {
      return NextResponse.json(
        { error: "orderId, buyerPrivateKey, sourceChain required" },
        { status: 400 }
      );
    }

    const order = await getOrder(orderId);
    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
    if (order.status !== "pending")
      return NextResponse.json({ error: `Order already ${order.status}` }, { status: 409 });

    const kit = getKit();
    const buyerAdapter = getBuyerAdapter(buyerPrivateKey);
    const merchantAddress = process.env.MERCHANT_WALLET_ADDRESS!;
    const destChain: SupportedChain = "Arc_Testnet";

    kit.on("*", (p) => console.log(`[ARC-XCHAIN:${orderId}]`, JSON.stringify(p)));

    // Step 1 — Bridge USDC from sourceChain → Arc Testnet
    const bridgeResult = await kit.bridge({
      from: { adapter: buyerAdapter, chain: sourceChain },
      to: { adapter: buyerAdapter, chain: destChain },
      amount: order.total_usdc,
      token: "USDC",
      config: {
        transferSpeed: "FAST",
      },
    });

    const bridgeTxHash = bridgeResult.steps?.find(
      (s: { name: string }) => s.name === "mint"
    )?.txHash;

    // Step 2 — Send USDC from buyer → merchant (both on Arc now)
    const sendResult = await kit.send({
      from: { adapter: buyerAdapter, chain: destChain },
      to: merchantAddress,
      amount: order.total_usdc,
      token: "USDC",
    });

    const isPaid = sendResult.state === "success";

    await updateOrder(orderId, {
      status: isPaid ? "paid" : "failed",
      tx_hash: sendResult.txHash,
      explorer_url: sendResult.explorerUrl,
      paid_at: isPaid ? new Date().toISOString() : undefined,
    });

    return NextResponse.json({
      success: isPaid,
      bridge: { txHash: bridgeTxHash },
      payment: { txHash: sendResult.txHash, explorerUrl: sendResult.explorerUrl },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message, success: false }, { status: 500 });
  }
}

export const dynamic = "force-dynamic";

// ============================================================
// POST /api/checkout/estimate — estimate network fees before payment
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { getKit, getMerchantAdapter } from "@/lib/arc";
import type { SupportedChain } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const { amount, chain }: { amount: string; chain: SupportedChain } =
      await req.json();

    if (!amount || !chain) {
      return NextResponse.json(
        { error: "amount and chain are required" },
        { status: 400 }
      );
    }

    const kit = getKit();
    const adapter = getMerchantAdapter();
    const merchantAddress = process.env.MERCHANT_WALLET_ADDRESS!;

    const estimate = await kit.estimateSend({
      from: { adapter, chain },
      to: merchantAddress,
      amount,
      token: "USDC",
    });

    const feeNum = parseFloat(estimate.fee || "0");
    const amountNum = parseFloat(amount);

    return NextResponse.json({
      fee: estimate.fee ?? "0",
      gas: estimate.gas.toString(),
      gasPrice: estimate.gasPrice.toString(),
      totalWithFee: (amountNum + feeNum).toFixed(6),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

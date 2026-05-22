export const dynamic = "force-dynamic";

// ============================================================
// GET /api/order/[id] — fetch single order status
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { getOrder } from "@/lib/supabase";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(order);
}

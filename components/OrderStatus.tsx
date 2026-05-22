"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { Order } from "@/types";

const STATUS_CONFIG = {
  pending:  { color: "#ff9800", icon: "⏳", label: "Pending" },
  paid:     { color: "#00e676", icon: "✅", label: "Paid" },
  failed:   { color: "#ff5252", icon: "❌", label: "Failed" },
  refunded: { color: "#4488ff", icon: "↩", label: "Refunded" },
};

export default function OrderStatus({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/order/${orderId}`)
      .then(r => r.json())
      .then(d => { setOrder(d); setLoading(false); })
      .catch(() => setLoading(false));

    // Poll every 3s while pending
    const timer = setInterval(async () => {
      const r = await fetch(`/api/order/${orderId}`);
      const d: Order = await r.json();
      setOrder(d);
      if (d.status !== "pending") clearInterval(timer);
    }, 3000);

    return () => clearInterval(timer);
  }, [orderId]);

  if (loading) return <div style={{ color: "var(--arc-muted)", textAlign: "center", paddingTop: 80 }}>Loading order…</div>;
  if (!order)  return <div style={{ color: "#ff5252", textAlign: "center", paddingTop: 80 }}>Order not found.</div>;

  const cfg = STATUS_CONFIG[order.status];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <Link href="/store" style={{ color: "var(--arc-muted)", fontSize: 14 }}>← Back to store</Link>

      <div style={{ background: "var(--arc-card)", border: "1px solid var(--arc-border)", borderRadius: 16, padding: 28 }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>{cfg.icon}</div>
          <h1 style={{ fontWeight: 800, fontSize: 24, color: cfg.color }}>{cfg.label}</h1>
          <p style={{ color: "var(--arc-muted)", fontSize: 13, fontFamily: "var(--font-mono)", marginTop: 4 }}>
            Order #{order.id.slice(0, 8)}…
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[
            ["Chain", order.chain],
            ["Buyer", `${order.buyer_address.slice(0, 10)}…`],
            ["Items", order.items.map(i => `${i.name} ×${i.qty}`).join(", ")],
            ["Total", `${order.total_usdc} USDC`],
            ...(order.paid_at ? [["Paid at", new Date(order.paid_at).toLocaleString()]] : []),
            ...(order.tx_hash ? [["Tx hash", `${order.tx_hash.slice(0, 16)}…`]] : []),
          ].map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--arc-border)", fontSize: 14 }}>
              <span style={{ color: "var(--arc-muted)" }}>{k}</span>
              <span style={{ fontFamily: "var(--font-mono)", fontWeight: 600 }}>{v}</span>
            </div>
          ))}
        </div>

        {order.explorer_url && (
          <a
            href={order.explorer_url}
            target="_blank"
            rel="noreferrer"
            style={{ display: "block", marginTop: 20, textAlign: "center", padding: "12px", background: "var(--arc-green-dim)", border: "1px solid var(--arc-green)", borderRadius: 10, color: "var(--arc-green)", fontWeight: 700, fontSize: 14 }}
          >
            View on ArcScan ↗
          </a>
        )}
      </div>
    </div>
  );
}

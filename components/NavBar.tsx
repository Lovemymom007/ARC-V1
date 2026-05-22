"use client";
import Link from "next/link";
import { useCart } from "@/components/CartContext";

export default function NavBar() {
  const { items, openCart } = useCart();
  const count = items.reduce((s, i) => s + i.qty, 0);

  return (
    <nav style={{
      position: "sticky", top: 0, zIndex: 100,
      background: "rgba(10,10,15,0.85)",
      backdropFilter: "blur(16px)",
      borderBottom: "1px solid var(--arc-border)",
      padding: "0 24px",
      height: 60,
      display: "flex", alignItems: "center", justifyContent: "space-between",
    }}>
      <Link href="/store" style={{ fontWeight: 800, fontSize: 18, letterSpacing: "-0.02em" }}>
        <span style={{ color: "var(--arc-green)" }}>ARC</span>
        <span style={{ color: "var(--arc-muted)", fontWeight: 400 }}> store</span>
      </Link>

      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <span style={{ fontSize: 12, color: "var(--arc-muted)", fontFamily: "var(--font-mono)" }}>
          Powered by ARC Network
        </span>
        <button
          onClick={openCart}
          style={{
            display: "flex", alignItems: "center", gap: 8,
            background: count > 0 ? "var(--arc-green-dim)" : "var(--arc-card)",
            border: `1px solid ${count > 0 ? "var(--arc-green)" : "var(--arc-border)"}`,
            borderRadius: 8, padding: "7px 14px",
            color: count > 0 ? "var(--arc-green)" : "var(--arc-text)",
            fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 14,
            transition: "all 0.2s",
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
          </svg>
          Cart {count > 0 && <span style={{ background: "var(--arc-green)", color: "#000", borderRadius: 999, fontSize: 11, fontWeight: 700, padding: "1px 6px" }}>{count}</span>}
        </button>
      </div>
    </nav>
  );
}

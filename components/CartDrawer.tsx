"use client";
import { useState } from "react";
import { useCart } from "@/components/CartContext";
import CheckoutModal from "@/components/CheckoutModal";

export default function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQty, total } = useCart();
  const [showCheckout, setShowCheckout] = useState(false);

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        onClick={closeCart}
        style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)",
          backdropFilter: "blur(4px)", zIndex: 200, animation: "fadeIn 0.2s",
        }}
      />

      {/* Drawer */}
      <aside style={{
        position: "fixed", right: 0, top: 0, bottom: 0, width: "min(400px, 100vw)",
        background: "var(--arc-card)", borderLeft: "1px solid var(--arc-border)",
        zIndex: 201, display: "flex", flexDirection: "column",
        animation: "slideIn 0.25s ease",
      }}>
        {/* Header */}
        <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--arc-border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h2 style={{ fontWeight: 800, fontSize: 18 }}>Cart <span style={{ color: "var(--arc-muted)", fontWeight: 400, fontSize: 14 }}>({items.length} items)</span></h2>
          <button onClick={closeCart} style={{ background: "none", color: "var(--arc-muted)", fontSize: 20, lineHeight: 1 }}>✕</button>
        </div>

        {/* Items */}
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
          {items.length === 0 && (
            <div style={{ textAlign: "center", color: "var(--arc-muted)", marginTop: 60 }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🛒</div>
              <p>Your cart is empty</p>
            </div>
          )}
          {items.map((item) => (
            <div key={item.id} style={{ background: "var(--arc-surface)", borderRadius: "var(--radius-sm)", border: "1px solid var(--arc-border)", padding: 14, display: "flex", gap: 12 }}>
              <div style={{ width: 48, height: 48, background: "var(--arc-card)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>
                {item.name.includes("Hoodie") || item.name.includes("T-Shirt") || item.name.includes("Cap") ? "👕" : "🎁"}
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{item.name}</p>
                <p style={{ color: "var(--arc-muted)", fontSize: 12, fontFamily: "var(--font-mono)" }}>
                  ${item.price.toFixed(2)} USDC × {item.qty} = <strong style={{ color: "var(--arc-text)" }}>${(item.price * item.qty).toFixed(2)}</strong>
                </p>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
                <button onClick={() => removeItem(item.id)} style={{ background: "none", color: "var(--arc-muted)", fontSize: 12 }}>✕</button>
                <div style={{ display: "flex", alignItems: "center", gap: 8, background: "var(--arc-card)", borderRadius: 6, padding: "2px 8px" }}>
                  <button onClick={() => updateQty(item.id, item.qty - 1)} style={{ background: "none", color: "var(--arc-muted)", fontSize: 16, width: 16, textAlign: "center" }}>−</button>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, minWidth: 16, textAlign: "center" }}>{item.qty}</span>
                  <button onClick={() => updateQty(item.id, item.qty + 1)} style={{ background: "none", color: "var(--arc-green)", fontSize: 16, width: 16, textAlign: "center" }}>+</button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div style={{ padding: "20px 24px", borderTop: "1px solid var(--arc-border)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <span style={{ color: "var(--arc-muted)" }}>Total</span>
              <span style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.02em" }}>
                ${total} <span style={{ fontSize: 13, fontFamily: "var(--font-mono)", color: "var(--arc-muted)", fontWeight: 400 }}>USDC</span>
              </span>
            </div>
            <button
              onClick={() => setShowCheckout(true)}
              style={{
                width: "100%", padding: "14px",
                background: "var(--arc-green)", color: "#000",
                fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 15,
                borderRadius: "var(--radius-sm)", border: "none",
                transition: "opacity 0.2s",
              }}
              onMouseEnter={e => (e.currentTarget.style.opacity = "0.85")}
              onMouseLeave={e => (e.currentTarget.style.opacity = "1")}
            >
              Pay with USDC →
            </button>
            <p style={{ textAlign: "center", fontSize: 11, color: "var(--arc-muted)", marginTop: 10, fontFamily: "var(--font-mono)" }}>
              Gas fees paid in USDC · Any chain · &lt;1s finality
            </p>
          </div>
        )}
      </aside>

      {showCheckout && <CheckoutModal onClose={() => setShowCheckout(false)} />}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
      `}</style>
    </>
  );
}

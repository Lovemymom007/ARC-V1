"use client";
import { useState } from "react";
import type { Product } from "@/lib/products";
import { useCart } from "@/components/CartContext";

export default function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  function handleAdd() {
    addItem({
      id: product.id,
      name: product.name,
      description: product.description,
      price: product.price,
      image: product.image,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <div style={{
      background: "var(--arc-card)",
      border: "1px solid var(--arc-border)",
      borderRadius: "var(--radius)",
      overflow: "hidden",
      display: "flex", flexDirection: "column",
      transition: "border-color 0.2s, transform 0.2s",
    }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLDivElement).style.borderColor = "var(--arc-border-hi)";
        (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)";
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.borderColor = "var(--arc-border)";
        (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
      }}
    >
      {/* Image placeholder */}
      <div style={{
        height: 200, background: "var(--arc-surface)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 48,
        borderBottom: "1px solid var(--arc-border)",
      }}>
        {product.category === "Apparel" ? "👕" : "🎁"}
      </div>

      <div style={{ padding: 20, flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <span style={{ fontSize: 11, color: "var(--arc-muted)", fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            {product.category}
          </span>
          <span style={{ fontSize: 11, color: product.stock > 20 ? "var(--arc-green)" : "#ff9800", fontFamily: "var(--font-mono)" }}>
            {product.stock > 0 ? `${product.stock} left` : "Sold out"}
          </span>
        </div>

        <h2 style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.01em", lineHeight: 1.3 }}>
          {product.name}
        </h2>
        <p style={{ fontSize: 13, color: "var(--arc-muted)", lineHeight: 1.5, flex: 1 }}>
          {product.description}
        </p>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 8 }}>
          <div>
            <span style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em" }}>
              ${product.price.toFixed(2)}
            </span>
            <span style={{ fontSize: 12, color: "var(--arc-muted)", marginLeft: 4, fontFamily: "var(--font-mono)" }}>
              USDC
            </span>
          </div>

          <button
            onClick={handleAdd}
            disabled={product.stock === 0}
            style={{
              background: added ? "var(--arc-green)" : "var(--arc-green-dim)",
              border: "1px solid var(--arc-green)",
              borderRadius: "var(--radius-sm)",
              color: added ? "#000" : "var(--arc-green)",
              padding: "8px 16px",
              fontFamily: "var(--font-display)",
              fontWeight: 700, fontSize: 13,
              transition: "all 0.2s",
              cursor: product.stock === 0 ? "not-allowed" : "pointer",
              opacity: product.stock === 0 ? 0.4 : 1,
            }}
          >
            {added ? "✓ Added" : "+ Add"}
          </button>
        </div>
      </div>
    </div>
  );
}

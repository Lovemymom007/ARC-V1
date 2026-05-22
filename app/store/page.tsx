import { PRODUCTS } from "@/lib/products";
import ProductCard from "@/components/ProductCard";
import CartDrawer from "@/components/CartDrawer";
import NavBar from "@/components/NavBar";

export default function StorePage() {
  return (
    <>
      <NavBar />
      <main style={{ maxWidth: 1120, margin: "0 auto", padding: "40px 24px 80px" }}>
        {/* Hero */}
        <section style={{ marginBottom: 64, textAlign: "center" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            background: "var(--arc-green-dim)", border: "1px solid var(--arc-green)",
            borderRadius: 999, padding: "4px 14px", fontSize: 12,
            color: "var(--arc-green)", fontWeight: 600, letterSpacing: "0.05em",
            marginBottom: 20,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--arc-green)", display: "inline-block", animation: "pulse 2s infinite" }} />
            LIVE ON ARC TESTNET
          </div>
          <h1 style={{ fontSize: "clamp(36px, 6vw, 72px)", fontWeight: 800, lineHeight: 1.05, letterSpacing: "-0.03em", marginBottom: 16 }}>
            Pay with<br />
            <span style={{ color: "var(--arc-green)" }}>Stablecoins.</span>
          </h1>
          <p style={{ fontSize: 18, color: "var(--arc-muted)", maxWidth: 480, margin: "0 auto" }}>
            Any chain. Any stablecoin. Gas paid in USDC. Finality in under 1 second.
          </p>
        </section>

        {/* Grid */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          gap: 20,
        }}>
          {PRODUCTS.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </main>

      <CartDrawer />

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </>
  );
}

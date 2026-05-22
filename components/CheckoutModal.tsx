"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/CartContext";
import type { SupportedChain, EstimateResponse } from "@/types";

const CHAINS: { id: SupportedChain; label: string; emoji: string }[] = [
  { id: "Arc_Testnet",        label: "Arc Testnet",       emoji: "🔵" },
  { id: "Ethereum_Sepolia",   label: "Ethereum Sepolia",  emoji: "⚫" },
  { id: "Base_Sepolia",       label: "Base Sepolia",      emoji: "🔷" },
  { id: "Arbitrum_Sepolia",   label: "Arbitrum Sepolia",  emoji: "🟠" },
  { id: "Polygon_Amoy_Testnet", label: "Polygon Amoy",   emoji: "🟣" },
];

type Step = "config" | "estimating" | "confirm" | "paying" | "done" | "error";

export default function CheckoutModal({ onClose }: { onClose: () => void }) {
  const { items, total, clearCart } = useCart();
  const router = useRouter();

  const [step, setStep] = useState<Step>("config");
  const [chain, setChain] = useState<SupportedChain>("Arc_Testnet");
  const [buyerAddress, setBuyerAddress] = useState("");
  const [buyerKey, setBuyerKey] = useState("");
  const [estimate, setEstimate] = useState<EstimateResponse | null>(null);
  const [orderId, setOrderId] = useState("");
  const [txHash, setTxHash] = useState("");
  const [explorerUrl, setExplorerUrl] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const isCrosschain = chain !== "Arc_Testnet";

  async function handleEstimate() {
    if (!buyerAddress || !buyerKey) {
      setErrorMsg("Please fill in wallet address and private key.");
      return;
    }
    setErrorMsg("");
    setStep("estimating");

    try {
      // 1. Create order
      const orderRes = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, buyerAddress, chain }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData.error);
      setOrderId(orderData.orderId);

      // 2. Estimate fees
      const estRes = await fetch("/api/checkout/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: total, chain }),
      });
      const estData = await estRes.json();
      if (!estRes.ok) throw new Error(estData.error);
      setEstimate(estData);
      setStep("confirm");
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Estimation failed");
      setStep("error");
    }
  }

  async function handlePay() {
    setStep("paying");
    try {
      const endpoint = isCrosschain
        ? "/api/checkout/pay-crosschain"
        : "/api/checkout/pay";

      const body = isCrosschain
        ? { orderId, buyerPrivateKey: buyerKey, sourceChain: chain }
        : { orderId, buyerPrivateKey: buyerKey, chain };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Payment failed");

      setTxHash(data.txHash || data.payment?.txHash || "");
      setExplorerUrl(data.explorerUrl || data.payment?.explorerUrl || "");
      setStep("done");
      clearCart();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Payment error");
      setStep("error");
    }
  }

  const boxStyle: React.CSSProperties = {
    position: "fixed", inset: 0, zIndex: 300,
    display: "flex", alignItems: "center", justifyContent: "center",
    padding: 16,
  };

  const modalStyle: React.CSSProperties = {
    background: "var(--arc-card)",
    border: "1px solid var(--arc-border-hi)",
    borderRadius: 16,
    width: "100%", maxWidth: 480,
    padding: 32,
    position: "relative",
    animation: "popIn 0.2s ease",
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "10px 14px",
    background: "var(--arc-surface)",
    border: "1px solid var(--arc-border)",
    borderRadius: 8, color: "var(--arc-text)",
    fontFamily: "var(--font-mono)", fontSize: 13,
    outline: "none",
  };

  const btnPrimary: React.CSSProperties = {
    width: "100%", padding: "13px",
    background: "var(--arc-green)", color: "#000",
    fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 15,
    borderRadius: 10, border: "none", cursor: "pointer",
    transition: "opacity 0.2s",
  };

  return (
    <>
      <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)", zIndex: 299 }} onClick={onClose} />
      <div style={boxStyle}>
        <div style={modalStyle}>
          <button onClick={onClose} style={{ position: "absolute", top: 16, right: 16, background: "none", color: "var(--arc-muted)", fontSize: 18 }}>✕</button>

          {/* ── STEP: config ── */}
          {step === "config" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div>
                <h2 style={{ fontWeight: 800, fontSize: 22, marginBottom: 4 }}>Checkout</h2>
                <p style={{ color: "var(--arc-muted)", fontSize: 14 }}>Pay with USDC from any chain</p>
              </div>

              <div style={{ background: "var(--arc-surface)", borderRadius: 10, padding: 16, border: "1px solid var(--arc-border)" }}>
                {items.map(i => (
                  <div key={i.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                    <span style={{ color: "var(--arc-muted)" }}>{i.name} × {i.qty}</span>
                    <span style={{ fontFamily: "var(--font-mono)" }}>${(i.price * i.qty).toFixed(2)}</span>
                  </div>
                ))}
                <div style={{ borderTop: "1px solid var(--arc-border)", marginTop: 10, paddingTop: 10, display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
                  <span>Total</span>
                  <span style={{ fontFamily: "var(--font-mono)", color: "var(--arc-green)" }}>${total} USDC</span>
                </div>
              </div>

              <div>
                <label style={{ fontSize: 12, color: "var(--arc-muted)", marginBottom: 6, display: "block", letterSpacing: "0.05em" }}>PAY FROM CHAIN</label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  {CHAINS.map(c => (
                    <button
                      key={c.id}
                      onClick={() => setChain(c.id)}
                      style={{
                        padding: "10px 12px", borderRadius: 8, fontSize: 13, fontWeight: 600,
                        background: chain === c.id ? "var(--arc-green-dim)" : "var(--arc-surface)",
                        border: `1px solid ${chain === c.id ? "var(--arc-green)" : "var(--arc-border)"}`,
                        color: chain === c.id ? "var(--arc-green)" : "var(--arc-text)",
                        textAlign: "left", cursor: "pointer",
                      }}
                    >
                      {c.emoji} {c.label}
                    </button>
                  ))}
                </div>
                {isCrosschain && (
                  <p style={{ fontSize: 12, color: "var(--arc-muted)", marginTop: 8, fontFamily: "var(--font-mono)" }}>
                    ↳ Will bridge via CCTP → Arc Testnet automatically
                  </p>
                )}
              </div>

              <div>
                <label style={{ fontSize: 12, color: "var(--arc-muted)", marginBottom: 6, display: "block", letterSpacing: "0.05em" }}>WALLET ADDRESS</label>
                <input style={inputStyle} placeholder="0x..." value={buyerAddress} onChange={e => setBuyerAddress(e.target.value)} />
              </div>

              <div>
                <label style={{ fontSize: 12, color: "var(--arc-muted)", marginBottom: 6, display: "block", letterSpacing: "0.05em" }}>PRIVATE KEY (testnet only)</label>
                <input style={inputStyle} type="password" placeholder="0x..." value={buyerKey} onChange={e => setBuyerKey(e.target.value)} />
                <p style={{ fontSize: 11, color: "var(--arc-muted)", marginTop: 6, fontFamily: "var(--font-mono)" }}>
                  ⚠ Use testnet keys only. In production: replace with Circle Modular Wallet / passkey.
                </p>
              </div>

              {errorMsg && <p style={{ color: "#ff5252", fontSize: 13 }}>{errorMsg}</p>}

              <button style={btnPrimary} onClick={handleEstimate}>
                Calculate fees →
              </button>
            </div>
          )}

          {/* ── STEP: estimating ── */}
          {step === "estimating" && (
            <div style={{ textAlign: "center", padding: "40px 0" }}>
              <div style={{ fontSize: 40, marginBottom: 16, animation: "spin 1s linear infinite", display: "inline-block" }}>⟳</div>
              <p style={{ color: "var(--arc-muted)" }}>Estimating network fees…</p>
            </div>
          )}

          {/* ── STEP: confirm ── */}
          {step === "confirm" && estimate && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div>
                <h2 style={{ fontWeight: 800, fontSize: 22, marginBottom: 4 }}>Confirm Payment</h2>
                <p style={{ color: "var(--arc-muted)", fontSize: 14 }}>Review before signing</p>
              </div>

              <div style={{ background: "var(--arc-surface)", borderRadius: 10, padding: 16, border: "1px solid var(--arc-border)", display: "flex", flexDirection: "column", gap: 10 }}>
                {[
                  ["Amount", `${total} USDC`],
                  ["Network fee", `${estimate.fee} USDC`],
                  ["Total", `${estimate.totalWithFee} USDC`],
                  ["Chain", isCrosschain ? `${chain} → Arc Testnet` : "Arc Testnet"],
                  ["Finality", "< 1 second"],
                ].map(([label, value]) => (
                  <div key={label} style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                    <span style={{ color: "var(--arc-muted)" }}>{label}</span>
                    <span style={{ fontFamily: "var(--font-mono)", fontWeight: label === "Total" ? 700 : 400, color: label === "Total" ? "var(--arc-green)" : "var(--arc-text)" }}>{value}</span>
                  </div>
                ))}
              </div>

              <button style={btnPrimary} onClick={handlePay}>
                {isCrosschain ? "Bridge & Pay →" : "Pay now →"}
              </button>
              <button onClick={() => setStep("config")} style={{ background: "none", color: "var(--arc-muted)", fontSize: 14, textDecoration: "underline" }}>
                ← Back
              </button>
            </div>
          )}

          {/* ── STEP: paying ── */}
          {step === "paying" && (
            <div style={{ textAlign: "center", padding: "40px 0" }}>
              <div style={{ fontSize: 40, marginBottom: 16, animation: "spin 1s linear infinite", display: "inline-block" }}>⟳</div>
              <p style={{ fontWeight: 700, marginBottom: 8 }}>{isCrosschain ? "Bridging & paying…" : "Processing payment…"}</p>
              <p style={{ color: "var(--arc-muted)", fontSize: 13 }}>ARC finality in under 1 second</p>
            </div>
          )}

          {/* ── STEP: done ── */}
          {step === "done" && (
            <div style={{ textAlign: "center", padding: "20px 0", display: "flex", flexDirection: "column", gap: 20 }}>
              <div style={{ fontSize: 56 }}>✅</div>
              <div>
                <h2 style={{ fontWeight: 800, fontSize: 24, color: "var(--arc-green)", marginBottom: 8 }}>Payment Confirmed!</h2>
                <p style={{ color: "var(--arc-muted)", fontSize: 14 }}>Your order is confirmed on-chain.</p>
              </div>

              {txHash && (
                <div style={{ background: "var(--arc-surface)", borderRadius: 10, padding: 14, border: "1px solid var(--arc-border)" }}>
                  <p style={{ fontSize: 12, color: "var(--arc-muted)", marginBottom: 6 }}>Transaction Hash</p>
                  <p style={{ fontFamily: "var(--font-mono)", fontSize: 12, wordBreak: "break-all", color: "var(--arc-green)" }}>{txHash}</p>
                </div>
              )}

              <div style={{ display: "flex", gap: 10 }}>
                {explorerUrl && (
                  <a href={explorerUrl} target="_blank" rel="noreferrer" style={{ flex: 1, padding: "12px", background: "var(--arc-green-dim)", border: "1px solid var(--arc-green)", borderRadius: 10, color: "var(--arc-green)", fontWeight: 700, fontSize: 14, textAlign: "center" }}>
                    View on ArcScan ↗
                  </a>
                )}
                <button
                  onClick={() => { onClose(); router.push(`/order/${orderId}`); }}
                  style={{ ...btnPrimary, flex: 1 }}
                >
                  View Order
                </button>
              </div>
            </div>
          )}

          {/* ── STEP: error ── */}
          {step === "error" && (
            <div style={{ textAlign: "center", padding: "20px 0", display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ fontSize: 48 }}>❌</div>
              <h2 style={{ fontWeight: 800, fontSize: 20, color: "#ff5252" }}>Payment Failed</h2>
              <p style={{ color: "var(--arc-muted)", fontSize: 14 }}>{errorMsg}</p>
              <button style={btnPrimary} onClick={() => setStep("config")}>Try again</button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes popIn {
          from { transform: scale(0.95); opacity: 0; }
          to   { transform: scale(1);    opacity: 1; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
}

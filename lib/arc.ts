// ============================================================
// ARC App Kit — core singleton & adapter helpers
// ============================================================
import { AppKit } from "@circle-fin/app-kit";
import { createViemAdapterFromPrivateKey } from "@circle-fin/adapter-viem-v2";
import type { SupportedChain } from "@/types";

// Singleton AppKit instance — reused across all API routes
let _kit: AppKit | null = null;

export function getKit(): AppKit {
  if (!_kit) {
    _kit = new AppKit();
  }
  return _kit;
}

// Merchant adapter — funded wallet that RECEIVES payments
export function getMerchantAdapter() {
  const privateKey = process.env.MERCHANT_PRIVATE_KEY;
  if (!privateKey) {
    throw new Error("MERCHANT_PRIVATE_KEY not set in environment variables");
  }
  return createViemAdapterFromPrivateKey({
    privateKey: privateKey as `0x${string}`,
  });
}

// Buyer adapter — created from their private key
// In production: use Circle Modular Wallets with passkeys instead
export function getBuyerAdapter(privateKey: string) {
  return createViemAdapterFromPrivateKey({
    privateKey: privateKey as `0x${string}`,
  });
}

// Chain label → ARC SDK chain identifier map
export const CHAIN_LABELS: Record<SupportedChain, string> = {
  Arc_Testnet: "Arc Testnet",
  Ethereum_Sepolia: "Ethereum Sepolia",
  Base_Sepolia: "Base Sepolia",
  Arbitrum_Sepolia: "Arbitrum Sepolia",
  Polygon_Amoy_Testnet: "Polygon Amoy",
};

// ArcScan explorer base URL
export const EXPLORER_BASE = "https://testnet.arcscan.app";

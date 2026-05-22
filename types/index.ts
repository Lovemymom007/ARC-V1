// ============================================================
// Shared TypeScript types for ARC eCommerce Checkout
// ============================================================

export type SupportedChain =
  | "Arc_Testnet"
  | "Ethereum_Sepolia"
  | "Base_Sepolia"
  | "Arbitrum_Sepolia"
  | "Polygon_Amoy_Testnet";

export type OrderStatus = "pending" | "paid" | "failed" | "refunded";

export interface CartItem {
  id: string;
  name: string;
  description: string;
  price: number; // USD value, mapped 1:1 to USDC
  qty: number;
  image?: string;
}

export interface Order {
  id: string;
  created_at: string;
  buyer_address: string;
  merchant_address: string;
  items: CartItem[];
  total_usdc: string;
  chain: SupportedChain;
  status: OrderStatus;
  tx_hash?: string;
  explorer_url?: string;
  paid_at?: string;
}

export interface CheckoutSessionResponse {
  orderId: string;
  totalUsdc: string;
  merchantAddress: string;
}

export interface EstimateResponse {
  fee: string;
  gas: string;
  gasPrice: string;
  totalWithFee: string;
}

export interface PaymentResponse {
  success: boolean;
  txHash?: string;
  explorerUrl?: string;
  error?: string;
}

export interface CrosschainPaymentResponse {
  bridge: { txHash?: string; explorerUrl?: string };
  payment: { txHash?: string; explorerUrl?: string };
  error?: string;
}

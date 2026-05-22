# ARC eCommerce Checkout Kit

Stablecoin-native checkout for any storefront — powered by **ARC Network**.  
Pay with USDC from Ethereum, Base, Arbitrum, Polygon, or Arc directly. Gas fees paid in USDC. Finality in under 1 second.

![ARC Store Screenshot](public/preview.png)

---

## Features

- ✅ **USDC checkout** — same-chain and crosschain (auto bridge via CCTP)
- ✅ **Gasless for users** — no ETH needed, fees in USDC
- ✅ **Sub-second finality** on Arc Testnet
- ✅ **Order tracking** — Supabase DB + live status page
- ✅ **ArcScan links** — every transaction links to the explorer
- ✅ **Multi-chain support** — Arc, Ethereum, Base, Arbitrum, Polygon Amoy (testnet)

---

## Tech Stack

| Layer     | Technology |
|-----------|-----------|
| Framework | Next.js 15 (App Router) |
| Blockchain | ARC Network App Kit SDK |
| Payments  | `kit.send()` + `kit.bridge()` |
| Wallets   | `@circle-fin/adapter-viem-v2` |
| Database  | Supabase (Postgres) |
| Hosting   | Vercel |

---

## Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/arc-ecommerce-checkout
cd arc-ecommerce-checkout
npm install
```

### 2. Set up Supabase

1. Create a free project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the contents of `supabase-schema.sql`
3. Copy your project URL and keys from **Settings → API**

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```bash
MERCHANT_PRIVATE_KEY=0xYourMerchantPrivateKey
MERCHANT_WALLET_ADDRESS=0xYourMerchantAddress
ARC_RPC_URL=https://rpc.testnet.arc.io
ARC_CHAIN_ID=5042002
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to `/store`.

---

## Deploying to Vercel

### Option A — Vercel CLI

```bash
npm i -g vercel
vercel
```

### Option B — GitHub Integration

1. Push this repo to GitHub
2. Go to [vercel.com/new](https://vercel.com/new) → Import your repo
3. Add all environment variables from `.env.example` in the Vercel dashboard
4. Click **Deploy** ✅

---

## Getting Testnet Funds

To test payments you need testnet USDC:

| Chain | Faucet |
|-------|--------|
| Arc Testnet | [faucet.testnet.arc.io](https://faucet.testnet.arc.io) |
| Ethereum Sepolia | [sepoliafaucet.com](https://sepoliafaucet.com) |
| Base Sepolia | [faucet.quicknode.com](https://faucet.quicknode.com/base/sepolia) |
| Arbitrum Sepolia | [faucet.arbitrum.io](https://faucet.arbitrum.io) |
| Polygon Amoy | [faucet.polygon.technology](https://faucet.polygon.technology) |

For testnet USDC specifically: [faucet.circle.com](https://faucet.circle.com)

---

## Project Structure

```
arc-ecommerce/
├── app/
│   ├── api/
│   │   ├── checkout/          # POST — create order
│   │   │   ├── estimate/      # POST — estimate fees
│   │   │   ├── pay/           # POST — same-chain payment
│   │   │   └── pay-crosschain/# POST — bridge + pay
│   │   └── order/[id]/        # GET — fetch order
│   ├── store/                 # Product listing page
│   ├── order/[id]/            # Order status page
│   ├── layout.tsx
│   ├── page.tsx               # Redirects → /store
│   └── globals.css
├── components/
│   ├── CartContext.tsx         # Global cart state
│   ├── CartDrawer.tsx          # Slide-out cart
│   ├── CheckoutModal.tsx       # Full payment flow UI
│   ├── NavBar.tsx
│   ├── OrderStatus.tsx
│   ├── ProductCard.tsx
│   └── Providers.tsx
├── lib/
│   ├── arc.ts                  # AppKit singleton + adapters
│   ├── products.ts             # Product catalog
│   └── supabase.ts             # DB helpers
├── types/
│   └── index.ts                # Shared TypeScript types
├── supabase-schema.sql         # Run once in Supabase SQL Editor
└── .env.example
```

---

## Production Checklist

Before going live, replace these testnet shortcuts:

- [ ] **Private key input** → integrate Circle Modular Wallets with passkeys (WebAuthn)
- [ ] **Testnet chains** → switch to mainnet chain IDs
- [ ] **Product images** → add real images to `/public/products/`
- [ ] **Products** → connect `lib/products.ts` to your CMS or database
- [ ] **RLS on Supabase** → enable Row Level Security on the `orders` table
- [ ] **Webhook verification** → add HMAC verification on webhook endpoints

---

## License

MIT — build anything.

---

Built with [ARC Network App Kit](https://docs.arc.io) · [Circle](https://developers.circle.com)

// ============================================================
// Product catalog — replace with your DB/CMS in production
// ============================================================
import type { CartItem } from "@/types";

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number; // USD / USDC price (1:1)
  image: string;
  category: string;
  stock: number;
}

export const PRODUCTS: Product[] = [
  {
    id: "arc-hoodie",
    name: "ARC Developer Hoodie",
    description: "Premium fleece hoodie with embroidered ARC logo. Built for builders.",
    price: 49.99,
    image: "/products/hoodie.png",
    category: "Apparel",
    stock: 50,
  },
  {
    id: "arc-tshirt",
    name: "ARC Testnet T-Shirt",
    description: "Soft cotton tee. 'I built on testnet' printed on the back.",
    price: 29.99,
    image: "/products/tshirt.png",
    category: "Apparel",
    stock: 100,
  },
  {
    id: "arc-cap",
    name: "Stablecoin Native Cap",
    description: "Unstructured dad hat. USDC-green brim. Gas fees not included.",
    price: 24.99,
    image: "/products/cap.png",
    category: "Apparel",
    stock: 75,
  },
  {
    id: "arc-sticker-pack",
    name: "ARC Sticker Pack",
    description: "10 holographic stickers. Decentralize your laptop.",
    price: 9.99,
    image: "/products/stickers.png",
    category: "Accessories",
    stock: 200,
  },
  {
    id: "arc-mug",
    name: "USDC Gas Mug",
    description: "Ceramic mug. 'My gas is stable' on one side, ARC logo on the other.",
    price: 19.99,
    image: "/products/mug.png",
    category: "Accessories",
    stock: 60,
  },
  {
    id: "arc-tote",
    name: "On-chain Tote Bag",
    description: "Heavy canvas tote. Carries more than your hardware wallet.",
    price: 14.99,
    image: "/products/tote.png",
    category: "Accessories",
    stock: 80,
  },
];

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function cartToUsdcTotal(items: CartItem[]): string {
  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  return total.toFixed(2);
}

import type { Metadata } from "next";
import "./globals.css";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: "ARC Store — Pay with Stablecoins",
  description: "Buy with USDC or EURC from any chain. Powered by ARC Network.",
  openGraph: {
    title: "ARC Store",
    description: "Stablecoin-native eCommerce on ARC Network",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

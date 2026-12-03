import type { Metadata, Viewport } from "next";
import { Chakra_Petch, JetBrains_Mono, Manrope } from "next/font/google";
import "./globals.css";
import { CartHydrator } from "@/components/CartHydrator";

const chakra = Chakra_Petch({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-chakra",
});
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

export const metadata: Metadata = {
  title: "Hirfa | Handmade Tunisian craft in 3D",
  description:
    "Pottery, brass, palm and leather from Tunisian workshops. Spin every piece before you buy it.",
};

export const viewport: Viewport = {
  themeColor: "#04060c",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${chakra.variable} ${manrope.variable} ${jetbrains.variable}`}>
      <body className="font-sans antialiased">
        <CartHydrator />
        {children}
      </body>
    </html>
  );
}

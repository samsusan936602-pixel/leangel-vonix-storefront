import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { merchant } from "@/config/merchant";

const display = Cormorant_Garamond({ subsets: ["latin"], variable: "--font-display", weight: ["400", "500", "600"] });
const sans = Manrope({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: { default: `${merchant.brandName} | Creative Projects for Adults`, template: `%s | ${merchant.brandName}` },
  description: "Creative projects for crochet, embroidery, painting, clay craft, and bookbinding.",
  icons: { icon: "/images/embroidery-kit.jpg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${display.variable} ${sans.variable}`}><Header/><main id="main">{children}</main><Footer/></body></html>;
}

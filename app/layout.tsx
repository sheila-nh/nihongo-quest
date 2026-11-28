import type { Metadata } from "next";
import { M_PLUS_Rounded_1c, Nunito } from "next/font/google";
import "./globals.css";

// Rounded, friendly fonts for the sweet anime look: Nunito for Latin text, M PLUS Rounded 1c for Japanese
const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"], weight: ["400", "600", "700", "800"] });
const rounded = M_PLUS_Rounded_1c({ variable: "--font-rounded-jp", subsets: ["latin"], weight: ["400", "500", "700", "800"], preload: false });

export const metadata: Metadata = {
  title: "Nihongo Quest",
  description: "Practise everyday Japanese with Sakura, an AI avatar running on a local Qwen model",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${nunito.variable} ${rounded.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import { Geist, Geist_Mono, VT323, Press_Start_2P } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/siteHeader";
import ScreenShake from "@/components/ScreenShake";
import Navbar from "@/components/Navbar";
import "@hackernoon/pixel-icon-library/fonts/iconfont.css";
import { CollectiblesProvider } from "@/components/collectibles/CollectiblesContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const pixelSans = VT323({
  variable: "--font-pixel-sans",
  weight: ['400']
});

const pixelMono = Press_Start_2P({
  variable: "--font-pixel-mono",
  subsets: ["latin"],
  weight: ['400'],
});

export const metadata: Metadata = {
  title: "Kyle Peppersack Portfolio",
  description:
    "Kyle Peppersack is a web developer. This game-themed portfolio presents his projects, skills and background.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${pixelSans.variable} ${pixelMono.variable} h-full antialiased`}
    >
      <body className="h-dvh flex flex-col overflow-hidden" >
        <CollectiblesProvider>
          <SiteHeader />
          <Navbar />

          <ScreenShake>
            <main className="flex-1 overflow-hidden min-h-0">{children}</main>
          </ScreenShake>
        </CollectiblesProvider>
      </body>
    </html>
  );
}

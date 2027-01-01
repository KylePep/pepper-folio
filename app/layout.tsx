import type { Metadata, Viewport } from "next";
import {
  Geist,
  Geist_Mono,
  VT323,
  Press_Start_2P,
  Cinzel_Decorative,
  Bungee,
  Pirata_One,
  Metal_Mania,
  Oswald,
} from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/siteHeader";
import ScreenShake from "@/components/ScreenShake";
import Navbar from "@/components/Navbar";
import "@hackernoon/pixel-icon-library/fonts/iconfont.css";
import { CollectiblesProvider } from "@/components/collectibles/CollectiblesContext";
import { ServiceWorkerRegistrar } from "@/components/ServiceWorkerRegistrar";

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

// Cartridge label fonts: each nav cart has its own title font, like different games' logos
const cartAbout = Cinzel_Decorative({ variable: "--font-cart-about", subsets: ["latin"], weight: ["900"] });
const cartWorks = Bungee({ variable: "--font-cart-works", subsets: ["latin"], weight: ["400"] });
const cartSkills = Pirata_One({ variable: "--font-cart-skills", subsets: ["latin"], weight: ["400"] });
const cartMore = Metal_Mania({ variable: "--font-cart-more", subsets: ["latin"], weight: ["400"] });
const cartRibbon = Oswald({ variable: "--font-cart-ribbon", subsets: ["latin"], weight: ["600"] });

const cartFonts = [cartAbout, cartWorks, cartSkills, cartMore, cartRibbon].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  title: "Kyle Peppersack Portfolio",
  description:
    "Kyle Peppersack is a web developer. This game-themed portfolio presents his projects, skills and background.",
  applicationName: "KylePep",
  appleWebApp: { title: "KylePep", statusBarStyle: "black" },
};

export const viewport: Viewport = {
  themeColor: "#1b1626",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${pixelSans.variable} ${pixelMono.variable} ${cartFonts} h-full antialiased`}
    >
      <body className="h-dvh flex flex-col overflow-hidden" >
        <ServiceWorkerRegistrar />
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

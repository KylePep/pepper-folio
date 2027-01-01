import type { MetadataRoute } from "next";

// Installable PWA: one home-screen tap to open the portfolio when showing it to someone.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Kyle Peppersack Portfolio",
    short_name: "KylePep",
    description: "A game-themed portfolio of Kyle Peppersack's projects, skills and background.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#1b1626",
    theme_color: "#1b1626",
    icons: [
      { src: "/pwa/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/pwa/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

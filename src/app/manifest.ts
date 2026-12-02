import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "KYC Verify",
    short_name: "KYC Verify",
    description: "Verify your identity in five short steps.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    lang: "en",
    theme_color: "#0b7d71",
    background_color: "#f6f8f8",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

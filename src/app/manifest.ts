import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "KRAAKIB — Handmade with love",
    short_name: "KRAAKIB",
    description: "منتجات يدوية بحب — كراكيب",
    start_url: "/ar",
    display: "standalone",
    background_color: "#FFF0CC",
    theme_color: "#00343C",
    icons: [
      { src: "/images/mascot.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}

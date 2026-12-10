import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Karakeeb — كراكيب",
    short_name: "Karakeeb",
    description: "قطع يدوية مصرية — ديكور وهدايا وقطع صغيرة معمولة بحب.",
    start_url: "/ar",
    display: "standalone",
    background_color: "#f8f5ef",
    theme_color: "#12292d",
    lang: "ar",
    dir: "rtl",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

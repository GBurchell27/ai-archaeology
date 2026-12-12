import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Atlas of early monuments",
    short_name: "Monuments",
    description: "Explore published archaeological sites and follow the Taş Tepeler tour.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0a0d12",
    theme_color: "#0a0d12",
    icons: [192, 512].map(size => ({
      src: `/atlas-${size}.png`, sizes: `${size}x${size}`, type: "image/png",
    })),
  };
}

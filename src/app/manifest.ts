import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "My Child Guide",
    short_name: "Child Guide",
    description: "A calm family support companion for understanding what helps your child.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f7f3",
    theme_color: "#173c48",
    orientation: "portrait-primary",
    categories: ["health", "lifestyle", "productivity"],
  };
}

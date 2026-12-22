import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/search?purpose=for-rent`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/search?purpose=for-sale`, changeFrequency: "daily", priority: 0.8 },
  ];
}

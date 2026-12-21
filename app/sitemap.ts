import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "hourly", priority: 1 },
    { url: `${SITE_URL}/search?purpose=for-rent`, changeFrequency: "hourly", priority: 0.8 },
    { url: `${SITE_URL}/search?purpose=for-sale`, changeFrequency: "hourly", priority: 0.8 },
  ];
}

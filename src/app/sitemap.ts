import { MetadataRoute } from "next";
import { BASE_URL } from "./seo-config";
import { routing } from "@/i18n/routing";

const SUPPORTED_LOCALES = routing.locales;
const DEFAULT_LOCALE = routing.defaultLocale;

// Define the routes with their relative priorities
const routes = [
  { path: "", priority: 1.0 },
  { path: "app", priority: 0.9 },
  { path: "legend", priority: 0.8 },
  { path: "contribute", priority: 0.8 },
  { path: "credits", priority: 0.7 },
];

function localizedUrl(locale: string, path: string): string {
  return path ? `${BASE_URL}/${locale}/${path}` : `${BASE_URL}/${locale}`;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return SUPPORTED_LOCALES.flatMap((locale) =>
    routes.map((route) => ({
      url: localizedUrl(locale, route.path),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: route.priority,
      alternates: {
        languages: {
          ...Object.fromEntries(
            SUPPORTED_LOCALES.map((supportedLocale) => [
              supportedLocale,
              localizedUrl(supportedLocale, route.path),
            ]),
          ),
          "x-default": localizedUrl(DEFAULT_LOCALE, route.path),
        },
      },
    })),
  );
}

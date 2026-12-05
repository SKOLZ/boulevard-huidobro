export const SITE_NAME = "Boulevard Huidobro";
export const SITE_URL = "https://www.boulevardhuidobro.com.ar";
export const SITE_DESCRIPTION =
  "Toda la informacion sobre el nuevo desarrollo de Gestión Integral de Urbanismo, Boulevard Huidobro.";

export const SITE_LOCATION = {
  lat: -34.5509328811259,
  lng: -58.486413889977,
} as const;

type PageHeadOptions = {
  path: string;
  title?: string;
  description?: string;
  image?: string;
  type?: "website" | "article";
};

export function pageHead({
  path,
  title,
  description = SITE_DESCRIPTION,
  image,
  type = "website",
}: PageHeadOptions) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
  const url = `${SITE_URL}${path}`;

  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      { property: "og:type", content: type },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      ...(image ? [{ property: "og:image", content: image }] : []),
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

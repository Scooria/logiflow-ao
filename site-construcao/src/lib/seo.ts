export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || "http://localhost:3000").replace(/\/$/, "");

export function absolute(path: string) {
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

type Settings = {
  companyName: string; legalName: string; seoDescription: string; phone: string; email: string;
  address: string; city: string; country: string; instagram: string; linkedin: string; facebook: string;
};

export function organizationJsonLd(s: Settings) {
  return {
    "@context": "https://schema.org",
    "@type": "GeneralContractor",
    "@id": `${siteUrl}/#empresa`,
    name: s.companyName,
    legalName: s.legalName || undefined,
    url: siteUrl,
    logo: absolute("/icon.svg"),
    image: absolute("/opengraph-image"),
    description: s.seoDescription,
    telephone: s.phone || undefined,
    email: s.email || undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: s.address || undefined,
      addressLocality: s.city,
      addressCountry: s.country === "Angola" ? "AO" : s.country,
    },
    areaServed: { "@type": "Country", name: "Angola" },
    sameAs: [s.instagram, s.linkedin, s.facebook].filter(Boolean),
  };
}

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absolute(it.path),
    })),
  };
}

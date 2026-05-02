import { useEffect } from "react";

const SITE = "https://gethired360.com";
const DEFAULT_OG = `${SITE}/opengraph.jpg`;

export interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  path?: string;
  image?: string;
  noindex?: boolean;
  type?: "website" | "article";
  jsonLd?: object | object[];
  googleVerification?: string;
  bingVerification?: string;
  twitterHandle?: string;
}

function setMeta(selector: string, attr: string, value: string) {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement("meta");
    const [, key, prop] = selector.match(/^meta\[(\w+)="([^"]+)"\]$/) || [];
    if (key && prop) el.setAttribute(key, prop);
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

function setLink(rel: string, href: string) {
  let el = document.head.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

const JSON_LD_ATTR = "data-seo-jsonld";

function setJsonLd(blocks: object[]) {
  document.head.querySelectorAll(`script[${JSON_LD_ATTR}]`).forEach((n) => n.remove());
  for (const block of blocks) {
    const s = document.createElement("script");
    s.setAttribute("type", "application/ld+json");
    s.setAttribute(JSON_LD_ATTR, "1");
    s.textContent = JSON.stringify(block);
    document.head.appendChild(s);
  }
}

export function SEO({
  title,
  description,
  keywords,
  path,
  image,
  noindex = false,
  type = "website",
  jsonLd,
  googleVerification,
  bingVerification,
  twitterHandle,
}: SEOProps) {
  useEffect(() => {
    const fullTitle = title
      ? `${title} | GetHired360`
      : "GetHired360 — Find Your Perfect Career Match in Pakistan";
    document.title = fullTitle;

    const url = path ? `${SITE}${path.startsWith("/") ? path : "/" + path}` : SITE + "/";
    const desc =
      description ||
      "Find the best jobs in Pakistan with GetHired360. Create your profile, explore opportunities, and get matched with top employers using smart technology.";
    const img = image || DEFAULT_OG;

    setMeta('meta[name="description"]', "content", desc);
    setMeta(
      'meta[name="robots"]',
      "content",
      noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-snippet:-1"
    );
    setLink("canonical", url);

    if (keywords) setMeta('meta[name="keywords"]', "content", keywords);
    if (googleVerification) setMeta('meta[name="google-site-verification"]', "content", googleVerification);
    if (bingVerification) setMeta('meta[name="msvalidate.01"]', "content", bingVerification);

    setMeta('meta[property="og:title"]', "content", fullTitle);
    setMeta('meta[property="og:description"]', "content", desc);
    setMeta('meta[property="og:url"]', "content", url);
    setMeta('meta[property="og:type"]', "content", type);
    setMeta('meta[property="og:image"]', "content", img);

    setMeta('meta[name="twitter:title"]', "content", fullTitle);
    setMeta('meta[name="twitter:description"]', "content", desc);
    setMeta('meta[name="twitter:image"]', "content", img);
    setMeta('meta[name="twitter:card"]', "content", "summary_large_image");
    if (twitterHandle) setMeta('meta[name="twitter:site"]', "content", twitterHandle);

    const blocks = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [];
    setJsonLd(blocks);
  }, [title, description, keywords, path, image, noindex, type, googleVerification, bingVerification, twitterHandle, JSON.stringify(jsonLd ?? null)]);

  return null;
}

// JobPosting JSON-LD builder per schema.org / Google Jobs requirements.
export function buildJobPostingJsonLd(job: {
  id: number;
  slug?: string | null;
  title: string;
  company: string;
  location?: string | null;
  description?: string | null;
  jobOverview?: string | null;
  requirements?: string | null;
  responsibilities?: string | null;
  benefits?: string | null;
  jobType?: string | null;
  workMode?: string | null;
  industry?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryNegotiable?: boolean;
  applicationDeadline?: string | null;
  createdAt?: string | null;
  requiredSkills?: string[];
}): object {
  const employmentTypeMap: Record<string, string> = {
    "full-time": "FULL_TIME",
    "fulltime": "FULL_TIME",
    "part-time": "PART_TIME",
    "parttime": "PART_TIME",
    "contract": "CONTRACTOR",
    "internship": "INTERN",
    "temporary": "TEMPORARY",
    "freelance": "CONTRACTOR",
  };
  const employmentType = job.jobType
    ? employmentTypeMap[job.jobType.toLowerCase()] || "OTHER"
    : undefined;

  const fullDesc = [job.jobOverview, job.description, job.responsibilities, job.requirements, job.benefits]
    .filter(Boolean)
    .join("\n\n");

  const jsonLd: any = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: fullDesc || job.title,
    identifier: {
      "@type": "PropertyValue",
      name: "GetHired360",
      value: String(job.id),
    },
    hiringOrganization: {
      "@type": "Organization",
      // Fall back to platform name if employer somehow saved an empty company.
      // Google rejects JobPosting entries with an empty hiringOrganization.name.
      name: job.company && job.company.trim() ? job.company.trim() : "GetHired360 Partner",
    },
    datePosted: job.createdAt ?? new Date().toISOString(),
    employmentType,
    industry: job.industry || undefined,
    skills: job.requiredSkills?.length ? job.requiredSkills.join(", ") : undefined,
    directApply: true,
    url: `https://gethired360.com/job/${job.slug || job.id}`,
  };

  // jobLocation (Google requires either jobLocation or jobLocationType=TELECOMMUTE)
  const isRemote = job.workMode && /remote/i.test(job.workMode);
  if (isRemote) {
    jsonLd.jobLocationType = "TELECOMMUTE";
    jsonLd.applicantLocationRequirements = { "@type": "Country", name: "Pakistan" };
  }
  if (job.location) {
    jsonLd.jobLocation = {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: job.location,
        addressCountry: "PK",
      },
    };
  }

  if (job.salaryMin && job.salaryMax) {
    jsonLd.baseSalary = {
      "@type": "MonetaryAmount",
      currency: "PKR",
      value: {
        "@type": "QuantitativeValue",
        minValue: job.salaryMin,
        maxValue: job.salaryMax,
        unitText: "MONTH",
      },
    };
  }

  if (job.applicationDeadline) {
    jsonLd.validThrough = job.applicationDeadline;
  } else {
    // Google requires validThrough; default to 60 days from posting
    const base = job.createdAt ? new Date(job.createdAt) : new Date();
    base.setDate(base.getDate() + 60);
    jsonLd.validThrough = base.toISOString();
  }

  return jsonLd;
}

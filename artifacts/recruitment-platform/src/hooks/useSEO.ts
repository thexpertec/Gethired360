import { useCMS } from "./useCMS";

export type PageKey = "home" | "jobs" | "forEmployers" | "services" | "contact";

const DEFAULT_GLOBAL = {
  defaultDescription:
    "Find the best jobs in Pakistan with GetHired360. Create your profile, explore opportunities, and get matched with top employers using smart technology.",
  defaultKeywords:
    "jobs in Pakistan, recruitment Pakistan, hiring platform, AI job matching, career portal, employer hiring, candidate profile, Lahore jobs, Karachi jobs, Islamabad jobs",
  ogImage: "https://gethired360.com/opengraph.jpg",
  twitterHandle: "@gethired360",
  googleVerification: "",
  bingVerification: "",
};

const DEFAULT_PAGES: Record<PageKey, { title: string; description: string; keywords: string }> = {
  home: {
    title: "GetHired360 — Find Your Perfect Career Match in Pakistan",
    description:
      "Find the best jobs in Pakistan with GetHired360. Create your profile, explore opportunities, and get matched with top employers using smart technology.",
    keywords:
      "jobs in Pakistan, recruitment Pakistan, job search, career portal, Islamabad jobs, Lahore jobs, Karachi jobs",
  },
  jobs: {
    title: "Browse Jobs in Pakistan",
    description:
      "Explore the latest job openings across Pakistan — software, marketing, sales, finance and more. AI-matched roles from top employers, updated daily.",
    keywords:
      "jobs in Pakistan, job openings, Islamabad jobs, Karachi jobs, Lahore jobs, tech jobs Pakistan, job search",
  },
  forEmployers: {
    title: "Hire Smarter With GetHired360 — Recruitment Agency for Business Owners",
    description:
      "GetHired360 is the smart hiring partner for Pakistani business owners. We source industry leaders, screen, interview and assess so you only meet the right candidates.",
    keywords:
      "hire in Pakistan, recruitment agency Pakistan, employer hiring platform, HR outsourcing Pakistan, staffing Pakistan",
  },
  services: {
    title: "Recruitment Services for Employers",
    description:
      "End-to-end recruitment solutions: candidate sourcing, vetting, interview scheduling, hiring reports and on-boarding support — built for employers in Pakistan.",
    keywords:
      "recruitment services Pakistan, hiring packages, HR services, staffing agency Pakistan, recruitment plans",
  },
  contact: {
    title: "Contact Us",
    description:
      "Get in touch with the GetHired360 team — we're here to help with hiring, candidate support, partnerships and product questions.",
    keywords: "contact GetHired360, recruitment agency contact, hiring support Pakistan",
  },
};

export interface SEOResult {
  title: string | undefined;
  description: string;
  keywords: string;
  ogImage: string | undefined;
  googleVerification: string | undefined;
  bingVerification: string | undefined;
  twitterHandle: string | undefined;
}

export function useSEO(page?: PageKey): SEOResult {
  const { cms } = useCMS();
  const cmsGlobal = (cms?.seo as any) || {};
  const cmsPages = cmsGlobal.pages || {};
  const global = { ...DEFAULT_GLOBAL, ...cmsGlobal };

  const def = page ? DEFAULT_PAGES[page] : null;
  const cmsPage = page ? (cmsPages[page] || {}) : {};

  return {
    title: (cmsPage.title || def?.title) || undefined,
    description: cmsPage.description || def?.description || global.defaultDescription,
    keywords: cmsPage.keywords || def?.keywords || global.defaultKeywords,
    ogImage: global.ogImage || undefined,
    googleVerification: global.googleVerification || undefined,
    bingVerification: global.bingVerification || undefined,
    twitterHandle: global.twitterHandle || undefined,
  };
}

export type PortfolioProject = {
  slug: string;
  name: string;
  client: string;
  category: string;
  tagline: string;
  heroImage: string;
  heroImageAlt: string;
  summary: string;
  challenge: string;
  approach: string;
  outcome: string;
  stats: { label: string; value: string }[];
  services: string[];
  /**
   * "product" = software JG Creative Tech built and runs itself; the case
   * study page then uses product wording (The Problem / How It Works /
   * What You Get / Built With) instead of client-engagement wording.
   * Defaults to "client".
   */
  kind?: "client" | "product";
  /** Public URL of the live app, shown as a "Visit live app" button. */
  liveUrl?: string;
  /** Small square product logo (96px) used in the footer. */
  logo?: string;
};

/**
 * Single source of truth for portfolio case studies. Used by both the
 * /portfolio listing page (card previews) and /portfolio/[slug] (full
 * case study). Keeping this in one place means the listing and detail
 * page can never drift out of sync.
 *
 * Copy here only states what the live products themselves say they do -
 * no invented results or client metrics.
 */
export const portfolioProjects: PortfolioProject[] = [
  {
    slug: "dispatchflow",
    name: "DispatchFlow",
    client: "JG Creative Tech",
    kind: "product",
    liveUrl: "https://dispatch-flow-beta.vercel.app",
    logo: "/products/dispatchflow-logo.png",
    category: "Fleet Operations SaaS",
    tagline: "Logistics management optimized for growing businesses",
    heroImage: "/portfolio/dispatchflow.png",
    heroImageAlt:
      "DispatchFlow app icon, a white delivery truck on a blue tile, over a network of route lines",
    summary:
      "A dispatcher-first operations console that brings fleet and delivery operations into one hub: live GPS tracking, route optimization, SLA reporting and customer feedback.",
    challenge:
      "Growing delivery and logistics businesses often run their fleets across spreadsheets, phone calls and chat groups, which makes it hard to see where every vehicle is or whether delivery promises are being kept.",
    approach:
      "DispatchFlow puts the dispatcher at the centre: one console to follow vehicles live, plan and optimize routes, and report against service-level targets. It is built with Next.js and Firebase and deployed on Vercel.",
    outcome:
      "Small and medium-sized businesses that run delivery or logistics fleets get live GPS tracking, route optimization, SLA reporting and a customer-feedback loop in a single hub, available as a live app.",
    stats: [
      { label: "Live Tracking", value: "GPS" },
      { label: "Routing", value: "Optimized" },
      { label: "Reporting", value: "SLA" },
    ],
    services: ["Next.js", "Firebase", "Live GPS Tracking", "Route Optimization", "SLA Reporting"],
  },
  {
    slug: "orbitos",
    name: "OrbitOS",
    client: "JG Creative Tech",
    kind: "product",
    liveUrl: "https://orbit-os-coral.vercel.app",
    logo: "/products/orbitos-logo.png",
    category: "Remote Operations SaaS",
    tagline: "The distributed operating system for remote-first companies",
    heroImage: "/portfolio/orbitos.png",
    heroImageAlt:
      "OrbitOS app icon, a ringed planet with a green moon on a blue tile, surrounded by orbit rings",
    summary:
      "A single calm cockpit for founders and operations leaders to track team health, runway, sprints, time zones, culture and compliance across the cities where their team works.",
    challenge:
      "Remote-first companies spread across cities and time zones tend to keep their health signals, runway, schedules and compliance evidence in separate tools, so no one has a single, trustworthy picture of the company.",
    approach:
      "OrbitOS combines an executive dashboard with a Company Health Index, sprint and runway tracking, time-zone scheduling with an overlap finder, team-culture tools, and SOC 2, GDPR, ISO 27001 and HIPAA control tracking in one workspace. It is built for Kenya and beyond, with M-Pesa and card payments, KRA eTIMS e-invoicing, and English, Kiswahili and French.",
    outcome:
      "Teams get one place to run sprints and runway, schedule across time zones, keep culture rituals going and stay audit-ready, with PDF and CSV reports and scheduled email digests. Plans range from small teams getting organized to regulated, multi-entity organizations.",
    stats: [
      { label: "Compliance Frameworks", value: "4" },
      { label: "Languages", value: "3" },
      { label: "Payments", value: "M-Pesa + Card" },
    ],
    services: ["Supabase", "M-Pesa & Card Payments", "KRA eTIMS", "Compliance Tracking", "Multilingual"],
  },
];

export function getPortfolioProject(slug: string): PortfolioProject | undefined {
  return portfolioProjects.find((project) => project.slug === slug);
}

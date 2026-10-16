import fs from "fs";
import path from "path";
import { getPortfolioProject, portfolioProjects } from "@/lib/portfolio";

describe("portfolio data", () => {
  it("contains exactly DispatchFlow and OrbitOS", () => {
    expect(portfolioProjects.map((p) => p.slug)).toEqual(["dispatchflow", "orbitos"]);
    expect(getPortfolioProject("dispatchflow")?.name).toBe("DispatchFlow");
    expect(getPortfolioProject("orbitos")?.name).toBe("OrbitOS");
  });

  it("no longer lists the removed projects", () => {
    for (const slug of ["sammy-dylax-logistics", "gm-global-ventures", "apex-realty"]) {
      expect(getPortfolioProject(slug)).toBeUndefined();
    }
  });

  it("links each project to its live https app", () => {
    expect(getPortfolioProject("dispatchflow")?.liveUrl).toBe("https://dispatch-flow-beta.vercel.app");
    expect(getPortfolioProject("orbitos")?.liveUrl).toBe("https://orbit-os-coral.vercel.app");
    for (const p of portfolioProjects) expect(p.liveUrl?.startsWith("https://")).toBe(true);
  });

  it("only references hero images that exist in public/", () => {
    for (const p of portfolioProjects) {
      expect(fs.existsSync(path.join(process.cwd(), "public", p.heroImage))).toBe(true);
      expect(p.heroImageAlt.length).toBeGreaterThan(10);
    }
  });

  it("is complete: every project has full case-study copy and three stats", () => {
    for (const p of portfolioProjects) {
      for (const field of ["summary", "challenge", "approach", "outcome", "category", "tagline"] as const) {
        expect(p[field].trim().length).toBeGreaterThan(20);
      }
      expect(p.stats).toHaveLength(3);
      expect(p.services.length).toBeGreaterThan(2);
      expect(p.kind).toBe("product");
    }
  });
});

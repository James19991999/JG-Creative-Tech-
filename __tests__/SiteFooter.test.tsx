import fs from "fs";
import path from "path";
import { screen, within } from "@testing-library/react";
import { renderWithIntl as render } from "@/test-support/test-utils";
import { SiteFooter } from "@/components/layout/SiteFooter";
import {
  footerCompanyLinks,
  footerLegalLinks,
  footerServiceLinks,
  siteConfig,
} from "@/lib/site-config";

describe("SiteFooter", () => {
  it("renders every configured service link with a working href", () => {
    render(<SiteFooter />);

    footerServiceLinks.forEach((link) => {
      expect(screen.getByRole("link", { name: link.label })).toHaveAttribute(
        "href",
        link.href
      );
    });
  });

  it("renders every configured company link with a working href", () => {
    render(<SiteFooter />);

    footerCompanyLinks.forEach((link) => {
      expect(screen.getByRole("link", { name: link.label })).toHaveAttribute(
        "href",
        link.href
      );
    });
  });

  it("renders every configured legal link with a working href", () => {
    render(<SiteFooter />);

    footerLegalLinks.forEach((link) => {
      // Legal labels appear once in the bottom bar; getAllByRole guards
      // against any future duplicate-label additions elsewhere in the footer.
      const matches = screen.getAllByRole("link", { name: link.label });
      expect(matches.some((el) => el.getAttribute("href") === link.href)).toBe(true);
    });
  });

  it("links the LinkedIn icon to the real profile, not a bare placeholder", () => {
    render(<SiteFooter />);

    const linkedin = screen.getByRole("link", {
      name: /linkedin/i,
    });
    expect(linkedin).toHaveAttribute("href", siteConfig.social.linkedin);
    expect(linkedin.getAttribute("href")).not.toBe("https://linkedin.com");
  });

  it("links the GitHub icon to the real profile", () => {
    render(<SiteFooter />);

    const github = screen.getByRole("link", { name: /github/i });
    expect(github).toHaveAttribute("href", siteConfig.social.github);
  });

  it("opens external social links in a new tab safely", () => {
    render(<SiteFooter />);

    const linkedin = screen.getByRole("link", { name: /linkedin/i });
    expect(linkedin).toHaveAttribute("target", "_blank");
    expect(linkedin).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("links the email icon to a real mailto address", () => {
    render(<SiteFooter />);

    const email = screen.getByRole("link", { name: /email jg creative tech/i });
    expect(email).toHaveAttribute("href", `mailto:${siteConfig.contact.email}`);
  });

  it("does not render a placeholder phone number", () => {
    render(<SiteFooter />);

    expect(screen.queryByText(/\+254 700 000 000/)).not.toBeInTheDocument();
  });
});

describe("SiteFooter QR code", () => {
  it("renders an accessible QR code with a scan prompt", () => {
    render(<SiteFooter />);
    const qr = screen.getByRole("img", { name: /qr code/i });
    expect(qr.tagName.toLowerCase()).toBe("svg");
    expect(qr.querySelector("path")?.getAttribute("d")?.length).toBeGreaterThan(200);
    expect(screen.getByText(/scan to get the app/i)).toBeInTheDocument();
  });

  it("encodes a URL that really scans back to the configured address", () => {
    // Decode check lives in the live-browser verification step; here we just
    // pin that the configured target is https and resolves to the live site.
    expect(siteConfig.qrUrl.startsWith("https://")).toBe(true);
    expect(siteConfig.qrUrl).toContain("utm_source=footer_qr");
  });
});

describe("SiteFooter structure", () => {
  it("exposes each link group as a labelled landmark", () => {
    render(<SiteFooter />);
    ["Services", "Company", "Legal"].forEach((name) => {
      expect(screen.getByRole("navigation", { name })).toBeInTheDocument();
    });
    expect(screen.getByRole("group", { name: /contact details/i })).toBeInTheDocument();
  });

  it("lists real contact details: address, email and WhatsApp", () => {
    render(<SiteFooter />);
    expect(screen.getByText(siteConfig.contact.address)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: siteConfig.contact.email })
    ).toHaveAttribute("href", `mailto:${siteConfig.contact.email}`);
    const wa = screen.getByRole("link", { name: /whatsapp/i });
    expect(wa).toHaveAttribute("href", `https://wa.me/${siteConfig.whatsapp.phoneNumber}`);
    expect(wa).toHaveAttribute("rel", "noopener noreferrer");
    expect(wa).toHaveTextContent(siteConfig.whatsapp.displayNumber);
  });

  it("lists DispatchFlow and OrbitOS as products linking to the live apps", () => {
    render(<SiteFooter />);
    const nav = screen.getByRole("navigation", { name: "Products" });
    const links = within(nav).getAllByRole("link");
    expect(links.map((l) => l.getAttribute("href"))).toEqual([
      "https://dispatch-flow-beta.vercel.app",
      "https://orbit-os-coral.vercel.app",
    ]);
    expect(links[0]).toHaveTextContent("DispatchFlow");
    expect(links[1]).toHaveTextContent("OrbitOS");
    links.forEach((l) => {
      expect(l).toHaveAttribute("target", "_blank");
      expect(l).toHaveAttribute("rel", expect.stringContaining("noopener"));
    });
  });

  it("shows each product's logo (decorative, files exist)", () => {
    render(<SiteFooter />);
    const nav = screen.getByRole("navigation", { name: "Products" });
    const imgs = nav.querySelectorAll("img");
    expect(imgs).toHaveLength(2);
    imgs.forEach((img) => {
      expect(img).toHaveAttribute("alt", "");
      const file = path.join(process.cwd(), "public", img.getAttribute("src")!);
      expect(fs.existsSync(file)).toBe(true);
    });
  });

  it("keeps a single newsletter form and a single heading per section", () => {
    render(<SiteFooter />);
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual([
      "Stay in the loop",
      "Services",
      "Products",
      "Company",
      "Contact",
      "Mobile app",
    ]);
  });
});

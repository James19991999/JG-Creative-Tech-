import { screen } from "@testing-library/react";
import { renderWithIntl as render } from "@/test-support/test-utils";
import { StoreBadges } from "@/components/StoreBadges";
import { SiteFooter } from "@/components/layout/SiteFooter";

describe("StoreBadges", () => {
  it("shows non-interactive 'Coming soon' badges while no store URL is set", () => {
    render(<StoreBadges stores={[{ key: "googlePlay", href: "" }, { key: "appStore", href: "" }]} />);
    expect(screen.getByText("Google Play")).toBeInTheDocument();
    expect(screen.getByText("App Store")).toBeInTheDocument();
    expect(screen.getAllByText(/coming soon/i)).toHaveLength(2);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("turns into a safe external link once a store URL is configured", () => {
    render(
      <StoreBadges
        stores={[
          { key: "googlePlay", href: "https://play.google.com/store/apps/details?id=example" },
          { key: "appStore", href: "" },
        ]}
      />
    );
    const link = screen.getByRole("link", { name: /google play/i });
    expect(link).toHaveAttribute("href", "https://play.google.com/store/apps/details?id=example");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getAllByText(/coming soon/i)).toHaveLength(1);
  });

  it("appears in the site footer", () => {
    render(<SiteFooter />);
    expect(screen.getByText("Google Play")).toBeInTheDocument();
    expect(screen.getByText("App Store")).toBeInTheDocument();
  });
});

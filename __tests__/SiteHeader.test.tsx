import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { usePathname } from "next/navigation";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { CommandPaletteProvider } from "@/components/CommandPalette";
import { renderWithIntl } from "@/test-support/test-utils";

jest.mock("next/navigation", () => ({
  usePathname: jest.fn(),
  useRouter: () => ({ push: jest.fn() }),
}));

function renderHeader(props: React.ComponentProps<typeof SiteHeader> = {}) {
  return renderWithIntl(
    <CommandPaletteProvider items={[]}>
      <SiteHeader {...props} />
    </CommandPaletteProvider>
  );
}

describe("SiteHeader", () => {
  beforeEach(() => {
    (usePathname as jest.Mock).mockReturnValue("/");
  });

  it("keeps the theme toggle in the header bar (not only inside the mobile menu)", async () => {
    const user = userEvent.setup();
    renderHeader();
    const toggle = await screen.findByRole("button", { name: /switch to (dark|light) mode/i });
    // Single toggle, outside the (closed) mobile drawer.
    expect(screen.getAllByRole("button", { name: /switch to (dark|light) mode/i })).toHaveLength(1);
    expect(toggle.closest("#mobile-nav-drawer")).toBeNull();
    const before = toggle.getAttribute("aria-label");
    await user.click(toggle);
    expect(screen.getByRole("button", { name: /switch to (dark|light) mode/i }).getAttribute("aria-label")).not.toBe(before);
  });

  it("renders the logo mark linking to home", () => {
    renderHeader();

    const logoLink = screen.getByRole("link", { name: "JG Creative Tech Solution — Home" });
    expect(logoLink).toHaveAttribute("href", "/");
  });

  it("renders all primary navigation links in the desktop nav", () => {
    renderHeader();

    const desktopNav = screen.getByRole("navigation", { name: "Primary" });
    expect(within(desktopNav).getByRole("link", { name: "Solutions" })).toBeInTheDocument();
    expect(within(desktopNav).getByRole("link", { name: "About" })).toBeInTheDocument();
    expect(within(desktopNav).getByRole("link", { name: "Portfolio" })).toBeInTheDocument();
    expect(within(desktopNav).getByRole("link", { name: "Contact" })).toBeInTheDocument();
  });

  it("renders the primary call to action, routing through the discovery step first", () => {
    renderHeader();

    const cta = screen.getByRole("link", { name: "Get Started" });
    expect(cta).toHaveAttribute("href", "/get-started/discovery");
  });

  it("marks the active link with aria-current in the desktop nav", () => {
    renderHeader({ activeHref: "/about" });

    const desktopNav = screen.getByRole("navigation", { name: "Primary" });
    const aboutLink = within(desktopNav).getByRole("link", { name: "About" });
    expect(aboutLink).toHaveAttribute("aria-current", "page");
  });

  it("does not mark inactive links with aria-current in the desktop nav", () => {
    renderHeader({ activeHref: "/about" });

    const desktopNav = screen.getByRole("navigation", { name: "Primary" });
    const solutionsLink = within(desktopNav).getByRole("link", { name: "Solutions" });
    expect(solutionsLink).not.toHaveAttribute("aria-current");
  });

  it("exposes a labeled navigation landmark", () => {
    renderHeader();

    expect(screen.getByRole("navigation", { name: "Primary" })).toBeInTheDocument();
  });

  it("hides the mobile drawer by default", () => {
    const { container } = renderHeader();

    const drawer = container.querySelector("#mobile-nav-drawer");
    expect(drawer).toHaveAttribute("aria-hidden", "true");
  });

  it("opens the mobile drawer when the hamburger button is clicked", async () => {
    const user = userEvent.setup();
    const { container } = renderHeader();

    await user.click(screen.getByRole("button", { name: "Open navigation menu" }));

    const drawer = container.querySelector("#mobile-nav-drawer");
    expect(drawer).toHaveAttribute("aria-hidden", "false");
  });

  it("exposes Client Portal alongside the primary pages inside the drawer", async () => {
    const user = userEvent.setup();
    renderHeader();

    await user.click(screen.getByRole("button", { name: "Open navigation menu" }));

    const drawer = screen.getByRole("navigation", { name: "Mobile" });
    expect(within(drawer).getByRole("link", { name: "Client Portal" })).toHaveAttribute(
      "href",
      "/client-portal"
    );
  });

  it("keeps the mobile drawer to a short, curated list", async () => {
    const user = userEvent.setup();
    renderHeader();

    await user.click(screen.getByRole("button", { name: "Open navigation menu" }));

    const drawer = screen.getByRole("navigation", { name: "Mobile" });
    const linkNames = within(drawer)
      .getAllByRole("link")
      .map((link) => link.textContent);

    expect(linkNames).toEqual([
      "Solutions",
      "About",
      "Portfolio",
      "Insights",
      "Contact",
      "Client Portal",
      "Book a Consultation",
    ]);
  });

  it("closes the drawer when the hamburger is toggled again", async () => {
    const user = userEvent.setup();
    const { container } = renderHeader();

    const toggle = screen.getByRole("button", { name: "Open navigation menu" });
    await user.click(toggle);
    expect(container.querySelector("#mobile-nav-drawer")).toHaveAttribute(
      "aria-hidden",
      "false"
    );

    await user.click(screen.getByRole("button", { name: "Close navigation menu" }));
    expect(container.querySelector("#mobile-nav-drawer")).toHaveAttribute(
      "aria-hidden",
      "true"
    );
  });
});

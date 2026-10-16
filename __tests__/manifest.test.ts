import fs from "fs";
import path from "path";
import manifest from "@/app/manifest";

describe("web app manifest (installability)", () => {
  const m = manifest();

  it("is a standalone app with a start URL and name", () => {
    expect(m.display).toBe("standalone");
    expect(m.start_url).toBe("/");
    expect(m.name).toBeTruthy();
    expect(m.short_name).toBeTruthy();
  });

  it("does not lock orientation, so tablets and desktop windows can rotate/resize", () => {
    expect((m as { orientation?: string }).orientation).toBeUndefined();
  });

  it("declares 192 and 512 icons, both 'any' and 'maskable'", () => {
    const icons = m.icons ?? [];
    for (const size of ["192x192", "512x512"]) {
      for (const purpose of ["any", "maskable"]) {
        expect(icons.some((i) => i.sizes === size && i.purpose === purpose)).toBe(true);
      }
    }
  });

  it("only references icon files that exist in public/", () => {
    for (const icon of m.icons ?? []) {
      if (icon.src.startsWith("/icons/")) {
        expect(fs.existsSync(path.join(process.cwd(), "public", icon.src))).toBe(true);
      }
    }
  });
});

import {
  clamp,
  formatETB,
  formatDate,
  formatNumber,
  initials,
  slugify,
} from "@/lib/format";

describe("storefront formatting", () => {
  it("formats Ethiopian Birr with no decimals", () => {
    expect(formatETB(24500)).toBe("ETB 24,500");
    expect(formatETB(0)).toBe("ETB 0");
    expect(formatETB(-120)).toBe("ETB 0");
    expect(formatETB(Number.NaN)).toBe("ETB 0");
  });

  it("formats plain numbers", () => {
    expect(formatNumber(1234.6)).toBe("1,235");
    expect(formatNumber(-4)).toBe("0");
  });

  it("formats dates defensively", () => {
    expect(formatDate("2026-12-15T10:00:00.000Z")).toMatch(/Dec 2026/);
    expect(formatDate("not-a-date")).toBe("—");
    expect(formatDate(null)).toBe("—");
  });

  it("slugifies product names", () => {
    expect(slugify("Habesha Hex Dumbbells 5–50 KG")).toBe(
      "habesha-hex-dumbbells-5-50-kg",
    );
    expect(slugify("  Cable Crossover  ")).toBe("cable-crossover");
    expect(slugify("!!!")).toBe("");
  });

  it("derives initials for avatars", () => {
    expect(initials("Habesha Iron")).toBe("HI");
    expect(initials("admin")).toBe("A");
    expect(initials("")).toBe("?");
  });

  it("clamps values into a range", () => {
    expect(clamp(-4, 0, 10)).toBe(0);
    expect(clamp(14, 0, 10)).toBe(10);
    expect(clamp(5, 0, 10)).toBe(5);
  });
});

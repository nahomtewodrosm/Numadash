import { translateDocument, translateText } from "@/lib/i18n";

describe("translateDocument", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    document.documentElement.lang = "en";
  });

  it("preserves React text updates after a translation pass", () => {
    const button = document.createElement("button");
    button.textContent = "Add";
    document.body.append(button);

    translateDocument("en");
    button.textContent = "Added to cart";
    translateDocument("en");

    expect(button).toHaveTextContent("Added to cart");
  });

  it("translates a dynamic added-to-cart update", () => {
    const button = document.createElement("button");
    button.textContent = "Add";
    document.body.append(button);

    translateDocument("am");
    button.textContent = "Added to cart";
    translateDocument("am");

    expect(button).toHaveTextContent("ወደ ጋሪ ተጨምሯል");
  });

  it("translates the shop introduction paragraph", () => {
    expect(
      translateText(
        "Commercial-grade equipment, built in Addis Ababa. Prices, stock and delivery options are posted live by the workshop admin.",
        "am",
      ),
    ).toBe(
      "በአዲስ አበባ የተሰራ የንግድ ደረጃ መሳሪያ። ዋጋዎች፣ ክምችት እና የማድረሻ አማራጮች በስራ ቦታው አስተዳዳሪ በቀጥታ ይለጠፋሉ።",
    );
  });
});

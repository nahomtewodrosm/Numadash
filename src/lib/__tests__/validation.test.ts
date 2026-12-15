import {
  contactInputSchema,
  loginSchema,
  normalizeTelegram,
  orderInputSchema,
  productInputSchema,
  toFieldErrors,
} from "@/lib/validation";

const validProduct = {
  name: "Habesha Hex Dumbbells",
  category: "Free Weights",
  price: 24500,
};

describe("productInputSchema", () => {
  it("applies safe defaults", () => {
    const result = productInputSchema.parse(validProduct);
    expect(result.slug).toBe("");
    expect(result.images).toEqual([]);
    expect(result.stock).toBe(0);
    expect(result.featured).toBe(false);
    expect(result.active).toBe(true);
    expect(result.compareAtPrice).toBeNull();
  });

  it("accepts images, delivery options and specs", () => {
    const result = productInputSchema.parse({
      ...validProduct,
      images: ["/products/dumbbells.jpg"],
      stock: 12,
      deliveryOptions: [
        { id: "pickup", label: "Workshop pickup", fee: 0, estimate: "24h" },
      ],
      specs: [{ label: "Range", value: "5–50 kg" }],
      featured: true,
    });
    expect(result.images).toHaveLength(1);
    expect(result.deliveryOptions[0]?.label).toBe("Workshop pickup");
    expect(result.specs[0]?.value).toBe("5–50 kg");
  });

  it("rejects negative prices and missing names", () => {
    expect(
      productInputSchema.safeParse({ ...validProduct, price: -1 }).success,
    ).toBe(false);
    expect(
      productInputSchema.safeParse({ ...validProduct, name: "" }).success,
    ).toBe(false);
  });

  it("limits a product to five images", () => {
    const result = productInputSchema.safeParse({
      ...validProduct,
      images: Array.from({ length: 6 }, () => "/products/x.jpg"),
    });
    expect(result.success).toBe(false);
  });
});

describe("orderInputSchema", () => {
  const validOrder = {
    items: [{ productId: "abc123", quantity: 2 }],
    customer: {
      name: "Abel Tesfaye",
      phone: "+251 911 123 456",
      telegram: "@abel",
    },
  };

  it("accepts a valid order and defaults optional fields", () => {
    const result = orderInputSchema.parse(validOrder);
    expect(result.items[0]?.quantity).toBe(2);
    expect(result.deliveryLabel).toBe("");
    expect(result.note).toBe("");
  });

  it("requires at least one item", () => {
    expect(
      orderInputSchema.safeParse({ ...validOrder, items: [] }).success,
    ).toBe(false);
  });

  it("rejects bad Telegram handles and short phone numbers", () => {
    expect(
      orderInputSchema.safeParse({
        ...validOrder,
        customer: { ...validOrder.customer, telegram: "bad handle!" },
      }).success,
    ).toBe(false);
    expect(
      orderInputSchema.safeParse({
        ...validOrder,
        customer: { ...validOrder.customer, phone: "12" },
      }).success,
    ).toBe(false);
  });
});

describe("contactInputSchema", () => {
  it("accepts a message with at least one contact channel", () => {
    const result = contactInputSchema.parse({
      name: "Sara",
      telegram: "@sara",
      message: "Do you deliver to Hawassa?",
    });
    expect(result.name).toBe("Sara");
  });

  it("rejects a message with no contact channel", () => {
    const result = contactInputSchema.safeParse({
      name: "Sara",
      message: "Do you deliver to Hawassa?",
    });
    expect(result.success).toBe(false);
  });

  it("rejects short messages", () => {
    expect(
      contactInputSchema.safeParse({
        name: "Sara",
        email: "sara@example.com",
        message: "Hi",
      }).success,
    ).toBe(false);
  });
});

describe("loginSchema", () => {
  it("requires an identifier and password", () => {
    expect(
      loginSchema.safeParse({ identifier: "", password: "12345678" }).success,
    ).toBe(false);
    expect(
      loginSchema.safeParse({ identifier: "admin@habeshairon.com", password: "" })
        .success,
    ).toBe(false);
  });
});

describe("normalizeTelegram", () => {
  it("normalises handles and t.me links", () => {
    expect(normalizeTelegram("https://t.me/habesha_iron")).toBe(
      "@habesha_iron",
    );
    expect(normalizeTelegram("@habesha_iron")).toBe("@habesha_iron");
    expect(normalizeTelegram("habesha_iron/")).toBe("@habesha_iron");
    expect(normalizeTelegram("   ")).toBe("");
  });
});

describe("toFieldErrors", () => {
  it("keeps the first error per field path", () => {
    const result = productInputSchema.safeParse({
      ...validProduct,
      price: -1,
    });
    expect(result.success).toBe(false);
    if (result.success) return;

    const errors = toFieldErrors(result.error);
    expect(errors.price).toBeDefined();
  });
});

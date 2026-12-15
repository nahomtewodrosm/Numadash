import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is missing. Add it to .env first.");
  process.exit(1);
}

let dbName = process.env.MONGODB_DB;
if (!dbName) {
  try {
    dbName = new URL(uri).pathname.replace(/^\//, "") || "habesha-iron";
  } catch {
    dbName = "habesha-iron";
  }
}

const delivery = {
  addis: {
    id: "addis-delivery",
    label: "Addis Ababa delivery",
    fee: 500,
    estimate: "1–2 working days",
  },
  nationwide: {
    id: "nationwide",
    label: "Nationwide courier",
    fee: 1200,
    estimate: "3–5 working days",
  },
  pickup: {
    id: "pickup",
    label: "Workshop pickup — Merkato",
    fee: 0,
    estimate: "Ready in 24 hours",
  },
};

const products = [
  {
    name: "HI Dumbbell Rack — 10 Pair",
    slug: "hi-dumbbell-rack-10-pair",
    category: "Storage & Racks",
    description:
      "A welded, powder-coated dumbbell rack built for busy floors. Two tiers, 10 pairs, reinforced saddles and a footprint that keeps your training area tight. Built in our Addis workshop from 3 mm steel.",
    price: 42000,
    compareAtPrice: 49000,
    images: ["/products/power-rack.jpg"],
    stock: 6,
    deliveryOptions: [
      { ...delivery.addis, fee: 800 },
      { ...delivery.nationwide, fee: 1800 },
      delivery.pickup,
    ],
    specs: [
      { label: "Capacity", value: "10 pairs / 500 kg" },
      { label: "Steel", value: "3 mm powder-coated" },
      { label: "Footprint", value: "120 × 60 × 90 cm" },
    ],
    featured: true,
    active: true,
  },
  {
    name: "Habesha Hex Dumbbells 5–50 KG",
    slug: "habesha-hex-dumbbells-5-50",
    category: "Free Weights",
    description:
      "Rubber-coated hex heads, chrome knurled handles and a weight range that covers warm-ups through heavy pressing. Sold as a full set with a stand-ready footprint. The head shape stops rolling and protects your floor.",
    price: 24500,
    compareAtPrice: 28000,
    images: ["/products/dumbbells.jpg"],
    stock: 18,
    deliveryOptions: [delivery.addis, delivery.nationwide, delivery.pickup],
    specs: [
      { label: "Range", value: "5–50 kg per pair" },
      { label: "Handle", value: "Chrome, knurled" },
      { label: "Head", value: "Rubber hex" },
    ],
    featured: true,
    active: true,
  },
  {
    name: "Cable Crossover Station",
    slug: "cable-crossover-station",
    category: "Strength",
    description:
      "Dual adjustable pulleys, 90 kg stacks and a compact frame that fits a serious home gym or a commercial floor. Smooth sealed bearings, laser-cut weight indicators and a full accessory pack included.",
    price: 145000,
    compareAtPrice: 168000,
    images: ["/products/cable-crossover.jpg"],
    stock: 3,
    deliveryOptions: [
      { ...delivery.addis, fee: 1500, estimate: "2–3 working days" },
      { ...delivery.nationwide, fee: 2600, estimate: "4–6 working days" },
      delivery.pickup,
    ],
    specs: [
      { label: "Stacks", value: "2 × 90 kg" },
      { label: "Pulleys", value: "18-position adjustable" },
      { label: "Warranty", value: "5 years frame" },
    ],
    featured: true,
    active: true,
  },
  {
    name: "Olympic Barbell + Bumper Set",
    slug: "olympic-barbell-bumper-set",
    category: "Free Weights",
    description:
      "A 20 kg Olympic bar with 120 kg of rubber bumper plates. Needle-bearing sleeves, dual knurling marks and a finish that survives daily snatches and cleans. Plates are sold as a set and ship strapped.",
    price: 58000,
    compareAtPrice: null,
    images: ["/products/bench.jpg"],
    stock: 9,
    deliveryOptions: [
      { ...delivery.addis, fee: 900 },
      { ...delivery.nationwide, fee: 2000 },
      delivery.pickup,
    ],
    specs: [
      { label: "Bar", value: "20 kg / 220 cm" },
      { label: "Plates", value: "120 kg bumper set" },
      { label: "Sleeves", value: "Needle bearing" },
    ],
    featured: true,
    active: true,
  },
  {
    name: "HI Core Training Kit",
    slug: "hi-core-training-kit",
    category: "Accessories",
    description:
      "A thick non-slip training mat, resistance loop set and a compact ab wheel. Everything you need for floor work, warm-ups and rehab sessions in one roll-up bundle.",
    price: 6500,
    compareAtPrice: 8000,
    images: ["/products/kettlebells.jpg"],
    stock: 32,
    deliveryOptions: [delivery.addis, delivery.nationwide, delivery.pickup],
    specs: [
      { label: "Mat", value: "12 mm / 183 × 61 cm" },
      { label: "Loops", value: "3 resistance levels" },
      { label: "Extras", value: "Ab wheel included" },
    ],
    featured: false,
    active: true,
  },
  {
    name: "Treadmill T-900 Commercial",
    slug: "treadmill-t-900-commercial",
    category: "Cardio",
    description:
      "A commercial treadmill with a 4 HP AC motor, 160 kg user capacity and a low-impact deck. Built for hotel gyms, studios and high-traffic floors. Includes a simple maintenance kit and on-site setup in Addis.",
    price: 189000,
    compareAtPrice: 210000,
    images: ["/products/treadmill.jpg"],
    stock: 4,
    deliveryOptions: [
      { ...delivery.addis, fee: 2000, estimate: "2–3 working days + setup" },
      { ...delivery.nationwide, fee: 3500, estimate: "5–7 working days" },
      delivery.pickup,
    ],
    specs: [
      { label: "Motor", value: "4 HP AC" },
      { label: "Max user", value: "160 kg" },
      { label: "Speed", value: "0.8–20 km/h" },
    ],
    featured: true,
    active: true,
  },
];

async function main() {
  console.log(`Connecting to MongoDB database "${dbName}"…`);
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 10000 });
  const db = mongoose.connection.db;

  if (!db) throw new Error("MongoDB connection did not expose a database.");

  const adminEmail = (process.env.ADMIN_EMAIL ?? "admin@habeshairon.com").toLowerCase();
  const existingAdmin = await db.collection("admins").findOne({ email: adminEmail });
  if (!existingAdmin) {
    await db.collection("admins").insertOne({
      email: adminEmail,
      passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD ?? "12345678", 11),
      resetCodeHash: null,
      resetCodeExpires: null,
      lastLoginAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    console.log(`Seeded admin ${adminEmail}`);
  } else {
    console.log(`Admin ${adminEmail} already exists — password left untouched.`);
  }

  let inserted = 0;
  for (const product of products) {
    const result = await db.collection("products").updateOne(
      { slug: product.slug },
      {
        $setOnInsert: {
          ...product,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
      { upsert: true },
    );
    if (result.upsertedCount) inserted += 1;
  }

  console.log(
    `Products ready: ${products.length - inserted} existing, ${inserted} added.`,
  );
  console.log("Seed complete.");
  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error("Seed failed", error);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});

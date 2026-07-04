import { db } from "@/modules/shared/db";
import { NextResponse } from "next/server";
import { hashPassword } from "@/modules/shared/auth";

const categories = [
  {
    name: "Box Mods",
    slug: "box-mods",
    description:
      "Powerful and customizable box mod vape devices for advanced vapers who want full control over wattage, temperature, and airflow.",
    featured: true,
    sortOrder: 1,
  },
  {
    name: "Pod Systems",
    slug: "pod-systems",
    description:
      "Compact and easy-to-use pod systems perfect for beginners and on-the-go vaping. Refillable or pre-filled pod options available.",
    featured: true,
    sortOrder: 2,
  },
  {
    name: "E-Liquids",
    slug: "e-liquids",
    description:
      "Premium e-liquids in every flavor imaginable — from fruity blends and desserts to menthol and tobacco. Available in various nicotine strengths.",
    featured: true,
    sortOrder: 3,
  },
  {
    name: "Disposables",
    slug: "disposables",
    description:
      "Hassle-free disposable vapes with no charging or refilling needed. Just open, puff, and enjoy. Available in thousands of puffs.",
    featured: true,
    sortOrder: 4,
  },
  {
    name: "Accessories",
    slug: "accessories",
    description:
      "Everything you need to keep your vape running — replacement coils, batteries, chargers, cases, and more.",
    featured: true,
    sortOrder: 5,
  },
  {
    name: "CBD Vapes",
    slug: "cbd-vapes",
    description:
      "CBD-infused vaping products for wellness and relaxation. Lab-tested, hemp-derived CBD in convenient vape pens and pods.",
    featured: true,
    sortOrder: 6,
  },
];

const products = [
  // Box Mods
  {
    name: "ThunderStorm 200W Box Mod",
    slug: "thunderstorm-200w-box-mod",
    description:
      "Unleash massive clouds with the ThunderStorm 200W Box Mod. This dual-battery powerhouse features a vibrant 1.3-inch TFT color display, adjustable wattage up to 200W, and a comprehensive temperature control suite supporting Ni200, Ti, SS316, and TCR modes. The zinc alloy chassis with carbon fiber inlays feels premium in hand, while the intuitive UI makes it easy to dial in your perfect vape. Compatible with 25mm atomizers without overhang.",
    shortDesc: "200W dual battery, TFT display, full TC suite",
    price: 89.99,
    compareAtPrice: 119.99,
    images: JSON.stringify(["/images/box-mod.png"]),
    categorySlug: "box-mods",
    rating: 4.7,
    reviewCount: 234,
    stock: 45,
    featured: true,
    isBestSeller: true,
    isNewArrival: false,
    tags: JSON.stringify(["box mod", "200w", "temperature control", "dual battery"]),
  },
  {
    name: "CloudRider Pro Vape Kit",
    slug: "cloudrider-pro-vape-kit",
    description:
      "The CloudRider Pro is the ultimate all-in-one vape kit for intermediate to advanced vapers. Featuring a 3000mAh built-in battery, 100W max output, and the included CloudTank sub-ohm tank with mesh coils rated for 0.15Ω. The kit delivers exceptional flavor and dense vapor production. USB-C fast charging gets you back to vaping in under an hour. Available in 6 stunning colorways.",
    shortDesc: "100W kit, 3000mAh battery, includes sub-ohm tank",
    price: 129.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/box-mod.png"]),
    categorySlug: "box-mods",
    rating: 4.5,
    reviewCount: 156,
    stock: 30,
    featured: true,
    isBestSeller: false,
    isNewArrival: true,
    tags: JSON.stringify(["vape kit", "sub-ohm", "mesh coil", "usb-c"]),
  },
  {
    name: "VortexX 150W TC Mod",
    slug: "vortexx-150w-tc-mod",
    description:
      "The VortexX 150W brings precision temperature control vaping to a sleek, pocket-friendly form factor. Powered by a single 21700 battery (included), this mod offers 150W of power and supports wattage, bypass, and three TC modes. The 0.96-inch OLED screen displays all your settings clearly. Crafted from durable aluminum alloy with a soft-touch finish for a comfortable grip during extended sessions.",
    shortDesc: "150W single 21700, OLED screen, compact design",
    price: 74.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/box-mod.png"]),
    categorySlug: "box-mods",
    rating: 4.4,
    reviewCount: 98,
    stock: 60,
    featured: false,
    isBestSeller: false,
    isNewArrival: true,
    tags: JSON.stringify(["tc mod", "150w", "compact", "21700 battery"]),
  },
  {
    name: "Inferno Dual Battery Mod",
    slug: "inferno-dual-battery-mod",
    description:
      "Built for cloud chasers and flavor chasers alike, the Inferno Dual Battery Mod delivers up to 230W of raw power. The ergonomic design fits naturally in your hand, and the 2-inch color touchscreen provides an intuitive interface for adjusting all settings. Supports VW, VV, TC-SS, TC-TI, TC-NI, TCR, and bypass modes. Includes a silicone protective sleeve and USB-C cable.",
    shortDesc: "230W dual battery, 2\" touchscreen, 7 output modes",
    price: 99.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/box-mod.png"]),
    categorySlug: "box-mods",
    rating: 4.6,
    reviewCount: 187,
    stock: 35,
    featured: false,
    isBestSeller: true,
    isNewArrival: false,
    tags: JSON.stringify(["dual battery", "touchscreen", "230w", "cloud chaser"]),
  },

  // Pod Systems
  {
    name: "SlimPod Ultra Pod Kit",
    slug: "slimpod-ultra-pod-kit",
    description:
      "The SlimPod Ultra redefines portable vaping with its ultra-thin profile and powerful performance. The 1000mAh battery lasts all day, while the 3ml refillable pods feature a built-in 1.0Ω mesh coil for outstanding flavor. Draw-activated with no buttons to fiddle with — just inhale and enjoy. The magnetic pod connection ensures a secure fit and easy swapping. USB-C charging with LED indicator.",
    shortDesc: "1000mAh, 3ml refillable pods, draw-activated",
    price: 39.99,
    compareAtPrice: 54.99,
    images: JSON.stringify(["/images/pod-system.png"]),
    categorySlug: "pod-systems",
    rating: 4.8,
    reviewCount: 312,
    stock: 120,
    featured: true,
    isBestSeller: true,
    isNewArrival: false,
    tags: JSON.stringify(["pod kit", "refillable", "draw-activated", "ultra portable"]),
  },
  {
    name: "NanoPuff Closed Pod System",
    slug: "nanopuff-closed-pod-system",
    description:
      "Perfect for beginners, the NanoPuff uses convenient pre-filled pods with no mess or maintenance. Each pod contains 2ml of 5% nicotine salt e-liquid and lasts approximately 500 puffs. The device features a 400mAh battery, smooth auto-draw activation, and a sleek matte finish. Simply pop in a pod and you're ready to go. Available in 12+ flavors.",
    shortDesc: "Pre-filled pods, 5% nicotine salt, beginner-friendly",
    price: 29.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/pod-system.png"]),
    categorySlug: "pod-systems",
    rating: 4.3,
    reviewCount: 445,
    stock: 200,
    featured: false,
    isBestSeller: false,
    isNewArrival: true,
    tags: JSON.stringify(["closed pod", "nicotine salt", "beginner", "pre-filled"]),
  },
  {
    name: "AirFlow Open Pod Device",
    slug: "airflow-open-pod-device",
    description:
      "The AirFlow gives you the freedom to use any e-liquid with its refillable 2.5ml pods. The adjustable airflow system lets you choose between a tight MTL draw or a looser restricted DTL vape. Powered by an 800mAh battery with passthrough charging, so you can vape while it charges. The side-fill design makes refilling clean and simple. Compatible with both freebase and salt nic e-liquids.",
    shortDesc: "Adjustable airflow, refillable 2.5ml pod, passthrough charging",
    price: 44.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/pod-system.png"]),
    categorySlug: "pod-systems",
    rating: 4.5,
    reviewCount: 267,
    stock: 80,
    featured: false,
    isBestSeller: true,
    isNewArrival: false,
    tags: JSON.stringify(["open pod", "adjustable airflow", "MTL", "passthrough"]),
  },
  {
    name: "StealthPod Mini Kit",
    slug: "stealthpod-mini-kit",
    description:
      "True to its name, the StealthPod Mini is one of the smallest pod systems on the market. Measuring just 95mm x 20mm x 12mm, it slips effortlessly into any pocket. Despite its tiny size, it packs a 600mAh battery and features a 1.5ml refillable pod with a 0.8Ω coil. The minimalist design with no buttons provides a pure draw-activated experience. Perfect for stealth vaping on the go.",
    shortDesc: "Ultra-compact 95mm, 600mAh, no-button design",
    price: 34.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/pod-system.png"]),
    categorySlug: "pod-systems",
    rating: 4.2,
    reviewCount: 178,
    stock: 150,
    featured: true,
    isBestSeller: false,
    isNewArrival: false,
    tags: JSON.stringify(["mini pod", "stealth", "ultra compact", "draw-activated"]),
  },

  // E-Liquids
  {
    name: "Mystic Mango E-Liquid 60ml",
    slug: "mystic-mango-e-liquid-60ml",
    description:
      "Escape to a tropical paradise with Mystic Mango. This vibrant e-liquid captures the essence of ripe, juicy mangoes blended with a hint of creamy coconut. Made with premium USP-grade propylene glycol and vegetable glycerin in a 70/30 VG/PG ratio for massive clouds and intense flavor. Available in 0mg, 3mg, and 6mg nicotine strengths. Childproof cap and tamper-evident seal.",
    shortDesc: "Mango coconut blend, 70/30 VG/PG, 60ml bottle",
    price: 19.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/e-liquid.png"]),
    categorySlug: "e-liquids",
    rating: 4.8,
    reviewCount: 567,
    stock: 300,
    featured: true,
    isBestSeller: true,
    isNewArrival: false,
    tags: JSON.stringify(["e-liquid", "mango", "tropical", "fruit", "70VG"]),
  },
  {
    name: "Arctic Ice Menthol 60ml",
    slug: "arctic-ice-menthol-60ml",
    description:
      "Cool down with Arctic Ice Menthol, the ultimate refreshing vape. A crisp, clean menthol flavor that delivers an icy blast with every puff. Perfect as an all-day vape or mixed with fruit flavors for a chilled twist. Formulated with high-quality menthol crystals and premium base liquids. 70/30 VG/PG ratio. Available in 0mg, 3mg, 6mg, and 12mg nicotine strengths.",
    shortDesc: "Pure menthol blast, 70/30 VG/PG, 60ml bottle",
    price: 17.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/e-liquid.png"]),
    categorySlug: "e-liquids",
    rating: 4.6,
    reviewCount: 389,
    stock: 250,
    featured: false,
    isBestSeller: true,
    isNewArrival: false,
    tags: JSON.stringify(["e-liquid", "menthol", "ice", "refreshing", "all-day vape"]),
  },
  {
    name: "Blue Razz Explosion 100ml",
    slug: "blue-razz-explosion-100ml",
    description:
      "Get ready for a flavor explosion with Blue Razz! This best-selling e-liquid combines sweet blue raspberry with a tangy sour kick that'll make your taste buds dance. The 100ml chubby gorilla bottle is perfect for heavy vapers, offering incredible value. 80/20 VG/PG ratio for maximum cloud production. Only available in 3mg nicotine. Made in an ISO-certified clean room facility.",
    shortDesc: "Blue raspberry sour, 80/20 VG/PG, 100ml value size",
    price: 24.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/e-liquid.png"]),
    categorySlug: "e-liquids",
    rating: 4.7,
    reviewCount: 423,
    stock: 180,
    featured: true,
    isBestSeller: false,
    isNewArrival: true,
    tags: JSON.stringify(["e-liquid", "blue razz", "sour", "100ml", "value", "80VG"]),
  },
  {
    name: "Tropical Paradise Bundle 3x60ml",
    slug: "tropical-paradise-bundle-3x60ml",
    description:
      "Can't decide on just one flavor? The Tropical Paradise Bundle gives you three 60ml bottles of our most popular tropical e-liquids: Mystic Mango, Pineapple Punch, and Coconut Breeze. Each bottle features the same premium 70/30 VG/PG formula with your choice of nicotine strength. Save 20% compared to buying individually. Perfect for trying new flavors or stocking up on your favorites.",
    shortDesc: "3 tropical flavors, 3x60ml, save 20% bundle deal",
    price: 49.99,
    compareAtPrice: 59.97,
    images: JSON.stringify(["/images/e-liquid.png"]),
    categorySlug: "e-liquids",
    rating: 4.9,
    reviewCount: 198,
    stock: 75,
    featured: false,
    isBestSeller: false,
    isNewArrival: true,
    tags: JSON.stringify(["e-liquid", "bundle", "tropical", "value pack", "3-pack"]),
  },

  // Disposables
  {
    name: "PuffBar 5000 Disposable",
    slug: "puffbar-5000-disposable",
    description:
      "The PuffBar 5000 delivers an incredible 5000 puffs of smooth, flavorful vapor in a sleek disposable device. Pre-filled with 13ml of 5% nicotine salt e-liquid and powered by a 650mAh rechargeable battery via USB-C. Features a mesh coil for enhanced flavor production. Choose from over 20 delicious flavors including Blue Razz Ice, Watermelon Lush, and Strawberry Banana. No maintenance required — just vape and dispose.",
    shortDesc: "5000 puffs, 13ml, 5% nic salt, rechargeable USB-C",
    price: 14.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/disposable.png"]),
    categorySlug: "disposables",
    rating: 4.5,
    reviewCount: 892,
    stock: 500,
    featured: true,
    isBestSeller: true,
    isNewArrival: false,
    tags: JSON.stringify(["disposable", "5000 puffs", "rechargeable", "nicotine salt"]),
  },
  {
    name: "Crystal Clear 6000 Puffs",
    slug: "crystal-clear-6000-puffs",
    description:
      "See your e-liquid level at a glance with the Crystal Clear's transparent casing. This stylish disposable delivers up to 6000 puffs and features a unique dual mesh coil system for consistently rich flavor from the first puff to the last. Pre-filled with 15ml of premium 5% nicotine salt e-liquid. The 850mAh battery ensures reliable performance throughout. Available in 15+ vibrant colors and flavors.",
    shortDesc: "6000 puffs, transparent design, dual mesh coil",
    price: 18.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/disposable.png"]),
    categorySlug: "disposables",
    rating: 4.6,
    reviewCount: 567,
    stock: 350,
    featured: true,
    isBestSeller: false,
    isNewArrival: true,
    tags: JSON.stringify(["disposable", "6000 puffs", "transparent", "mesh coil"]),
  },
  {
    name: "Funky Republic Ti7000",
    slug: "funky-republic-ti7000",
    description:
      "The Funky Republic Ti7000 combines premium design with exceptional performance. Its smart LED display shows both e-liquid level and battery life at a glance. With 7000 puffs, a 17ml e-liquid capacity, and a 600mAh rechargeable battery, this disposable lasts longer than most. The Quaq tech mesh coil delivers consistently smooth flavor. ergonomic mouthpiece design for comfortable all-day use.",
    shortDesc: "7000 puffs, LED display, Quaq mesh coil, 17ml",
    price: 16.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/disposable.png"]),
    categorySlug: "disposables",
    rating: 4.7,
    reviewCount: 734,
    stock: 400,
    featured: false,
    isBestSeller: true,
    isNewArrival: false,
    tags: JSON.stringify(["disposable", "7000 puffs", "LED display", "Quaq tech"]),
  },
  {
    name: "ElfBar BC5000 Ultra",
    slug: "elfbar-bc5000-ultra",
    description:
      "The fan-favorite ElfBar BC5000 Ultra delivers up to 5000 puffs in a compact, pocket-friendly design. Featuring a 650mAh rechargeable battery, 13ml pre-filled e-liquid capacity, and dual mesh coil technology for enhanced flavor. The gradient colored body looks stunning and comes in 25+ flavors. USB-C fast charging means less downtime. 5% nicotine salt for a satisfying throat hit.",
    shortDesc: "5000 puffs, dual mesh coil, 25+ flavors, USB-C",
    price: 15.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/disposable.png"]),
    categorySlug: "disposables",
    rating: 4.4,
    reviewCount: 1023,
    stock: 600,
    featured: false,
    isBestSeller: false,
    isNewArrival: true,
    tags: JSON.stringify(["disposable", "elfbar", "5000 puffs", "gradient", "fast charge"]),
  },

  // Accessories
  {
    name: "Premium Coil Pack (5pc)",
    slug: "premium-coil-pack-5pc",
    description:
      "Keep your tank performing at its best with our Premium Coil Pack. This 5-pack of replacement mesh coils is compatible with most sub-ohm tanks and delivers exceptional flavor and vapor production. Available in 0.15Ω (direct lung) and 0.3Ω (restricted lung) resistances. Each coil is rated for 40-80W and features organic cotton wicking for pure, clean flavor. Factory-sealed for freshness.",
    shortDesc: "5-pack mesh coils, 0.15Ω or 0.3Ω, organic cotton",
    price: 19.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/accessories.png"]),
    categorySlug: "accessories",
    rating: 4.6,
    reviewCount: 456,
    stock: 200,
    featured: false,
    isBestSeller: true,
    isNewArrival: false,
    tags: JSON.stringify(["coils", "replacement", "mesh coil", "sub-ohm", "5-pack"]),
  },
  {
    name: "Vape Battery 3000mAh",
    slug: "vape-battery-3000mah",
    description:
      "Power your mod with confidence using our high-drain 3000mAh 18650 lithium battery. Tested and rated for continuous discharge up to 30A, making it ideal for high-wattage vaping. Features built-in protections against overcharging, over-discharging, and short circuits. Flat top design compatible with most box mods. Each battery is individually tested and comes with a protective plastic case.",
    shortDesc: "18650 3000mAh, 30A continuous discharge, protected",
    price: 24.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/accessories.png"]),
    categorySlug: "accessories",
    rating: 4.8,
    reviewCount: 234,
    stock: 100,
    featured: true,
    isBestSeller: false,
    isNewArrival: false,
    tags: JSON.stringify(["battery", "18650", "3000mAh", "high-drain", "30A"]),
  },
  {
    name: "Deluxe Carrying Case",
    slug: "deluxe-carrying-case",
    description:
      "Protect your investment with our Deluxe Carrying Case. The hard-shell EVA exterior provides excellent drop protection, while the customizable foam interior molds to fit your specific device, bottles, and accessories. Features a secure zipper closure, mesh pocket for small items, and an elastic strap to hold your mod in place. Compact enough for a jacket pocket yet spacious enough for a full setup.",
    shortDesc: "Hard-shell EVA, customizable foam, fits full setup",
    price: 29.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/accessories.png"]),
    categorySlug: "accessories",
    rating: 4.3,
    reviewCount: 145,
    stock: 60,
    featured: false,
    isBestSeller: false,
    isNewArrival: true,
    tags: JSON.stringify(["case", "carrying", "EVA", "protection", "travel"]),
  },
  {
    name: "USB-C Fast Charger",
    slug: "usb-c-fast-charger",
    description:
      "Charge your vape batteries faster with our USB-C Fast Charger. Compatible with all USB-C chargeable devices, this charger supports up to 2A charging current for rapid battery replenishment. Features intelligent charging IC that automatically stops when batteries are full, preventing overcharging. The compact design plugs directly into any USB-C port or power adapter. LED indicator shows charging status.",
    shortDesc: "USB-C 2A, smart charging IC, LED indicator",
    price: 12.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/accessories.png"]),
    categorySlug: "accessories",
    rating: 4.4,
    reviewCount: 321,
    stock: 150,
    featured: false,
    isBestSeller: true,
    isNewArrival: false,
    tags: JSON.stringify(["charger", "USB-C", "fast charging", "smart IC", "2A"]),
  },

  // CBD Vapes
  {
    name: "Calm CBD Vape Pen 500mg",
    slug: "calm-cbd-vape-pen-500mg",
    description:
      "Find your calm with our premium CBD Vape Pen. Each disposable pen contains 500mg of broad-spectrum CBD extract derived from organically grown US hemp. The natural terpene blend delivers a smooth, earthy flavor with subtle botanical notes. No THC, no fillers — just pure CBD goodness. Draws approximately 300 puffs. Lab-tested with Certificate of Analysis available. Compact and discreet for on-the-go wellness.",
    shortDesc: "500mg broad-spectrum CBD, 0% THC, 300 puffs",
    price: 34.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/cbd-vape.png"]),
    categorySlug: "cbd-vapes",
    rating: 4.7,
    reviewCount: 189,
    stock: 80,
    featured: true,
    isBestSeller: false,
    isNewArrival: false,
    tags: JSON.stringify(["CBD", "broad-spectrum", "wellness", "disposable", "0% THC"]),
  },
  {
    name: "Pure CBD E-Liquid 1000mg 30ml",
    slug: "pure-cbd-e-liquid-1000mg-30ml",
    description:
      "Our highest potency CBD e-liquid, packed with 1000mg of full-spectrum CBD in every 30ml bottle. Formulated with MCT oil as the carrier for maximum CBD absorption. The natural hemp flavor is smooth and clean. 50/50 VG/PG ratio works perfectly in any tank or pod system. Third-party lab tested for potency and purity. Available in Natural, Mint, and Lavender flavors. Zero THC.",
    shortDesc: "1000mg full-spectrum CBD, 30ml, MCT carrier oil",
    price: 44.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/cbd-vape.png"]),
    categorySlug: "cbd-vapes",
    rating: 4.8,
    reviewCount: 276,
    stock: 60,
    featured: false,
    isBestSeller: true,
    isNewArrival: false,
    tags: JSON.stringify(["CBD", "full-spectrum", "1000mg", "MCT oil", "lab tested"]),
  },
  {
    name: "Sleep Well CBD Disposable",
    slug: "sleep-well-cbd-disposable",
    description:
      "Drift off naturally with our Sleep Well CBD Disposable. Infused with 400mg CBD plus added melatonin, chamomile extract, and lavender terpenes specifically chosen to promote relaxation and restful sleep. The draw-activated device requires no buttons or settings — simply inhale 15-20 minutes before bed. Each pen provides approximately 250 puffs. Non-habit forming and drug-free alternative for better sleep.",
    shortDesc: "400mg CBD + melatonin, chamomile, lavender, sleep aid",
    price: 39.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/cbd-vape.png"]),
    categorySlug: "cbd-vapes",
    rating: 4.5,
    reviewCount: 134,
    stock: 50,
    featured: false,
    isBestSeller: false,
    isNewArrival: true,
    tags: JSON.stringify(["CBD", "sleep", "melatonin", "chamomile", "lavender", "wellness"]),
  },
  {
    name: "Full Spectrum CBD Pod 2-Pack",
    slug: "full-spectrum-cbd-pod-2-pack",
    description:
      "Compatible with most open-pod systems, our Full Spectrum CBD Pods make it easy to get your daily CBD. Each 2-pack contains two 1.5ml pods with 250mg of full-spectrum CBD per pod (500mg total). The 1.2Ω ceramic coil ensures consistent flavor and smooth vapor production. Features a natural hemp flavor with subtle earthy undertones. Third-party tested, GMP certified, and made from US-grown hemp.",
    shortDesc: "2-pack, 250mg CBD per pod, ceramic coil, open-pod compatible",
    price: 29.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/cbd-vape.png"]),
    categorySlug: "cbd-vapes",
    rating: 4.6,
    reviewCount: 98,
    stock: 70,
    featured: true,
    isBestSeller: false,
    isNewArrival: false,
    tags: JSON.stringify(["CBD", "pod", "full-spectrum", "ceramic coil", "GMP"]),
  },
];

const reviews = [
  // Box Mod reviews
  { productSlug: "thunderstorm-200w-box-mod", rating: 5, author: "Mike T.", comment: "This mod is an absolute beast. The TC mode is spot-on and the battery life is incredible. Best box mod I've owned." },
  { productSlug: "thunderstorm-200w-box-mod", rating: 4, author: "Alex R.", comment: "Great build quality and the screen is easy to read. Only wish it came with a carrying case." },
  { productSlug: "cloudrider-pro-vape-kit", rating: 5, author: "Jordan K.", comment: "Perfect starter kit for anyone getting into sub-ohm vaping. The included tank is excellent." },
  { productSlug: "inferno-dual-battery-mod", rating: 4, author: "Chris P.", comment: "The touchscreen is responsive and the 230W is more than enough. Solid mod for the price." },
  { productSlug: "vortexx-150w-tc-mod", rating: 5, author: "Sam W.", comment: "Incredibly compact for a 150W mod. Fits in my pocket and still delivers clouds." },

  // Pod System reviews
  { productSlug: "slimpod-ultra-pod-kit", rating: 5, author: "Jamie L.", comment: "Best pod system I've ever used. The flavor is amazing and battery lasts me 2 full days." },
  { productSlug: "slimpod-ultra-pod-kit", rating: 5, author: "Taylor S.", comment: "Switched from a box mod to this for convenience. Honestly, the vapor production is impressive for such a small device." },
  { productSlug: "nanopuff-closed-pod-system", rating: 4, author: "Morgan R.", comment: "Super easy to use. Great for beginners. The mango flavor is delicious." },
  { productSlug: "airflow-open-pod-device", rating: 5, author: "Casey B.", comment: "Love the adjustable airflow! Can go from tight MTL to a looser draw. Refilling is easy too." },
  { productSlug: "stealthpod-mini-kit", rating: 4, author: "Riley N.", comment: "So tiny I forget it's in my pocket. Perfect for nights out. Flavor is decent for the size." },

  // E-Liquid reviews
  { productSlug: "mystic-mango-e-liquid-60ml", rating: 5, author: "Drew M.", comment: "This is hands down the best mango vape juice I've tried. The coconut undertone makes it special." },
  { productSlug: "mystic-mango-e-liquid-60ml", rating: 5, author: "Quinn H.", comment: "Ordered 3 more bottles. It's that good. Perfect all-day vape for me." },
  { productSlug: "arctic-ice-menthol-60ml", rating: 5, author: "Avery F.", comment: "If you love menthol, this is THE juice. Clean, icy, and refreshing. Great cloud production too." },
  { productSlug: "blue-razz-explosion-100ml", rating: 4, author: "Blake G.", comment: "The sour kick is addictive. 100ml at this price is unbeatable value." },
  { productSlug: "tropical-paradise-bundle-3x60ml", rating: 5, author: "Peyton J.", comment: "All three flavors are fantastic. The bundle deal saved me a lot. Will buy again." },

  // Disposable reviews
  { productSlug: "puffbar-5000-disposable", rating: 5, author: "Charlie D.", comment: "These things last forever! The Blue Razz Ice flavor is my go-to. And being rechargeable is a game changer." },
  { productSlug: "puffbar-5000-disposable", rating: 4, author: "Dakota W.", comment: "Great value and tons of flavor options. Wish the battery was a bit bigger but the USB-C charging helps." },
  { productSlug: "crystal-clear-6000-puffs", rating: 5, author: "Emery S.", comment: "Love seeing the juice level! No more guessing when it's about to run out. Great flavors too." },
  { productSlug: "funky-republic-ti7000", rating: 5, author: "Finley C.", comment: "The LED display is so convenient. 7000 puffs is no joke — these last me almost 2 weeks." },
  { productSlug: "elfbar-bc5000-ultra", rating: 4, author: "Harper T.", comment: "Classic for a reason. Consistent flavor, reliable, and the gradient colors look cool." },

  // Accessory reviews
  { productSlug: "premium-coil-pack-5pc", rating: 5, author: "Indigo P.", comment: "These mesh coils are fantastic. Flavor is rich and they last a good 2-3 weeks each." },
  { productSlug: "vape-battery-3000mah", rating: 5, author: "Jules V.", comment: "Reliable batteries that hold their charge well. The 30A discharge handles my 200W mod easily." },
  { productSlug: "deluxe-carrying-case", rating: 4, author: "Kai R.", comment: "Fits my mod, 2 bottles, and spare coils perfectly. Great build quality for the price." },
  { productSlug: "usb-c-fast-charger", rating: 5, author: "Logan A.", comment: "Charges my batteries in half the time of my old charger. The smart cutoff gives me peace of mind." },

  // CBD Vape reviews
  { productSlug: "calm-cbd-vape-pen-500mg", rating: 5, author: "Marley K.", comment: "Really helps with my anxiety. The natural hemp flavor is pleasant and not harsh at all." },
  { productSlug: "pure-cbd-e-liquid-1000mg-30ml", rating: 5, author: "Nova E.", comment: "High potency and it works. I use this in my pod system and the effects are noticeable within minutes." },
  { productSlug: "sleep-well-cbd-disposable", rating: 4, author: "Oakley B.", comment: "The lavender chamomile blend is so relaxing. I've been sleeping much better since I started using this." },
  { productSlug: "full-spectrum-cbd-pod-2-pack", rating: 5, author: "Parker L.", comment: "Convenient way to get my daily CBD. Pods fit perfectly in my SlimPod. Great value too." },
];

export async function POST() {
  try {
    // Wrap the entire seed in a single transaction so the database
    // is either fully seeded or left unchanged on any failure.
    await db.$transaction(async (tx) => {
      // Clear existing data (order respects foreign keys)
      await tx.orderItem.deleteMany();
      await tx.order.deleteMany();
      await tx.cartItem.deleteMany();
      await tx.review.deleteMany();
      await tx.product.deleteMany();
      await tx.category.deleteMany();

      // Create categories
      const createdCategories: Record<string, string> = {};
      for (const cat of categories) {
        const created = await tx.category.create({ data: cat });
        createdCategories[cat.slug] = created.id;
      }

      // Create products
      for (const product of products) {
        const { categorySlug, ...productData } = product;
        await tx.product.create({
          data: {
            ...productData,
            categoryId: createdCategories[categorySlug],
          },
        });
      }

      // Create reviews
      const allProducts = await tx.product.findMany({
        select: { id: true, slug: true },
      });
      const productMap = new Map(allProducts.map((p) => [p.slug, p.id]));

      for (const review of reviews) {
        const productId = productMap.get(review.productSlug);
        if (productId) {
          const { productSlug, ...reviewData } = review;
          await tx.review.create({
            data: { ...reviewData, productId },
          });
        }
      }

      // Seed default super_admin user (idempotent)
      await tx.user.upsert({
        where: { email: "admin@zvape.com" },
        update: {},
        create: {
          name: "Admin",
          email: "admin@zvape.com",
          password: hashPassword("admin123"),
          role: "super_admin",
          active: true,
        },
      });
    }, {
      maxWait: 5000,
      timeout: 60000, // seed is a long batch — allow up to 60s
    });

    return NextResponse.json({
      message: "Database seeded successfully with vape products",
    });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json(
      { error: "Failed to seed database" },
      { status: 500 }
    );
  }
}
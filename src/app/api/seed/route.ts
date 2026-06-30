import { db } from "@/lib/db";
import { NextResponse } from "next/server";

const categories = [
  {
    name: "Electronics",
    slug: "electronics",
    description:
      "Discover the latest in technology, from laptops and smartphones to audio equipment and monitors.",
    featured: true,
    sortOrder: 1,
  },
  {
    name: "Fashion",
    slug: "fashion",
    description:
      "Explore trendy clothing, footwear, watches, and accessories for every style.",
    featured: true,
    sortOrder: 2,
  },
  {
    name: "Home & Kitchen",
    slug: "home-kitchen",
    description:
      "Transform your living space with smart appliances, lighting, and home decor.",
    featured: true,
    sortOrder: 3,
  },
  {
    name: "Sports & Outdoors",
    slug: "sports-outdoors",
    description:
      "Gear up for adventure with fitness equipment, hiking gear, and sports accessories.",
    featured: true,
    sortOrder: 4,
  },
  {
    name: "Beauty & Care",
    slug: "beauty-care",
    description:
      "Indulge in premium skincare, haircare, and wellness products for your self-care routine.",
    featured: true,
    sortOrder: 5,
  },
  {
    name: "Books & Media",
    slug: "books-media",
    description:
      "Expand your knowledge and entertain yourself with books, educational toys, and media.",
    featured: true,
    sortOrder: 6,
  },
];

const products = [
  // Electronics
  {
    name: "ProBook Ultra 15\" Laptop",
    slug: "probook-ultra-15-laptop",
    description:
      "Experience unparalleled performance with the ProBook Ultra 15\" Laptop. Featuring a stunning 15.6-inch 4K OLED display, the latest 13th Gen Intel Core i9 processor, 32GB DDR5 RAM, and a 1TB NVMe SSD. Whether you're editing 4K video, running complex simulations, or multitasking between dozens of tabs, this laptop handles it all with ease. The all-metal chassis is just 0.7 inches thin and weighs only 4.2 lbs, making it perfect for professionals on the go.",
    shortDesc: "15\" 4K OLED, Intel i9, 32GB RAM, 1TB SSD",
    price: 1299.99,
    compareAtPrice: 1499.99,
    images: JSON.stringify(["/images/laptop.png"]),
    categorySlug: "electronics",
    rating: 4.7,
    reviewCount: 128,
    stock: 45,
    featured: true,
    isBestSeller: true,
    isNewArrival: false,
    tags: JSON.stringify(["laptop", "computer", "tech", "intel", "4k"]),
  },
  {
    name: "SoundWave Pro Headphones",
    slug: "soundwave-pro-headphones",
    description:
      "Immerse yourself in crystal-clear audio with the SoundWave Pro Headphones. These premium over-ear headphones feature 40mm custom drivers, active noise cancellation with three transparency modes, and up to 40 hours of battery life. The memory foam ear cushions and lightweight design (only 280g) ensure all-day comfort. Supports Bluetooth 5.3 with multipoint connection for seamless switching between devices.",
    shortDesc: "Active noise cancellation, 40hr battery, Bluetooth 5.3",
    price: 249.99,
    compareAtPrice: 299.99,
    images: JSON.stringify(["/images/headphones.png"]),
    categorySlug: "electronics",
    rating: 4.8,
    reviewCount: 342,
    stock: 120,
    featured: true,
    isBestSeller: true,
    isNewArrival: true,
    tags: JSON.stringify([
      "headphones",
      "audio",
      "wireless",
      "noise-cancelling",
      "bluetooth",
    ]),
  },
  {
    name: "Galaxy Nova X Smartphone",
    slug: "galaxy-nova-x-smartphone",
    description:
      "The Galaxy Nova X Smartphone redefines mobile technology with its 6.7-inch Dynamic AMOLED 2X display running at 120Hz. Powered by the latest Snapdragon 8 Gen 3 processor with 12GB of RAM and 256GB of storage, it delivers flagship performance. The triple camera system (200MP main, 12MP ultrawide, 10MP telephoto with 3x optical zoom) captures stunning photos in any lighting. Features an in-display fingerprint sensor and 5000mAh battery with 65W fast charging.",
    shortDesc: "6.7\" AMOLED 120Hz, 200MP camera, 5000mAh battery",
    price: 899.99,
    compareAtPrice: 999.99,
    images: JSON.stringify(["/images/smartphone.png"]),
    categorySlug: "electronics",
    rating: 4.6,
    reviewCount: 89,
    stock: 75,
    featured: true,
    isBestSeller: false,
    isNewArrival: true,
    tags: JSON.stringify([
      "smartphone",
      "phone",
      "mobile",
      "galaxy",
      "5g",
      "camera",
    ]),
  },
  {
    name: "TechVision 4K Monitor",
    slug: "techvision-4k-monitor",
    description:
      "Elevate your workspace with the TechVision 4K Monitor. This 27-inch IPS panel delivers breathtaking 4K resolution (3840 x 2160) with 100% sRGB and 95% DCI-P3 color coverage. With a 165Hz refresh rate and 1ms response time, it's perfect for both creative professionals and gamers. Features include HDR600 support, USB-C with 90W power delivery, and an ergonomic stand with height, tilt, swivel, and pivot adjustments.",
    shortDesc: "27\" 4K IPS, 165Hz, HDR600, USB-C 90W",
    price: 549.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/laptop.png"]),
    categorySlug: "electronics",
    rating: 4.5,
    reviewCount: 67,
    stock: 30,
    featured: false,
    isBestSeller: false,
    isNewArrival: true,
    tags: JSON.stringify([
      "monitor",
      "display",
      "4k",
      "ips",
      "gaming",
      "usb-c",
    ]),
  },

  // Fashion
  {
    name: "Urban Runner Pro Sneakers",
    slug: "urban-runner-pro-sneakers",
    description:
      "Step into comfort and style with the Urban Runner Pro Sneakers. Designed for the modern urbanite, these sneakers feature a breathable knit upper, responsive cushioning midsole, and a durable rubber outsole with superior grip. The memory foam insole molds to your foot for personalized comfort. Available in multiple colorways, they pair perfectly with both casual and athletic wear.",
    shortDesc: "Breathable knit, responsive cushioning, memory foam insole",
    price: 129.99,
    compareAtPrice: 159.99,
    images: JSON.stringify(["/images/sneakers.png"]),
    categorySlug: "fashion",
    rating: 4.4,
    reviewCount: 215,
    stock: 200,
    featured: true,
    isBestSeller: true,
    isNewArrival: false,
    tags: JSON.stringify([
      "sneakers",
      "shoes",
      "footwear",
      "running",
      "casual",
    ]),
  },
  {
    name: "Chronos Elite Smartwatch",
    slug: "chronos-elite-smartwatch",
    description:
      "The Chronos Elite Smartwatch combines luxury craftsmanship with cutting-edge technology. Features a 1.4-inch AMOLED always-on display, titanium case, and sapphire crystal glass. Track over 100 workout modes, monitor heart rate, blood oxygen, and sleep quality. With 7-day battery life, built-in GPS, and 5ATM water resistance, it's ready for any adventure. Seamlessly syncs with both iOS and Android.",
    shortDesc: "Titanium case, AMOLED display, 7-day battery, GPS",
    price: 349.99,
    compareAtPrice: 399.99,
    images: JSON.stringify(["/images/watch.png"]),
    categorySlug: "fashion",
    rating: 4.6,
    reviewCount: 178,
    stock: 60,
    featured: true,
    isBestSeller: true,
    isNewArrival: true,
    tags: JSON.stringify([
      "smartwatch",
      "watch",
      "wearable",
      "fitness",
      "gps",
      "titanium",
    ]),
  },
  {
    name: "Classic Leather Jacket",
    slug: "classic-leather-jacket",
    description:
      "Crafted from premium full-grain leather, this Classic Leather Jacket is a timeless wardrobe essential. Features a tailored fit with zip-front closure, snap-button collar, and quilted lining for extra warmth. The interior pockets and adjustable waist tabs ensure both functionality and style. With proper care, this jacket only gets better with age, developing a beautiful patina over time.",
    shortDesc: "Full-grain leather, quilted lining, tailored fit",
    price: 189.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/sneakers.png"]),
    categorySlug: "fashion",
    rating: 4.3,
    reviewCount: 94,
    stock: 35,
    featured: true,
    isBestSeller: false,
    isNewArrival: false,
    tags: JSON.stringify([
      "jacket",
      "leather",
      "fashion",
      "outerwear",
      "classic",
    ]),
  },
  {
    name: "Aviator Sunglasses",
    slug: "aviator-sunglasses",
    description:
      "Soar in style with these Aviator Sunglasses featuring polarized lenses that eliminate glare while providing 100% UV protection. The lightweight metal frame with adjustable nose pads ensures a comfortable, secure fit for all face shapes. Comes with a premium hardshell case and microfiber cleaning cloth. Available in gold, silver, and black frame options.",
    shortDesc: "Polarized lenses, UV400 protection, metal frame",
    price: 79.99,
    compareAtPrice: 99.99,
    images: JSON.stringify(["/images/watch.png"]),
    categorySlug: "fashion",
    rating: 4.2,
    reviewCount: 156,
    stock: 150,
    featured: false,
    isBestSeller: false,
    isNewArrival: true,
    tags: JSON.stringify([
      "sunglasses",
      "eyewear",
      "aviator",
      "polarized",
      "uv-protection",
    ]),
  },

  // Home & Kitchen
  {
    name: "BrewMaster Pro Coffee Maker",
    slug: "brewmaster-pro-coffee-maker",
    description:
      "Start your mornings right with the BrewMaster Pro Coffee Maker. This programmable 12-cup coffee maker features a built-in grinder for the freshest taste, adjustable brew strength, and a thermal carafe that keeps coffee hot for up to 2 hours without a heating plate. The dual water window makes filling easy, and the auto-shutoff feature provides peace of mind. Compatible with both whole beans and pre-ground coffee.",
    shortDesc: "Built-in grinder, 12-cup thermal carafe, programmable",
    price: 199.99,
    compareAtPrice: 249.99,
    images: JSON.stringify(["/images/coffee-maker.png"]),
    categorySlug: "home-kitchen",
    rating: 4.5,
    reviewCount: 287,
    stock: 55,
    featured: true,
    isBestSeller: true,
    isNewArrival: false,
    tags: JSON.stringify([
      "coffee",
      "coffee-maker",
      "kitchen",
      "appliance",
      "grinder",
    ]),
  },
  {
    name: "LumiDesk LED Desk Lamp",
    slug: "lumidesk-led-desk-lamp",
    description:
      "Illuminate your workspace with the LumiDesk LED Desk Lamp. Featuring 5 color temperature modes (2700K-6500K) and 10 brightness levels, this lamp adapts to any task. The flexible gooseneck allows precise positioning, while the built-in USB charging port keeps your devices powered. The sleek, minimalist design complements any desk setup. Eye-care technology reduces flicker and blue light for comfortable extended use.",
    shortDesc: "5 color temps, 10 brightness levels, USB charging port",
    price: 89.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/desk-lamp.png"]),
    categorySlug: "home-kitchen",
    rating: 4.4,
    reviewCount: 134,
    stock: 80,
    featured: true,
    isBestSeller: false,
    isNewArrival: true,
    tags: JSON.stringify([
      "lamp",
      "desk-lamp",
      "led",
      "lighting",
      "office",
      "eye-care",
    ]),
  },
  {
    name: "Smart Home Hub",
    slug: "smart-home-hub",
    description:
      "Take control of your smart home with this powerful Smart Home Hub. Compatible with over 5,000 smart devices across 100+ brands including Philips Hue, Nest, Ring, and more. Features built-in Zigbee, Z-Wave, and Wi-Fi for seamless connectivity. The intuitive app and voice control compatibility with Alexa and Google Assistant make managing your home effortless. Set up automations, routines, and scenes with just a few taps.",
    shortDesc: "Zigbee, Z-Wave, Wi-Fi hub, 5000+ device compatibility",
    price: 149.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/desk-lamp.png"]),
    categorySlug: "home-kitchen",
    rating: 4.3,
    reviewCount: 98,
    stock: 40,
    featured: false,
    isBestSeller: true,
    isNewArrival: false,
    tags: JSON.stringify([
      "smart-home",
      "hub",
      "automation",
      "zigbee",
      "z-wave",
      "iot",
    ]),
  },
  {
    name: "Ceramic Plant Pot Set",
    slug: "ceramic-plant-pot-set",
    description:
      "Bring nature indoors with this elegant Ceramic Plant Pot Set. Includes 3 pots in graduated sizes (4\", 6\", and 8\" diameter) with matching saucers. Made from premium ceramic with a matte finish and drainage holes to promote healthy plant growth. The modern minimalist design suits any interior style, from bohemian to contemporary. Each pot is hand-finished for a unique touch.",
    shortDesc: "Set of 3 ceramic pots, drainage holes, modern design",
    price: 45.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/coffee-maker.png"]),
    categorySlug: "home-kitchen",
    rating: 4.6,
    reviewCount: 72,
    stock: 100,
    featured: false,
    isBestSeller: false,
    isNewArrival: true,
    tags: JSON.stringify([
      "planter",
      "pot",
      "ceramic",
      "home-decor",
      "garden",
      "indoor",
    ]),
  },

  // Sports & Outdoors
  {
    name: "FlexMat Premium Yoga Mat",
    slug: "flexmat-premium-yoga-mat",
    description:
      "Elevate your practice with the FlexMat Premium Yoga Mat. Made from eco-friendly TPE material, this 6mm thick mat provides exceptional cushioning and joint protection. The dual-layer non-slip surface ensures stability in every pose, from downward dog to handstand. Features alignment lines to help perfect your form. Includes a carrying strap for easy transport. Free from PVC, latex, and harmful chemicals.",
    shortDesc: "6mm TPE, non-slip, alignment lines, eco-friendly",
    price: 59.99,
    compareAtPrice: 79.99,
    images: JSON.stringify(["/images/yoga-mat.png"]),
    categorySlug: "sports-outdoors",
    rating: 4.7,
    reviewCount: 203,
    stock: 130,
    featured: true,
    isBestSeller: true,
    isNewArrival: false,
    tags: JSON.stringify([
      "yoga",
      "mat",
      "fitness",
      "exercise",
      "eco-friendly",
      "non-slip",
    ]),
  },
  {
    name: "Pro Basketball Official",
    slug: "pro-basketball-official",
    description:
      "Play like the pros with the Pro Basketball Official. This official-size and weight basketball (size 7, 29.5\") features a premium composite leather cover for superior grip and durability. The deep channel design enhances ball control, while the butyl bladder provides excellent air retention. Suitable for indoor and outdoor play. Meets all official league specifications.",
    shortDesc: "Official size 7, composite leather, indoor/outdoor",
    price: 39.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/yoga-mat.png"]),
    categorySlug: "sports-outdoors",
    rating: 4.3,
    reviewCount: 88,
    stock: 90,
    featured: false,
    isBestSeller: false,
    isNewArrival: true,
    tags: JSON.stringify([
      "basketball",
      "sports",
      "ball",
      "indoor",
      "outdoor",
      "official",
    ]),
  },
  {
    name: "TrailBlaze Hiking Boots",
    slug: "trailblaze-hiking-boots",
    description:
      "Conquer any trail with the TrailBlaze Hiking Boots. Built with a waterproof nubuck leather and mesh upper, these boots keep your feet dry in all conditions. The Vibram outsole provides exceptional traction on varied terrain, while the EVA midsole absorbs shock for all-day comfort. Features a padded collar and tongue, rustproof hardware, and a gusseted tongue to keep debris out. Available in men's and women's sizes.",
    shortDesc: "Waterproof, Vibram outsole, EVA midsole, nubuck leather",
    price: 179.99,
    compareAtPrice: 219.99,
    images: JSON.stringify(["/images/sneakers.png"]),
    categorySlug: "sports-outdoors",
    rating: 4.5,
    reviewCount: 112,
    stock: 45,
    featured: true,
    isBestSeller: false,
    isNewArrival: false,
    tags: JSON.stringify([
      "boots",
      "hiking",
      "outdoor",
      "waterproof",
      "trail",
      "footwear",
    ]),
  },
  {
    name: "Fitness Tracker Band",
    slug: "fitness-tracker-band",
    description:
      "Track your health and fitness goals with the sleek Fitness Tracker Band. Features continuous heart rate monitoring, sleep tracking, SpO2 measurement, and 20+ exercise modes. The 0.96-inch color display shows notifications, calls, and messages from your smartphone. With a lightweight, sweat-proof design and 14-day battery life, it's the perfect companion for your active lifestyle. Water-resistant to 50 meters.",
    shortDesc: "Heart rate, sleep tracking, 14-day battery, 50m waterproof",
    price: 69.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/watch.png"]),
    categorySlug: "sports-outdoors",
    rating: 4.1,
    reviewCount: 321,
    stock: 200,
    featured: false,
    isBestSeller: true,
    isNewArrival: true,
    tags: JSON.stringify([
      "fitness",
      "tracker",
      "band",
      "wearable",
      "heart-rate",
      "health",
    ]),
  },

  // Beauty & Care
  {
    name: "GlowSkin Luxury Set",
    slug: "glowskin-luxury-set",
    description:
      "Pamper your skin with the GlowSkin Luxury Set, a complete skincare routine in one box. Includes a gentle cleanser (150ml), hydrating toner (150ml), vitamin C serum (30ml), moisturizing cream (50ml), and SPF 50 sunscreen (50ml). Formulated with premium ingredients including hyaluronic acid, niacinamide, and retinol. Suitable for all skin types. Cruelty-free and dermatologist tested.",
    shortDesc: "5-piece skincare set, vitamin C, hyaluronic acid, SPF 50",
    price: 89.99,
    compareAtPrice: 119.99,
    images: JSON.stringify(["/images/skincare.png"]),
    categorySlug: "beauty-care",
    rating: 4.8,
    reviewCount: 267,
    stock: 75,
    featured: true,
    isBestSeller: true,
    isNewArrival: false,
    tags: JSON.stringify([
      "skincare",
      "beauty",
      "serum",
      "moisturizer",
      "cruelty-free",
    ]),
  },
  {
    name: "Organic Face Serum",
    slug: "organic-face-serum",
    description:
      "Rejuvenate your skin with our Organic Face Serum. This lightweight, fast-absorbing serum is packed with organic rosehip oil, vitamin E, and sea buckthorn extract. Helps reduce the appearance of fine lines, dark spots, and uneven skin tone. The dropper bottle ensures precise application. 100% organic, vegan, and free from parabens, sulfates, and synthetic fragrances. Suitable for sensitive skin.",
    shortDesc: "Organic rosehip oil, vitamin E, vegan, paraben-free",
    price: 49.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/skincare.png"]),
    categorySlug: "beauty-care",
    rating: 4.5,
    reviewCount: 143,
    stock: 110,
    featured: false,
    isBestSeller: false,
    isNewArrival: true,
    tags: JSON.stringify([
      "serum",
      "organic",
      "vegan",
      "skincare",
      "face",
      "natural",
    ]),
  },
  {
    name: "Professional Hair Dryer",
    slug: "professional-hair-dryer",
    description:
      "Achieve salon-quality results at home with the Professional Hair Dryer. Features a powerful 1875W motor with ionic technology for fast drying and frizz-free shine. Three heat settings and two speed settings plus a cool shot button give you complete styling control. Includes a concentrator nozzle and diffuser attachment. The lightweight ergonomic design reduces arm fatigue during use.",
    shortDesc: "1875W, ionic technology, 3 heat settings, diffuser included",
    price: 129.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/skincare.png"]),
    categorySlug: "beauty-care",
    rating: 4.4,
    reviewCount: 89,
    stock: 50,
    featured: true,
    isBestSeller: false,
    isNewArrival: false,
    tags: JSON.stringify([
      "hair-dryer",
      "haircare",
      "styling",
      "ionic",
      "salon",
    ]),
  },
  {
    name: "Aromatherapy Diffuser",
    slug: "aromatherapy-diffuser",
    description:
      "Create a soothing atmosphere with the Aromatherapy Diffuser. This ultrasonic essential oil diffuser features a beautiful handcrafted wood-grain design and soft LED mood lighting with 7 color options. The 300ml tank provides up to 10 hours of continuous mist, and the auto-shutoff feature activates when the water level is low. Whisper-quiet operation (under 26dB) makes it perfect for bedrooms, offices, and yoga studios.",
    shortDesc: "300ml, 10hr runtime, 7-color LED, whisper-quiet",
    price: 39.99,
    compareAtPrice: 54.99,
    images: JSON.stringify(["/images/desk-lamp.png"]),
    categorySlug: "beauty-care",
    rating: 4.6,
    reviewCount: 198,
    stock: 160,
    featured: false,
    isBestSeller: false,
    isNewArrival: true,
    tags: JSON.stringify([
      "diffuser",
      "aromatherapy",
      "essential-oil",
      "wellness",
      "relaxation",
    ]),
  },

  // Books & Media
  {
    name: "The Art of Programming",
    slug: "the-art-of-programming",
    description:
      "Master the craft of software development with 'The Art of Programming'. This comprehensive 800-page guide covers algorithms, data structures, design patterns, and best practices used by top engineers at leading tech companies. Packed with real-world examples, coding exercises, and interview preparation tips. Written in clear, accessible language suitable for both beginners and experienced developers looking to level up.",
    shortDesc:
      "800-page guide, algorithms, data structures, design patterns",
    price: 34.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/book-set.png"]),
    categorySlug: "books-media",
    rating: 4.9,
    reviewCount: 412,
    stock: 300,
    featured: false,
    isBestSeller: true,
    isNewArrival: false,
    tags: JSON.stringify([
      "book",
      "programming",
      "computer-science",
      "algorithms",
      "education",
    ]),
  },
  {
    name: "Mindful Living Guide",
    slug: "mindful-living-guide",
    description:
      "Discover inner peace and balance with the Mindful Living Guide. This beautifully illustrated book offers practical mindfulness techniques, meditation exercises, and journaling prompts for everyday well-being. Learn how to reduce stress, improve focus, and cultivate gratitude in your daily life. Features contributions from psychologists, yoga instructors, and meditation teachers. Includes a 30-day mindfulness challenge.",
    shortDesc:
      "Mindfulness techniques, meditation, journaling prompts, 30-day challenge",
    price: 24.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/book-set.png"]),
    categorySlug: "books-media",
    rating: 4.6,
    reviewCount: 175,
    stock: 250,
    featured: false,
    isBestSeller: false,
    isNewArrival: true,
    tags: JSON.stringify([
      "book",
      "mindfulness",
      "meditation",
      "wellness",
      "self-help",
    ]),
  },
  {
    name: "World Atlas Collector's Edition",
    slug: "world-atlas-collectors-edition",
    description:
      "Explore the world from your coffee table with this stunning World Atlas Collector's Edition. Featuring over 200 detailed maps, 500+ breathtaking photographs, and fascinating cultural insights from every corner of the globe. Printed on premium glossy paper with a luxurious leather-bound cover. Each continent receives in-depth coverage including geography, history, and culture. A perfect gift for travel enthusiasts and curious minds.",
    shortDesc:
      "200+ maps, 500+ photos, leather-bound, premium paper",
    price: 49.99,
    compareAtPrice: null,
    images: JSON.stringify(["/images/book-set.png"]),
    categorySlug: "books-media",
    rating: 4.8,
    reviewCount: 63,
    stock: 40,
    featured: true,
    isBestSeller: false,
    isNewArrival: false,
    tags: JSON.stringify([
      "book",
      "atlas",
      "geography",
      "travel",
      "collector",
      "gift",
    ]),
  },
  {
    name: "Kids Learning Robot",
    slug: "kids-learning-robot",
    description:
      "Make learning fun with the Kids Learning Robot, an interactive educational companion for children ages 4-10. This adorable robot teaches coding basics, math, spelling, and science through engaging games and activities. Features voice interaction, touch sensors, LED facial expressions, and a built-in story reader. Connects to a companion app for additional content and progress tracking. Durable, child-safe construction with rounded edges.",
    shortDesc:
      "Interactive STEM learning, voice interaction, app-connected, ages 4-10",
    price: 59.99,
    compareAtPrice: 79.99,
    images: JSON.stringify(["/images/toy-robot.png"]),
    categorySlug: "books-media",
    rating: 4.7,
    reviewCount: 234,
    stock: 65,
    featured: true,
    isBestSeller: true,
    isNewArrival: true,
    tags: JSON.stringify([
      "toy",
      "robot",
      "educational",
      "STEM",
      "kids",
      "learning",
    ]),
  },
];

const reviews = [
  {
    productSlug: "probook-ultra-15-laptop",
    rating: 5,
    author: "Alex M.",
    comment:
      "Absolutely incredible laptop! The 4K OLED display is stunning and the performance is top-notch. Handles everything I throw at it without breaking a sweat.",
  },
  {
    productSlug: "probook-ultra-15-laptop",
    rating: 4,
    author: "Sarah K.",
    comment:
      "Great laptop overall. Build quality is excellent and battery life is decent. Only wish it had a slightly larger trackpad.",
  },
  {
    productSlug: "soundwave-pro-headphones",
    rating: 5,
    author: "Mike T.",
    comment:
      "Best noise-cancelling headphones I've ever owned. The sound quality is phenomenal and they're incredibly comfortable for long listening sessions.",
  },
  {
    productSlug: "soundwave-pro-headphones",
    rating: 5,
    author: "Emma W.",
    comment:
      "These headphones are a game-changer for my commute. The ANC is incredible and the battery lasts forever. Worth every penny!",
  },
  {
    productSlug: "galaxy-nova-x-smartphone",
    rating: 4,
    author: "James L.",
    comment:
      "The camera on this phone is unbelievable. Night mode shots look like they were taken with a professional camera. Very happy with my purchase.",
  },
  {
    productSlug: "urban-runner-pro-sneakers",
    rating: 5,
    author: "Sarah K.",
    comment:
      "Most comfortable sneakers I've ever worn. They look great with everything and the cushioning is perfect for all-day walking.",
  },
  {
    productSlug: "chronos-elite-smartwatch",
    rating: 4,
    author: "Alex M.",
    comment:
      "Beautiful smartwatch with a premium feel. The health tracking features are comprehensive and the battery easily lasts a full week.",
  },
  {
    productSlug: "brewmaster-pro-coffee-maker",
    rating: 5,
    author: "Emma W.",
    comment:
      "This coffee maker has transformed my mornings! The built-in grinder makes such a difference in flavor. The thermal carafe keeps coffee hot for hours.",
  },
  {
    productSlug: "brewmaster-pro-coffee-maker",
    rating: 4,
    author: "Mike T.",
    comment:
      "Excellent coffee maker for the price. The programmable features are convenient and the brew strength selector is a nice touch.",
  },
  {
    productSlug: "flexmat-premium-yoga-mat",
    rating: 5,
    author: "James L.",
    comment:
      "Love this yoga mat! The alignment lines really help with my practice. Great grip and the perfect amount of cushioning.",
  },
  {
    productSlug: "glowskin-luxury-set",
    rating: 5,
    author: "Emma W.",
    comment:
      "My skin has never looked better! This set has everything you need for a complete skincare routine. The vitamin C serum is especially amazing.",
  },
  {
    productSlug: "glowskin-luxury-set",
    rating: 4,
    author: "Sarah K.",
    comment:
      "Great value for a complete skincare set. All products feel high-quality and my skin feels nourished after just two weeks of use.",
  },
  {
    productSlug: "the-art-of-programming",
    rating: 5,
    author: "Mike T.",
    comment:
      "This is the best programming book I've ever read. Clear explanations, great examples, and the interview prep section helped me land my dream job!",
  },
  {
    productSlug: "kids-learning-robot",
    rating: 5,
    author: "Sarah K.",
    comment:
      "My 6-year-old is obsessed with this robot! She's learning coding basics without even realizing it. The interactive games keep her engaged for hours.",
  },
  {
    productSlug: "trailblaze-hiking-boots",
    rating: 4,
    author: "James L.",
    comment:
      "These boots are waterproof as advertised. Survived a rainy hike through mud and streams with completely dry feet. Excellent traction too.",
  },
];

export async function POST() {
  try {
    // Clear existing data in reverse dependency order
    await db.orderItem.deleteMany();
    await db.order.deleteMany();
    await db.cartItem.deleteMany();
    await db.review.deleteMany();
    await db.product.deleteMany();
    await db.category.deleteMany();

    // Seed categories
    for (const cat of categories) {
      await db.category.upsert({
        where: { slug: cat.slug },
        update: cat,
        create: cat,
      });
    }

    // Seed products
    for (const prod of products) {
      const category = await db.category.findUnique({
        where: { slug: prod.categorySlug },
      });
      if (!category) continue;

      const { categorySlug, ...productData } = prod;
      await db.product.upsert({
        where: { slug: prod.slug },
        update: productData,
        create: {
          ...productData,
          categoryId: category.id,
        },
      });
    }

    // Seed reviews
    for (const review of reviews) {
      const product = await db.product.findUnique({
        where: { slug: review.productSlug },
      });
      if (!product) continue;

      const { productSlug, ...reviewData } = review;
      await db.review.create({
        data: {
          ...reviewData,
          productId: product.id,
        },
      });
    }

    const categoryCount = await db.category.count();
    const productCount = await db.product.count();
    const reviewCount = await db.review.count();

    return NextResponse.json({
      success: true,
      categories: categoryCount,
      products: productCount,
      reviews: reviewCount,
    });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to seed database" },
      { status: 500 }
    );
  }
}
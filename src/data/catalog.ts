import type { Product } from "@/types/store";

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Apparel" },
  { href: "/try-on/aura-compression-set", label: "Try On" },
  { href: "/shop#footwear", label: "Shoes" },
  { href: "/shop#accessories", label: "Accessories" },
  { href: "/shop#collections", label: "Collections" },
  { href: "/admin", label: "Admin" },
];

export const products: Product[] = [
  {
    slug: "aura-compression-set",
    name: "Aura Compression Set",
    shortName: "Aura Set",
    category: "apparel",
    collection: "Aero-Compression Series",
    eyebrow: "Yoga & Training",
    price: 145,
    badge: "New Arrival",
    color: "Stealth Graphite",
    accent: "#efc13d",
    description: "A studio-ready pairing of sculpt bra and compression tights with editorial lines.",
    longDescription:
      "A complete silhouette tuned for precision movement. Aura Compression Set pairs body-mapped support with a boutique editorial finish, so the look performs as hard as it photographs.",
    sizes: ["XS", "S", "M", "L"],
    materials: ["Kinetic-knit shell", "Four-way compression", "Moisture management"],
    features: ["Contour seams", "Reflective detailing", "Studio-to-street finish"],
    images: [
      {
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuDnPZwbJsfeffShmAiCF_h-4CKgfRC54Wm4tQZ2AGd-NbojjTGps9Likt1RgCMGW_LjS5G-aeHgYxvQh-pd_UABwmLJfa0r2cEga0MlVI3JZUl1GY3VTcaQWPglPrJHp0TLVQkriwyKUq9xWWhLDAyaFpO8GOCkQSjaDh_dPFcPh144zUhdpcN7jJZ147DEs8D9Xkj7h5YKVtYsVdbDZxZ8o1GRrzDZaAvOFLYMnOdWgdWu4wouVpUtYRvAyhD1uQWJ-HqwbZn65Tk",
        alt: "Athletic model in minimalist gym setting wearing technical black leggings and sports bra with dramatic soft lighting",
      },
    ],
    related: ["vortex-sculpt-tight", "zenith-core-leggings", "aero-sprint-trainer"],
  },
  {
    slug: "vortex-windbreaker",
    name: "Vortex Windbreaker",
    shortName: "Windbreaker",
    category: "apparel",
    collection: "Outerwear",
    eyebrow: "Outerwear",
    price: 180,
    color: "Obsidian Zip",
    description: "A sharp, technical shell cut with cinematic lines and lightweight weather resistance.",
    longDescription:
      "Designed for transitional weather and late-night city training. Vortex Windbreaker layers a clean architectural silhouette over performance detailing so the profile stays crisp in motion.",
    sizes: ["XS", "S", "M", "L"],
    materials: ["Windproof shell", "Laser-cut vents", "Featherweight lining"],
    features: ["Two-way zip", "Storm hood", "Packable hem"],
    images: [
      {
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuAlJ6A-gXA0G6cPhOqiVvWHu8ifA12pvd5yBSUKKZqvubjxj9o7RkWXcOCSWj_buZ97EgbMXvw3OQ3m-Rn4vtQb9GO4kSRTzihAJ3bAw3OOdNwrS5tRkgmYc7wNW4501RTxWUUmjaz1EIIpr247dM7IGHPbChK-8l0-1vw1n2fmnTrIjiCgibnYPirNOd1aUTLPyorudqNLNNpD45Gm72dQkNJlEFphNSfwafyeRpvQytpGt27NziOwoAhfi3YyLiRlR_pDgxBIaV4",
        alt: "Detailed close up of athletic outerwear fabric texture with performance zipper and minimalist branding",
      },
    ],
    related: ["apex-5-shorts", "ion-steel-bottle", "kinetic-1-runner"],
  },
  {
    slug: "apex-5-shorts",
    name: "Apex 5 Shorts",
    shortName: "Apex Shorts",
    category: "apparel",
    collection: "Training",
    eyebrow: "Training",
    price: 65,
    color: "Runway Grey",
    description: "Trim, mobile, and fast-drying shorts built for sprint sets and hard sessions.",
    longDescription:
      "Apex 5 Shorts bring clean-cut mobility to high-output training. Their minimalist finish keeps the look tailored while the fabric stays breathable through repeated efforts.",
    sizes: ["S", "M", "L", "XL"],
    materials: ["Micro-stretch shell", "Breathable liner", "Quick-dry finish"],
    features: ["Side vent split", "Secure pocket", "Soft waistband"],
    images: [
      {
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuAYdtBqsk3pzjF2OwD7wyNIH9qrllDXDHFuDbsUoPj4U7fOwCGx1tG5eWPzWTwk7l2RT8CuEkatSy8Oota9dezfl-dvDM_3rmZhsBj6XVMpW1mjaEXTi9Bxn2pugwtLpzYAwBTo4LKJG1zZB5NQ52Dprj9VwBjQou3IsfNi1oX3ZQclESqPaFYd26x_cjdueOd55JM6uKoS9L0I6JZ8_OgQK5GliSD839014TB5Zcc4iZa-ze2VgU3L_TJN3zB3h3JH_7Lhe023INs",
        alt: "Athletic runner in motion wearing high-performance technical gray shorts against a brutalist architecture background",
      },
    ],
    related: ["vortex-windbreaker", "kinetic-headband", "ion-steel-bottle"],
  },
  {
    slug: "zenith-core-leggings",
    name: "Zenith Core Leggings",
    shortName: "Zenith Core",
    category: "apparel",
    collection: "Bestsellers",
    eyebrow: "Bestseller",
    price: 110,
    badge: "Bestseller",
    color: "Lavender Light",
    description: "Compression leggings tuned for support, movement, and a premium studio silhouette.",
    longDescription:
      "Zenith Core Leggings are engineered with Flex-Dry fabric and a sculpted waist to hold shape through repeated training. The finish is sleek, matte, and editorial from every angle.",
    sizes: ["XS", "S", "M", "L"],
    materials: ["Flex-Dry knit", "Supportive waistband", "Anti-sheer finish"],
    features: ["Studio support", "Body contouring", "Low-friction seams"],
    images: [
      {
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuCUgRi4_wUEqNkzVsLfWj8JyPodDMpd0HzfXYE4rlHmB2IQ_DnKjlVkk6D7YKm4xJ-FdTVnVlU3xAEXokQSk2btYJ2IBg9hVFAz3sevhiSgc66rkxOvHhXMWcNY1nYCpB508vVgPwcgGZ_6xRydCZgme4-XnsdkeA7sPmS4AR1iQsY7J87vIrM9Nmtw4ROh6PZdRLk8YF0FP9SvAMuKp4GawLzA8zpHexF83dxN-Wz4wco5shn7ono3Y50BIg1UPMm17Fpy1AknPe8",
        alt: "Elegant yoga practitioner wearing lavender sports apparel in a minimalist bright studio with shadows",
      },
    ],
    related: ["vortex-sculpt-tight", "zenith-core-leggings", "ion-steel-bottle"],
  },
  {
    slug: "vortex-sculpt-tight",
    name: "Vortex Sculpt Tight",
    shortName: "Vortex",
    category: "apparel",
    collection: "Aero-Compression Series",
    eyebrow: "Aero-Compression Series",
    price: 148,
    color: "Charcoal Grey",
    description: "Adaptive compression tights built for elite movement and a sculpted editorial profile.",
    longDescription:
      "Vortex Sculpt Tight uses proprietary Kinetic-Knit technology to deliver mapped compression, breathable zones, and uninterrupted support. Every line is tuned to look precise at rest and in motion.",
    sizes: ["XS", "S", "M", "L"],
    materials: ["Kinetic-Knit", "Heat-mapped ventilation", "Moisture wick interior"],
    features: ["Adaptive compression", "4-way isometric stretch", "Zero-distraction waistband"],
    metrics: [
      { label: "Compression", value: "Level 4 Dynamic" },
      { label: "Breathability", value: "Heat-Mapped Zones" },
      { label: "Moisture", value: "Active Wick-Away" },
      { label: "Stretch", value: "4-Way Isometric" },
    ],
    images: [
      {
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuA3nP2cGLvSg_qWX6Sj-X1Essj7gRjRnM3dw0vO6FiguPZNLzPFrScvZnyB0RUw6cbaF5VLWfvCF5ZLRdK8H8oJkr3eXFsqBykgvLUBbw-MPcdeby0o3bxnZCTePh1SCAHAaw7J_scdX8jM5YzCutWqdW6MZsOcF1wdf9IyzxK1qoLva4xy5uDHKBBP3jIvKD2nwJu_ISRwQgB3j5AaITMPEVw5H1UgT20hAn5BKZSmvQkJzbtLnOXpYPjNgJBuzaMvBydFLSdD5Ys",
        alt: "High-fashion fitness model wearing charcoal grey high-performance compression leggings against a minimal concrete architectural background",
      },
      {
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuBacLaJ3d1bJR20WyOFrpffBEmeNCjWHURMaRbcCVlYTkYMed11C2m62DHLJ1-dwtKcTeWZp7HCTaHAFY5NQBfpXu-FO0HMQF2_34RhAczP7sMs8TZsaaHgl4r0FmhcZ1vAOgkGZK8KAyVT31EOe_Y_7uj96NiW3l1BvuCR9PMLfXpY6n0BTGdmd6AFg03ZkKJL0p5I_QbtlNXdiw4HEgvHKODlecszj6Iuv-4V62CGE8QGbn4vJWwtptotzn3ZfcC3RG526S65U_8",
        alt: "Close-up detail of technical fabric texture showing moisture-wicking weave in deep charcoal grey with subtle metallic sheen",
      },
      {
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuCJWRgLNy4H-FpvO-B60IwSd_wwvXzusz5evDuiROAF4NCn0W7-XpnkLQ3e9yU-4d_V0Fw9AgTKnDco_Ch_fahXfsjwMdKIOA9bs70rKwNcagwvSNekNkxkE_OO_ejeibewnP51Oko7BF5mMKU0r-VxMGJ82o3Ut75P_7Yr12aE7Cr5uKTNYZu72ZrXNa232WX951AQiQWx0-08rsA7RA3d6QEsLcO3Xm4n_w0icC9yst_6UGZsU6rkl5W1TgUs1Q6yyxZoqLqqxcg",
        alt: "Fitness athlete in a dynamic movement pose showcasing the four-way stretch capability of charcoal compression apparel in a dimly lit studio",
      },
    ],
    related: ["zenith-core-leggings", "aero-sprint-trainer", "ion-steel-bottle"],
  },
  {
    slug: "aero-sprint-trainer",
    name: "Aero-Sprint Trainer",
    shortName: "Aero-Sprint",
    category: "footwear",
    collection: "Recommended",
    eyebrow: "Footwear",
    price: 185,
    color: "Midnight Tread",
    description: "Minimal training sneaker with a low, fast silhouette and reflective edge details.",
    longDescription:
      "Aero-Sprint Trainer is built for precision footwork and day-to-night styling. Lightweight cushioning keeps the ride responsive while the upper stays clean and tailored.",
    sizes: ["7", "8", "9", "10", "11"],
    materials: ["Engineered mesh", "Reactive foam", "Rubber grip outsole"],
    features: ["Low-profile ride", "Reflective accents", "Studio-ready minimal shape"],
    images: [
      {
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuBOIk5j7iuEnkLdEj7AAnTjY_pCKCo4KhnpabMAmyc7h-6d2K0sZs20QklcvD6GvaGDFaRsy1lBqJ4xRJPezD86OsXWuexnTUvJsYMY2Dkzh_IdNIjmHR4l-lb1bQV1Y50Ba8b_ZrIgU9dNezqTbmgkhzYbD1uzZD6Xda9eZ77VWR5RwXxeoCXAUP1_kdE0Q9N8K7oBsQjpncyo5HCesPA2pyZysV33n-2L-8QbNJ0Z0FcBxcikD03nkYzA7uE6C1YkV0AS4HflbbM",
        alt: "Minimalist black athletic training sneakers with sleek silhouette and subtle reflective accents on a dark slate background",
      },
    ],
    related: ["vortex-sculpt-tight", "zenith-core-leggings", "tech-grip-socks"],
  },
  {
    slug: "kinetic-1-runner",
    name: "Kinetic 1.0 Runner",
    shortName: "Kinetic Runner",
    category: "footwear",
    collection: "Footwear",
    eyebrow: "Footwear",
    price: 185,
    color: "Stealth Lavender",
    description: "A sculpted performance runner with layered grey cushioning and boutique-level finishing.",
    longDescription:
      "Kinetic 1.0 Runner is the showpiece shoe from the cart screen. The stacked sole, tonal upper, and subtle lavender detailing keep it athletic without losing the editorial polish.",
    sizes: ["7", "8", "9", "10", "11"],
    materials: ["Layered mesh upper", "Stability chassis", "Foam cushioning"],
    features: ["Responsive ride", "Street-ready profile", "Secure heel hold"],
    images: [
      {
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuDylF7tZZ3YLLdsSa6F658b4WbWa82frc2xTyq4psVJMbv_2k2CkEQSAQ2LI8Gz9kJWvz6qR79EsWvcBphyRjtXB8EwUAZ_MPVdlhQPrQqU-uYzUB0co7rvd4svucjFjMrzlg1JJXQWcxVGwM6QQk4oFzDW8R8UQ7DJHMEsGG8p_zczXmjl73KHOyPDr5vYMAnVFzV1q2bZualGyHBz2OBDryf1132d5etuYkGD2w1AGmne2Zhg5fVXYUOEg9Dl0irKD2H53akFmpI",
        alt: "Professional studio shot of sleek athletic shoes in matte black and electric violet on a dark reflective surface",
      },
    ],
    related: ["vortex-pro-mesh-tank", "tech-grip-socks", "kinetic-headband"],
  },
  {
    slug: "vortex-pro-mesh-tank",
    name: "Vortex Pro Mesh Tank",
    shortName: "Mesh Tank",
    category: "apparel",
    collection: "Performance Apparel",
    eyebrow: "Performance Apparel",
    price: 78,
    color: "Midnight Violet",
    description: "A lightweight tank with mesh zoning and a sharply athletic silhouette.",
    longDescription:
      "Vortex Pro Mesh Tank is the clean performance base layer from the cart export. It keeps the upper body cool, stays trim through movement, and looks elevated enough to stand alone.",
    sizes: ["S", "M", "L", "XL"],
    materials: ["Micro mesh", "Sweat-control finish", "Soft recovery knit"],
    features: ["Ventilation zoning", "Minimal branding", "Quick dry profile"],
    images: [
      {
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuAxbnOdAzx6UfINej_nWAVSj-VuysE2qC8L71lzUdShb0kJjnLX_Td_GG8YeFxI-RrUQiA9zNRR09gaBcX2nAjItuVsOM2hxPV-bZBVPXxBnYeAM3AAcG6350KkrHOxdHpVSbOQO3UW-5nIG7jhPKjb13H8v7PVfbaYZ3_TkeOD6K4HK1cxqPFShG7ut9yp0FTAm0yfbjCgAAjieU6bt96fSozv9fiV0u6ikGcXH7Fktb9t3Ge3S_QbcdUcXun3VW7puer0mjCkVIY",
        alt: "Close-up of a high-tech obsidian black athletic compression shirt with subtle reflective violet patterns in a moody studio setting",
      },
    ],
    related: ["kinetic-1-runner", "tech-grip-socks", "vortex-windbreaker"],
  },
  {
    slug: "tech-grip-socks",
    name: "Tech Grip Socks",
    shortName: "Grip Socks",
    category: "accessories",
    collection: "Essentials",
    eyebrow: "Accessories",
    price: 18,
    color: "Essential White",
    description: "Studio socks with grip traction and a pared-back premium look.",
    longDescription:
      "Tech Grip Socks finish training kits with quiet utility. Their stripped-back design keeps the accessory elevated while still adding the functional grip needed for low-impact sessions.",
    sizes: ["S", "M", "L"],
    materials: ["Soft knit cotton blend", "Grip sole pattern", "Compression arch band"],
    features: ["Pilates-ready grip", "No-slip cuff", "Everyday comfort"],
    images: [
      {
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuDkfuLOH-YOTTpT9KlBs8pwP69XdPpUXi0I2GmwQWJyqSQkC8-IY321KR3HZXXQ1F8bHEpGeh4qHl4I8FlxGgHEG_ALTOWxZJQ-BuONtwWK5i-gi4apMI6GPlBvmktvaXdSY3gIsL3zYjgJ7EpTvPdcmSNOXSSScAQPXzChfY8Mgip11joJ68vlEj-mPaB-z8RwcFK04oUzpSGb9TUvhoz38cwzJVTWpbez7Kch4tS20kurbCG63_7lcjefWaqZfsp_JaWU8QKR1-A",
        alt: "Minimalist pack of high-quality white and grey athletic socks on a clean dark grey background",
      },
    ],
    related: ["kinetic-headband", "vortex-pro-mesh-tank", "kinetic-1-runner"],
  },
  {
    slug: "kinetic-headband",
    name: "Kinetic Headband",
    shortName: "Headband",
    category: "accessories",
    collection: "Essentials",
    eyebrow: "Accessories",
    price: 12,
    color: "Night Silicone",
    description: "A minimal grip headband with a discreet brand impression and slim profile.",
    longDescription:
      "Kinetic Headband is designed to disappear into the look while doing its job perfectly. The matte texture and restrained silhouette keep it feeling premium instead of sporty-basic.",
    sizes: ["One Size"],
    materials: ["Soft silicone blend", "Grip lining", "Sweat-resistant finish"],
    features: ["Low-bulk fit", "Secure hold", "Minimal visual weight"],
    images: [
      {
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuBIHim1BZ18LWyBOvpSqeXpIgjxp-yqAGNxVamHLyT-kB05y0kZ-iTBBPkBOQzj-y_h-2Po2ZZxyeezmmAJLHiPM-Ho9ba_EiQKD04zvKVR_F65Gh6YjsI2S9VBZv8UGXEyClGh3MSpUxqhvgbc73UCCVYaxg6fcsxr9tkkXrKo1WYieuXjXo7mkDBQZBn1NnQddLKLnqSMq_Achkq_4svmBWu3juT00tbQMYwpw8HWMmPsn6w6GoVKjMFPFsjg-0oQSh_Y5-U1BUI",
        alt: "Sleek black silicone athletic wristband with minimal laser-engraved branding",
      },
    ],
    related: ["tech-grip-socks", "apex-5-shorts", "kinetic-1-runner"],
  },
  {
    slug: "ion-steel-bottle",
    name: "Ion-Steel Bottle",
    shortName: "Steel Bottle",
    category: "accessories",
    collection: "Accessories",
    eyebrow: "Accessories",
    price: 35,
    color: "Matte Graphite",
    description: "A matte insulated bottle with geometric faceting and luxe strap detailing.",
    longDescription:
      "Ion-Steel Bottle adds a polished object to the training ritual. It is sculptural, durable, and deliberately styled to belong inside the same editorial system as the apparel.",
    sizes: ["One Size"],
    materials: ["Insulated steel", "Powder matte finish", "Loop strap"],
    features: ["Temperature hold", "Leak guard", "Grip geometry"],
    images: [
      {
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuCOggtr9i9QhDqCbvTKhvQZ-1Zcoww1bjLFmZuKamnhe687Qn4m4jOWkupmCEKegyUEQQRDX1w2Fe2MsQdIDf49nzVfe_sB-okVo8qxdMmBPg4krFys48FT7lsfMOT8acZKjlG6HUsrix3lGase5qqaWnq17wPht7rdcgCdLcwl9GnNSDdJtfFPdKs1qTW-ax_IOMpg4r7FVPFv47chgb-y1rEjUOGMIyxPyqh0OmXW6po5aDDhALgQV5fYY9kXwNufmgYEgF90q3w",
        alt: "Modern matte black stainless steel water bottle with minimalist geometric design and leather strap accessory",
      },
    ],
    related: ["vortex-sculpt-tight", "aero-sprint-trainer", "vortex-windbreaker"],
  },
];

export const productsBySlug = Object.fromEntries(products.map((product) => [product.slug, product]));

export const homePanels = [
  {
    title: "New Arrivals",
    subtitle: "Seasonal Drop",
    href: "/products/aura-compression-set",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuC43mI7WFRl2D9nYLY9aRZiy0Tv_4pw_LQqcmWKfYeYjTECfjRAFSAaNbfcutfh7MFRjUUx_1XK8oOvkKwMT7n0a1I-Mv4WrUWaRq0li89TbUWySiEIRgdSn_qlLWrAgHqvdhWWOhD_YeTGF4bgOroXttvIbj_38naQpQjL2gm1fTw5MTd_2XUfcUdVKru8EbjcyvTawj_b8N9RuHAoHFJ2XZpwT4zKqF0y6RajCJ8AeaDI1BV9lcVEe5wdvnJSexXCZLZ3LfsVAgk",
  },
  {
    title: "Shoes",
    subtitle: "Technical Footwear",
    href: "/products/kinetic-1-runner",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuB_48qXrF0qHlCdVQcJzlMWhpxNDzeKZS562Qzg7nQ41sbG7BSsUtij0UYnRRZegVg7LpfcZLmyIJI12dcUeT6J8kYY1cWWFR8vMo40_es9hKYP2cxKOyLrJRY21ywKSXNZa4Jdcg3ejdmACHHklUFVh1Et7ErAzMz0x7_rlCaLfiMWeOtXuTP8hIqVrJ16AuGjbo5shu0jcwsgwMxIweu_R36hZchttF60DzZLgEK2L7aIrav3TbB_QlRFiSScwh5WpI3eO6LO2sI",
  },
  {
    title: "Core Training",
    subtitle: "Essentials",
    href: "/shop",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCvv7Sd220NCTodmLUkgeKrcoUIi9rl4h1U0RX78sQXztOlJnTwMOL0ISo2V_JC_lcFmWmVfv3oYn15iFptFEXFJnZb7B8tVniRUvz0JUzEqpHrlJqHIVAQU4o_ap0DvB8a8zv9dFjg7SwCGFpJFgZbDE1cei-8aB3onay1-zbi5vjc5LmWe7tQGWAP8ng5eEE8O5uRckLCoyoI-tDGSpUPKRuydVqd3EjKqKVLsjAEpor7M_rAtuJ7AM2KyUgdTV8Ieh4mqOriv5Y",
  },
  {
    title: "Accessories",
    subtitle: "Complete the Look",
    href: "/products/ion-steel-bottle",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCpGcL5vpZ4GLoYuGMLTC3tdP3lRsOYa1bHOxSC8l-RpjL6wl2bYVOD_xow1UrrNHbFrZDVMkLhIu9LTRkcAYxeCiHkeEOBpOE5j2AHQWqam0SKCS38uHXYaRbLOFqWiW-BLnPKyqC0TorxZsGIAAor-43OUJ0R0L47OVNPGckZ8l5O9wf1uW89zYnEpk71LOQ-g2UDzWmZOdKFnkQ8TxzqieDg1tg1sA4JY8LfpWQnEh3DS_nNZQ_RdArrYEsBk7ivqR_VZFsGb7M",
  },
];

export const technicalPillars = [
  {
    title: "Dynamic Compression",
    body: "Mapped tension zones support the body without making movement feel armored or restricted.",
  },
  {
    title: "Engineered Mobility",
    body: "Each silhouette is tuned to training mechanics, with clean seams and fabric recovery that stay composed.",
  },
  {
    title: "Boutique Materials",
    body: "Matte surfaces, tonal depth, and soft highlights replace the noisy utility look of standard sportswear.",
  },
];

export const footerColumns = [
  {
    title: "Customer",
    links: ["Shipping", "Returns", "Contact"],
  },
  {
    title: "Legal",
    links: ["Privacy", "Terms", "Cookies"],
  },
  {
    title: "Operations",
    links: ["Admin Panel", "Orders API", "Inventory API"],
  },
];


// Mock business data.
// Baad mein Admin Panel + MongoDB se data aayega.

export const businesses = [
    {
        id: 1,
        name: "Creative Boutique",
        owner: "Priya Sharma",
        category: "Fashion",
        city: "Mumbai",
        description:
            "Unique fashion collections and customized outfits for every occasion.",
        about:
            "Creative Boutique started from a small home studio and now designs custom ethnic and western outfits for weddings, festivals and everyday wear. Every piece is stitched with care and tailored to your measurements.",
        services: [
            "Custom Stitching",
            "Ethnic Wear",
            "Bridal Outfits",
            "Alterations",
        ],
        phone: "919999900001",
        instagram: "creativeboutique",
        initials: "CB",
    },
    {
        id: 2,
        name: "Sweet Treats Bakery",
        owner: "Neha Patel",
        category: "Food",
        city: "Thane",
        description:
            "Homemade cakes, desserts and customized bakery products.",
        about:
            "Sweet Treats Bakery makes fresh homemade cakes, cupcakes and dessert boxes for birthdays, anniversaries and festive gifting. Orders are baked fresh and delivered across Thane.",
        services: [
            "Custom Cakes",
            "Cupcakes",
            "Dessert Boxes",
            "Party Orders",
        ],
        phone: "919999900002",
        instagram: "sweettreatsbakery",
        initials: "ST",
    },
    {
        id: 3,
        name: "Digital Growth Studio",
        owner: "Ayesha Khan",
        category: "Technology",
        city: "Mumbai",
        description:
            "Helping businesses grow through digital marketing and web solutions.",
        about:
            "Digital Growth Studio helps small businesses get online with simple websites, social media management and performance marketing that actually brings customers.",
        services: [
            "Website Design",
            "Social Media Marketing",
            "SEO",
            "Branding",
        ],
        phone: "919999900003",
        instagram: "digitalgrowthstudio",
        initials: "DG",
    },
    {
        id: 4,
        name: "Glow Beauty Studio",
        owner: "Sana Shaikh",
        category: "Beauty",
        city: "Navi Mumbai",
        description:
            "Professional beauty, skincare and makeup services.",
        about:
            "Glow Beauty Studio offers professional skincare, hair and makeup services in a calm, hygienic space. Bridal and party makeup bookings are open throughout the year.",
        services: [
            "Bridal Makeup",
            "Facials",
            "Hair Styling",
            "Skincare",
        ],
        phone: "919999900004",
        instagram: "glowbeautystudio",
        initials: "GB",
    },
    {
        id: 5,
        name: "Handmade Wonders",
        owner: "Riya Mehta",
        category: "Handmade",
        city: "Mumbai",
        description:
            "Beautiful handmade gifts, crafts and personalized products.",
        about:
            "Handmade Wonders creates personalized gifts, resin art, candles and festive hampers. Perfect for birthdays, weddings and corporate gifting.",
        services: [
            "Gift Hampers",
            "Resin Art",
            "Candles",
            "Personalized Gifts",
        ],
        phone: "919999900005",
        instagram: "handmadewonders",
        initials: "HW",
    },
    {
        id: 6,
        name: "Smart Finance Solutions",
        owner: "Anjali Verma",
        category: "Services",
        city: "Thane",
        description:
            "Business accounting and financial consulting services.",
        about:
            "Smart Finance Solutions supports small and home-based businesses with bookkeeping, GST filing, and simple financial planning so owners can focus on growth.",
        services: [
            "Bookkeeping",
            "GST Filing",
            "Financial Consulting",
            "Tax Planning",
        ],
        phone: "919999900006",
        instagram: "smartfinancesolutions",
        initials: "SF",
    },
];

// Business categories
export const categories = [
    "All",
    "Fashion",
    "Food",
    "Technology",
    "Beauty",
    "Handmade",
    "Services",
];

// Cities automatically business data se generate hongi
export const cities = [
    "All Cities",
    ...Array.from(
        new Set(businesses.map((business) => business.city))
    ).sort(),
];

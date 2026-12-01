// Mock data. Baad mein admin panel + MongoDB se aayega.
// `published: false` wali story website par nahi dikhegi
// (admin ke Publish / Unpublish option ke liye pehle se ready).

export const successStories = [
    {
        id: 1,
        name: "Priya Sharma",
        business: "Creative Boutique",
        category: "Fashion",
        city: "Mumbai",
        initials: "PS",
        title: "From a spare room to 200+ regular customers",
        result: "200+ regular customers",
        story:
            "Priya started stitching outfits for friends from a small room at home. After joining the club, she learned how to price her work, started showcasing designs at the monthly meetup and got her first bulk order from a fellow member. Today she runs a full boutique with two helpers.",
        quote: "The club gave me confidence to charge what my work is worth.",
        featured: true,
        published: true,
    },
    {
        id: 2,
        name: "Neha Patel",
        business: "Sweet Treats Bakery",
        category: "Food",
        city: "Thane",
        initials: "NP",
        title: "Turning a hobby into a festive-season favourite",
        result: "3x festive orders",
        story:
            "Neha baked only for family birthdays until a meetup workshop on packaging and Instagram changed her approach. With better photos and gift boxes, her festive orders tripled in one season, and several came from other club members.",
        quote: "Other members became my first customers and my loudest supporters.",
        featured: false,
        published: true,
    },
    {
        id: 3,
        name: "Ayesha Khan",
        business: "Digital Growth Studio",
        category: "Digital Services",
        city: "Mumbai",
        initials: "AK",
        title: "Building a client list inside the community",
        result: "12 new clients",
        story:
            "Ayesha offered free website audits at a meetup and walked out with her first paying clients. Since then, many home-based members have come to her for their first website and social media setup.",
        quote: "I found clients and friends in the same room.",
        featured: false,
        published: true,
    },
    {
        id: 4,
        name: "Riya Mehta",
        business: "Handmade Wonders",
        category: "Gifting",
        city: "Mumbai",
        initials: "RM",
        title: "A gifting brand born at a pop-up market",
        result: "First corporate order",
        story:
            "Riya set up her first stall at a club mini market with just a few candles and hampers. A visitor placed a corporate gifting order that very day, and she has been taking festive corporate orders ever since.",
        quote: "One small stall changed how I think about my business.",
        featured: false,
        published: true,
    },
    {
        id: 5,
        name: "Sana Shaikh",
        business: "Glow Beauty Studio",
        category: "Beauty",
        city: "Navi Mumbai",
        initials: "SS",
        title: "Learning to run beauty services like a business",
        result: "Fully booked weekends",
        story:
            "Sana was a talented makeup artist who struggled with pricing and bookings. After a workshop on pricing and a mentorship session, she introduced advance booking and package pricing, and her weekends now fill up weeks ahead.",
        quote: "Now I plan my month instead of waiting for calls.",
        featured: false,
        published: true,
    },
    {
        id: 6,
        name: "Test Draft Story",
        business: "Unpublished Example",
        category: "Services",
        city: "Thane",
        initials: "TD",
        title: "This story is a draft",
        result: "",
        story: "Yeh story published nahi hai, isliye website par nahi dikhegi.",
        quote: "",
        featured: false,
        published: false,
    },
];

export const testimonials = [
    {
        id: 1,
        name: "Anjali Verma",
        business: "Smart Finance Solutions",
        plan: "Growth Member",
        quote:
            "The monthly meetups are the best part. I always leave with new ideas and at least one new contact.",
        published: true,
    },
    {
        id: 2,
        name: "Meera Joshi",
        business: "Kala Jewels",
        plan: "Starter Member",
        quote:
            "I was nervous about joining at first, but everyone is so supportive. It feels like a family.",
        published: true,
    },
    {
        id: 3,
        name: "Farah Siddiqui",
        business: "Little Learners Tuition",
        plan: "Premium Member",
        quote:
            "The mentorship session helped me plan my next year. Worth every rupee of the membership.",
        published: true,
    },
    {
        id: 4,
        name: "Kavita Rao",
        business: "Home Decor by Kavita",
        plan: "Growth Member",
        quote:
            "Being listed in the directory brought me enquiries from members I had never met before.",
        published: true,
    },
];
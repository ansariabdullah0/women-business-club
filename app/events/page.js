
// import ApprovedEvents from "@/components/ApprovedEvents";
// import Link from "next/link";
// import Navbar from "@/components/Navbar";
// import Footer from "@/components/Footer";

// const eventTypes = [
//     {
//         number: "01",
//         title: "Coffee & Coworking",
//         description:
//             "Enjoy relaxed conversations, productive work sessions and meaningful connections with fellow women entrepreneurs.",
//         tag: "Networking",
//         image:
//             "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=900",
//     },
//     {
//         number: "02",
//         title: "Business Workshops",
//         description:
//             "Learn practical business skills, discover new strategies and gain insights through interactive learning sessions.",
//         tag: "Learning",
//         image:
//             "https://images.unsplash.com/photo-1556761175-b413da4baf72?w=900",
//     },
//     {
//         number: "03",
//         title: "Lunch & Dine",
//         description:
//             "Share conversations over a relaxed meal, exchange experiences and build professional relationships.",
//         tag: "Community",
//         image:
//             "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900",
//     },
//     {
//         number: "04",
//         title: "Netwalking",
//         description:
//             "Combine a refreshing walk with purposeful conversations and informal business networking.",
//         tag: "Networking",
//         image:
//             "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=900",
//     },
//     {
//         number: "05",
//         title: "Conferences & Meetups",
//         description:
//             "Explore expert insights, interactive discussions, member introductions and new business opportunities.",
//         tag: "Meetups",
//         image:
//             "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=900",
//     },
//     {
//         number: "06",
//         title: "Product Showcase",
//         description:
//             "Present your products and services, introduce your brand and discover opportunities to collaborate.",
//         tag: "Showcase",
//         image:
//             "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=900",
//     },
//     {
//         number: "07",
//         title: "Awards & Recognition",
//         description:
//             "Celebrate achievements, recognise inspiring work and appreciate the contributions of women entrepreneurs.",
//         tag: "Recognition",
//         image:
//             "https://images.unsplash.com/photo-1503428593586-e225b39bddfe?w=900",
//     },
//     {
//         number: "08",
//         title: "Community Forum",
//         description:
//             "Share knowledge, exchange ideas and stay connected with a supportive business community.",
//         tag: "Community",
//         image:
//             "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=900",
//     },
// ];

// const sampleAgenda = [
//     ["Welcome & Introductions", "20 min"],
//     ["Icebreaker & Networking", "20 min"],
//     ["Expert Workshop", "50 min"],
//     ["Member Business Pitches", "30 min"],
//     ["Product Display", "30 min"],
//     ["Open Networking", "30 min"],
// ];

// const eventBenefits = [
//     {
//         icon: "01",
//         title: "Build Connections",
//         description:
//             "Meet women entrepreneurs, exchange ideas and build meaningful professional relationships.",
//     },
//     {
//         icon: "02",
//         title: "Learn & Discover",
//         description:
//             "Explore practical knowledge, new business ideas and useful strategies through shared experiences.",
//     },
//     {
//         icon: "03",
//         title: "Showcase Your Business",
//         description:
//             "Introduce your products and services and discover opportunities to collaborate with others.",
//     },
// ];

// const eventFeatures = [
//     "Event date and time",
//     "Venue and location details",
//     "Agenda and speaker information",
//     "Member and non-member pricing",
//     "Available seats and booking details",
//     "Event ticket and QR check-in",
// ];

// export default function EventsPage() {
//     return (
//         <>
//             <Navbar />

//             <main className="overflow-hidden bg-[#fffaf7] text-[#292326]">

//                 {/* HERO SECTION */}
//                 <section className="relative bg-[#f7eaf0] px-6 py-16 sm:py-24 lg:py-28">
//                     <div className="absolute -left-28 top-0 h-80 w-80 rounded-full bg-[#e9c5d5]/50 blur-3xl" />
//                     <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-white/80 blur-3xl" />

//                     <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">

//                         <div>
//                             <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#a34f75]">
//                                 Women Business Club
//                             </p>

//                             <h1 className="mt-6 text-4xl font-bold leading-[1.15] text-[#542642] sm:text-5xl lg:text-6xl">
//                                 Events That
//                                 <span className="block font-serif italic text-[#a34f75]">
//                                     Bring Us Together.
//                                 </span>
//                             </h1>

//                             <p className="mt-7 max-w-xl text-base leading-8 text-[#78636e] sm:text-lg">
//                                 Connect. Collaborate. Create. Discover experiences
//                                 designed to bring women entrepreneurs together,
//                                 inspire new ideas and create meaningful business
//                                 opportunities.
//                             </p>

//                             <div className="mt-9 flex flex-wrap gap-4">
//                                 <a
//                                     href="#event-experiences"
//                                     className="rounded-full bg-[#8b4565] px-8 py-4 text-sm font-semibold text-white shadow-lg transition hover:-translate-y-1 hover:bg-[#713650]"
//                                 >
//                                     Explore Experiences →
//                                 </a>

//                                 <Link
//                                     href="/register"
//                                     className="rounded-full border border-[#8b4565] bg-white px-8 py-4 text-sm font-semibold text-[#8b4565] transition hover:bg-[#f8eaf0]"
//                                 >
//                                     Join Our Community
//                                 </Link>
//                             </div>

//                             <div className="mt-12 border-t border-[#dfc5d1] pt-6">
//                                 <p className="font-serif text-xl italic text-[#713650]">
//                                     Connect. Collaborate. Create.
//                                 </p>
//                                 <p className="mt-2 text-sm text-[#8b7480]">
//                                     Experiences that help your business journey grow.
//                                 </p>
//                             </div>
//                         </div>

//                         {/* HERO IMAGE COLLAGE */}
//                         <div className="relative mx-auto w-full max-w-xl">
//                             <div className="grid grid-cols-2 gap-4">

//                                 <div className="space-y-4 pt-10">
//                                     <img
//                                         src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=800"
//                                         alt="Women working together"
//                                         className="h-56 w-full rounded-[2rem] object-cover shadow-lg sm:h-72"
//                                     />

//                                     <div className="rounded-2xl bg-[#542642] p-5 text-white">
//                                         <p className="font-serif text-2xl italic">
//                                             Together
//                                         </p>
//                                         <p className="mt-1 text-xs text-pink-100">
//                                             We grow stronger.
//                                         </p>
//                                     </div>
//                                 </div>

//                                 <div className="space-y-4">
//                                     <div className="rounded-2xl bg-white p-5 shadow-md">
//                                         <p className="text-xs font-bold uppercase tracking-widest text-[#a34f75]">
//                                             Our Community
//                                         </p>
//                                         <p className="mt-2 text-lg font-bold text-[#542642]">
//                                             Ideas into opportunities.
//                                         </p>
//                                     </div>

//                                     <img
//                                         src="https://images.unsplash.com/photo-1556761175-b413da4baf72?w=800"
//                                         alt="Business workshop"
//                                         className="h-64 w-full rounded-[2rem] object-cover shadow-lg sm:h-80"
//                                     />
//                                 </div>

//                             </div>

//                             <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 rounded-full border border-[#ead4df] bg-white px-6 py-3 text-center text-xs font-semibold text-[#713650] shadow-lg sm:left-8 sm:translate-x-0">
//                                 A community of women who inspire
//                             </div>
//                         </div>

//                     </div>
//                 </section>

//                 {/* UPCOMING EVENTS - MOVED TO TOP */}
//                 <section className="bg-[#f8f1f4] px-6 py-16 sm:py-20">
//                     <div className="mx-auto max-w-6xl text-center">

//                         <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a4517c]">
//                             Save Your Spot
//                         </p>

//                         <h2 className="mt-4 text-3xl font-bold text-[#542642] sm:text-4xl">
//                             Upcoming Events
//                         </h2>

//                         <p className="mx-auto mt-5 max-w-2xl leading-7 text-[#78636e]">
//                             Discover approved workshops, meetups and community
//                             gatherings organised by Women Business Club.
//                         </p>

//                         <div className="mt-10">
//                             <ApprovedEvents />
//                         </div>

//                         <Link
//                             href="/register"
//                             className="mt-10 inline-block rounded-full bg-[#8b4565] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#713650]"
//                         >
//                             Join the Community →
//                         </Link>

//                     </div>
//                 </section>

//                 {/* INTRODUCTION */}
//                 <section className="px-6 py-20 sm:py-24">
//                     <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2 lg:items-center">

//                         <div>
//                             <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a4517c]">
//                                 More Than Just Events
//                             </p>

//                             <h2 className="mt-4 text-3xl font-bold leading-tight text-[#542642] sm:text-4xl">
//                                 Where Conversations
//                                 <span className="block font-serif italic text-[#a34f75]">
//                                     Become Opportunities.
//                                 </span>
//                             </h2>
//                         </div>

//                         <div>
//                             <p className="leading-8 text-[#78636e]">
//                                 Our community experiences are created to make
//                                 business networking feel natural, welcoming and
//                                 meaningful. Whether you want to learn something
//                                 new, introduce your business or meet like-minded
//                                 entrepreneurs, there is something to discover.
//                             </p>

//                             <p className="mt-4 leading-8 text-[#78636e]">
//                                 From informal coffee meetups to learning
//                                 workshops and business showcases, every
//                                 experience is an opportunity to connect and grow.
//                             </p>
//                         </div>

//                     </div>
//                 </section>

//                 {/* EVENT EXPERIENCES */}
//                 <section
//                     id="event-experiences"
//                     className="bg-white px-6 py-20 sm:py-24"
//                 >
//                     <div className="mx-auto max-w-7xl">

//                         <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">

//                             <div className="max-w-2xl">
//                                 <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a4517c]">
//                                     Discover Our Experiences
//                                 </p>

//                                 <h2 className="mt-4 text-3xl font-bold text-[#542642] sm:text-4xl">
//                                     Something for Every
//                                     <span className="font-serif italic text-[#a34f75]">
//                                         {" "}Business Journey.
//                                     </span>
//                                 </h2>
//                             </div>

//                             <p className="max-w-md text-sm leading-7 text-[#78636e]">
//                                 Explore different ways to meet, learn,
//                                 celebrate and build relationships within
//                                 the community.
//                             </p>

//                         </div>

//                         <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">

//                             {eventTypes.map((event) => (
//                                 <article
//                                     key={event.number}
//                                     className="group overflow-hidden rounded-3xl border border-[#f0e1e8] bg-[#fffafc] transition duration-300 hover:-translate-y-2 hover:shadow-xl"
//                                 >

//                                     <div className="relative h-56 overflow-hidden">
//                                         <img
//                                             src={event.image}
//                                             alt={event.title}
//                                             className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
//                                         />

//                                         <div className="absolute inset-0 bg-gradient-to-t from-[#321726]/50 to-transparent" />

//                                         <span className="absolute left-5 top-5 rounded-full bg-white/90 px-4 py-2 text-xs font-semibold text-[#8b4565]">
//                                             {event.tag}
//                                         </span>

//                                         <span className="absolute bottom-4 right-5 font-serif text-4xl italic text-white/90">
//                                             {event.number}
//                                         </span>
//                                     </div>

//                                     <div className="p-7">
//                                         <h3 className="text-xl font-bold text-[#542642]">
//                                             {event.title}
//                                         </h3>

//                                         <p className="mt-3 text-sm leading-7 text-[#796a71]">
//                                             {event.description}
//                                         </p>

//                                         <div className="mt-5 h-px bg-[#f0e1e8]" />

//                                         <p className="mt-4 text-xs font-bold uppercase tracking-widest text-[#a34f75]">
//                                             Connect & Grow
//                                         </p>
//                                     </div>

//                                 </article>
//                             ))}

//                         </div>
//                     </div>
//                 </section>

//                 {/* FEATURED COMMUNITY EXPERIENCE */}
//                 <section className="bg-[#f8edf2] px-6 py-20 sm:py-24">
//                     <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">

//                         <div className="relative">
//                             <img
//                                 src="https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=1000"
//                                 alt="Community gathering"
//                                 className="h-[380px] w-full rounded-[2rem] object-cover shadow-xl sm:h-[480px]"
//                             />

//                             <div className="absolute -bottom-6 right-5 max-w-xs rounded-2xl bg-white p-5 shadow-xl sm:right-8">
//                                 <p className="font-serif text-xl italic text-[#713650]">
//                                     A space to connect.
//                                 </p>
//                                 <p className="mt-2 text-sm text-[#78636e]">
//                                     Share experiences and discover possibilities.
//                                 </p>
//                             </div>
//                         </div>

//                         <div className="pt-5 lg:pt-0">
//                             <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a4517c]">
//                                 The Community Experience
//                             </p>

//                             <h2 className="mt-5 text-3xl font-bold leading-tight text-[#542642] sm:text-5xl">
//                                 One Community.
//                                 <span className="mt-2 block font-serif italic text-[#a34f75]">
//                                     Endless Possibilities.
//                                 </span>
//                             </h2>

//                             <p className="mt-6 leading-8 text-[#78636e]">
//                                 A business journey becomes more meaningful
//                                 when you have a community to share it with.
//                                 Our planned gatherings bring members together
//                                 to exchange knowledge, introduce their work
//                                 and support one another.
//                             </p>

//                             <div className="mt-8 space-y-4">
//                                 {[
//                                     "Meet like-minded women entrepreneurs",
//                                     "Share your business ideas and experiences",
//                                     "Discover collaboration opportunities",
//                                     "Learn from workshops and discussions",
//                                 ].map((item) => (
//                                     <div key={item} className="flex items-start gap-3">
//                                         <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#a34f75] text-xs text-white">
//                                             ✓
//                                         </span>

//                                         <p className="text-sm leading-6 text-[#624c57]">
//                                             {item}
//                                         </p>
//                                     </div>
//                                 ))}
//                             </div>

//                             <Link
//                                 href="/register"
//                                 className="mt-9 inline-block rounded-full bg-[#8b4565] px-8 py-4 text-sm font-semibold text-white transition hover:-translate-y-1 hover:bg-[#713650]"
//                             >
//                                 Become a Member →
//                             </Link>
//                         </div>

//                     </div>
//                 </section>

//                 {/* SAMPLE MEETUP AGENDA */}
//                 <section className="bg-white px-6 py-20 sm:py-24">
//                     <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2 lg:items-center">

//                         <div>
//                             <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a4517c]">
//                                 A Look Inside Our Meetups
//                             </p>

//                             <h2 className="mt-5 text-3xl font-bold leading-tight text-[#542642] sm:text-5xl">
//                                 Meaningful Moments.
//                                 <span className="block font-serif italic text-[#a34f75]">
//                                     Useful Conversations.
//                                 </span>
//                             </h2>

//                             <p className="mt-6 leading-8 text-[#78636e]">
//                                 A community meetup can bring together
//                                 introductions, learning, business pitches
//                                 and open networking. Here is an example
//                                 of how a gathering may be organised.
//                             </p>

//                             <p className="mt-4 text-sm leading-7 text-[#78636e]">
//                                 The actual agenda, speakers and schedule
//                                 will depend on each event.
//                             </p>

//                             <Link
//                                 href="/membership"
//                                 className="mt-8 inline-block rounded-full border border-[#8b4565] px-7 py-3.5 text-sm font-semibold text-[#8b4565] transition hover:bg-[#f8eaf0]"
//                             >
//                                 Explore Membership →
//                             </Link>
//                         </div>

//                         <div className="rounded-3xl border border-[#f0e1e8] bg-[#fbf3f6] p-7 shadow-sm sm:p-10">
//                             <p className="text-xs font-bold uppercase tracking-widest text-[#a4517c]">
//                                 Example Schedule
//                             </p>

//                             <h3 className="mt-3 text-2xl font-bold text-[#542642]">
//                                 Sample Meetup Agenda
//                             </h3>

//                             <div className="mt-8 space-y-5">
//                                 {sampleAgenda.map(([activity, duration], index) => (
//                                     <div
//                                         key={activity}
//                                         className="flex items-center gap-4 border-b border-[#eadde3] pb-4 last:border-0"
//                                     >
//                                         <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-[#8b4565]">
//                                             {String(index + 1).padStart(2, "0")}
//                                         </div>

//                                         <p className="flex-1 text-sm font-semibold text-[#542642]">
//                                             {activity}
//                                         </p>

//                                         <p className="whitespace-nowrap text-xs text-[#987b89]">
//                                             {duration}
//                                         </p>
//                                     </div>
//                                 ))}
//                             </div>

//                             <p className="mt-4 text-xs leading-6 text-[#93828a]">
//                                 Illustrative agenda only. Actual event schedules
//                                 may vary.
//                             </p>
//                         </div>

//                     </div>
//                 </section>

//                 {/* EVENT INFORMATION */}
//                 <section className="px-6 py-20 sm:py-24">
//                     <div className="mx-auto max-w-7xl">

//                         <div className="mx-auto max-w-3xl text-center">
//                             <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a4517c]">
//                                 Event Information
//                             </p>

//                             <h2 className="mt-4 text-3xl font-bold text-[#542642] sm:text-4xl">
//                                 Everything You Need to Know
//                             </h2>

//                             <p className="mt-4 leading-7 text-[#78636e]">
//                                 Event listings will provide the important
//                                 information members and guests need before
//                                 attending a gathering.
//                             </p>
//                         </div>

//                         <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
//                             {eventFeatures.map((feature, index) => (
//                                 <div
//                                     key={feature}
//                                     className="flex items-center gap-4 rounded-2xl border border-[#f0e1e8] bg-white p-5 shadow-sm"
//                                 >
//                                     <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f8eaf0] text-sm font-bold text-[#a34f75]">
//                                         {String(index + 1).padStart(2, "0")}
//                                     </span>

//                                     <p className="text-sm font-semibold text-[#542642]">
//                                         {feature}
//                                     </p>
//                                 </div>
//                             ))}
//                         </div>

//                         <p className="mt-6 text-center text-xs leading-6 text-[#93828a]">
//                             These details will appear when event information
//                             and booking features are connected.
//                         </p>

//                     </div>
//                 </section>

//                 {/* WHY ATTEND */}
//                 <section className="bg-[#542642] px-6 py-20 text-white sm:py-24">
//                     <div className="mx-auto max-w-7xl">

//                         <div className="mx-auto max-w-2xl text-center">
//                             <p className="text-xs font-bold uppercase tracking-[0.25em] text-pink-200">
//                                 Why Be a Part?
//                             </p>

//                             <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
//                                 Grow Through
//                                 <span className="font-serif italic text-pink-200">
//                                     {" "}Community.
//                                 </span>
//                             </h2>

//                             <p className="mt-5 leading-7 text-pink-100">
//                                 Every connection can open a new door.
//                                 Make time to learn, share and grow together.
//                             </p>
//                         </div>

//                         <div className="mt-12 grid gap-7 md:grid-cols-3">
//                             {eventBenefits.map((benefit) => (
//                                 <div
//                                     key={benefit.title}
//                                     className="rounded-3xl border border-white/15 bg-white/5 p-8 transition hover:-translate-y-2 hover:bg-white/10"
//                                 >
//                                     <p className="font-serif text-4xl italic text-pink-200">
//                                         {benefit.icon}
//                                     </p>

//                                     <h3 className="mt-6 text-xl font-bold">
//                                         {benefit.title}
//                                     </h3>

//                                     <p className="mt-4 text-sm leading-7 text-pink-100">
//                                         {benefit.description}
//                                     </p>
//                                 </div>
//                             ))}
//                         </div>

//                     </div>
//                 </section>

//                 {/* FINAL CTA */}
//                 <section className="px-6 py-20 sm:py-24">
//                     <div className="mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-gradient-to-r from-[#542642] to-[#8b4565] px-7 py-16 text-center text-white shadow-xl sm:px-16">

//                         <p className="text-xs font-bold uppercase tracking-[0.25em] text-pink-200">
//                             Your Community Awaits
//                         </p>

//                         <h2 className="mt-5 text-3xl font-bold sm:text-5xl">
//                             Your Next Connection
//                             <span className="block font-serif italic text-pink-200">
//                                 Could Start Here.
//                             </span>
//                         </h2>

//                         <p className="mx-auto mt-6 max-w-2xl leading-8 text-[#f5dce8]">
//                             Become a part of Women Business Club and discover
//                             a community that believes in supporting,
//                             celebrating and growing together.
//                         </p>

//                         <Link
//                             href="/register"
//                             className="mt-9 inline-block rounded-full bg-white px-9 py-4 text-sm font-bold text-[#542642] transition hover:-translate-y-1 hover:bg-[#f5e8ee]"
//                         >
//                             Join Women Business Club →
//                         </Link>

//                     </div>
//                 </section>

//             </main>

//             <Footer />
//         </>
//     );
// }

// ==============================================


import ApprovedEvents from "@/components/ApprovedEvents";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const eventTypes = [
    {
        number: "01",
        title: "Coffee & Coworking",
        description:
            "Enjoy relaxed conversations, productive work sessions and meaningful connections with fellow women entrepreneurs.",
        tag: "Networking",
        image:
            "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=900",
    },
    {
        number: "02",
        title: "Business Workshops",
        description:
            "Learn practical business skills, discover new strategies and gain insights through interactive learning sessions.",
        tag: "Learning",
        image:
            "https://images.unsplash.com/photo-1556761175-b413da4baf72?w=900",
    },
    {
        number: "03",
        title: "Lunch & Dine",
        description:
            "Share conversations over a relaxed meal, exchange experiences and build professional relationships.",
        tag: "Community",
        image:
            "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900",
    },
    {
        number: "04",
        title: "Netwalking",
        description:
            "Combine a refreshing walk with purposeful conversations and informal business networking.",
        tag: "Networking",
        image:
            "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=900",
    },
    // {
    //     number: "05",
    //     title: "Conferences & Meetups",
    //     description:
    //         "Explore expert insights, interactive discussions, member introductions and new business opportunities.",
    //     tag: "Meetups",
    //     image:
    //         "https://images.unsplash.com/photo-1517245386807-bb43f82c33bb?w=900",
    // },
    // {
    //     number: "06",
    //     title: "Product Showcase",
    //     description:
    //         "Present your products and services, introduce your brand and discover opportunities to collaborate.",
    //     tag: "Showcase",
    //     image:
    //         "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=900",
    // },
    {
        number: "05",
        title: "Awards & Recognition",
        description:
            "Celebrate achievements, recognise inspiring work and appreciate the contributions of women entrepreneurs.",
        tag: "Recognition",
        image:
            "https://images.unsplash.com/photo-1503428593586-e225b39bddfe?w=900",
    },
    {
        number: "06",
        title: "Community Forum",
        description:
            "Share knowledge, exchange ideas and stay connected with a supportive business community.",
        tag: "Community",
        image:
            "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=900",
    },
];

const culturalImages = [
    {
        image: "/images/indian-women/muslim-entrepreneur.jpg",
        alt: "Woman entrepreneur wearing a hijab",
        label: "Different Communities",
    },
    {
        image: "/images/indian-women/hindu-entrepreneur.jpg",
        alt: "Indian woman entrepreneur in traditional styling",
        label: "Shared Ambitions",
        objectPosition: "center top",
    },
    {
        image: "/images/indian-women/maharashtrian-entrepreneur.jpg",
        alt: "Woman in Maharashtrian traditional styling",
        label: "Regional Diversity",
    },
    {
        image: "/images/indian-women/south-indian-entrepreneur.jpg",
        alt: "Woman in South Indian traditional styling",
        label: "Entrepreneurship",
    },
];

const sampleAgenda = [
    ["Welcome & Introductions", "20 min"],
    ["Icebreaker & Networking", "20 min"],
    ["Expert Workshop", "50 min"],
    ["Member Business Pitches", "30 min"],
    ["Product Display", "30 min"],
    ["Open Networking", "30 min"],
];

const eventBenefits = [
    {
        number: "01",
        title: "Build Connections",
        description:
            "Meet women entrepreneurs, exchange ideas and build meaningful professional relationships.",
    },
    {
        number: "02",
        title: "Learn & Discover",
        description:
            "Explore practical knowledge, new business ideas and useful strategies through shared experiences.",
    },
    {
        number: "03",
        title: "Showcase Your Business",
        description:
            "Introduce your products and services and discover opportunities to collaborate with others.",
    },
];

const eventFeatures = [
    "Event date and time",
    "Venue and location details",
    "Agenda and speaker information",
    "Separate Member and Non-Member pricing",
    "Total seats and available seats",
    "Registration details and ticket confirmation",
    "Marketing Toolkit PDF with unique Registration ID",
    "QR code for event entry verification",
];

export default function EventsPage() {
    return (
        <>
            <Navbar />

            <main className="overflow-hidden bg-[#fffaf7] text-[#292326]">

                {/* HERO SECTION */}
                <section className="relative bg-[#f7eaf0] px-6 py-16 sm:py-24 lg:py-28">
                    <div className="absolute -left-28 top-0 h-80 w-80 rounded-full bg-[#e9c5d5]/50 blur-3xl" />
                    <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-white/80 blur-3xl" />

                    <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">

                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#a34f75]">
                                Women Business Club
                            </p>

                            <h1 className="mt-6 text-4xl font-bold leading-[1.15] text-[#542642] sm:text-5xl lg:text-6xl">
                                Events That
                                <span className="block font-serif italic text-[#a34f75]">
                                    Bring Us Together.
                                </span>
                            </h1>

                            <p className="mt-7 max-w-xl text-base leading-8 text-[#78636e] sm:text-lg">
                                Connect. Collaborate. Create. Discover experiences
                                designed to bring women entrepreneurs from different
                                cultures and backgrounds together, inspire new ideas
                                and create meaningful business opportunities.
                            </p>

                            <div className="mt-9 flex flex-wrap gap-4">
                                <a
                                    href="#event-experiences"
                                    className="rounded-full bg-[#8b4565] px-8 py-4 text-sm font-semibold text-white shadow-lg transition hover:-translate-y-1 hover:bg-[#713650]"
                                >
                                    Explore Experiences →
                                </a>

                                <Link
                                    href="/register"
                                    className="rounded-full border border-[#8b4565] bg-white px-8 py-4 text-sm font-semibold text-[#8b4565] transition hover:bg-[#f8eaf0]"
                                >
                                    Join Our Community
                                </Link>
                            </div>

                            <div className="mt-12 border-t border-[#dfc5d1] pt-6">
                                <p className="font-serif text-2xl italic text-[#713650]">
                                    Come Together, Grow Together.
                                </p>
                                <p className="mt-2 text-sm text-[#8b7480]">
                                    Experiences that help your business journey grow.
                                </p>
                            </div>
                        </div>

                        {/* CULTURAL COMMUNITY IMAGE COLLAGE */}
                        <div className="relative mx-auto w-full max-w-xl">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-4 pt-10">
                                    <img
                                        src={culturalImages[0].image}
                                        alt={culturalImages[0].alt}
                                        className="h-56 w-full rounded-[2rem] object-cover shadow-lg sm:h-72"
                                    />

                                    <div className="rounded-2xl bg-[#542642] p-5 text-white">
                                        <p className="font-serif text-2xl italic">
                                            Together
                                        </p>
                                        <p className="mt-1 text-xs text-pink-100">
                                            We grow stronger.
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="rounded-2xl bg-white p-5 shadow-md">
                                        <p className="text-xs font-bold uppercase tracking-widest text-[#a34f75]">
                                            Our Community
                                        </p>
                                        <p className="mt-2 text-lg font-bold text-[#542642]">
                                            Ideas into opportunities.
                                        </p>
                                    </div>

                                    <img
                                        src={culturalImages[2].image}
                                        alt={culturalImages[2].alt}
                                        className="h-64 w-full rounded-[2rem] object-cover shadow-lg sm:h-80"
                                    />
                                </div>
                            </div>

                            <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 rounded-full border border-[#ead4df] bg-white px-6 py-3 text-center text-xs font-semibold text-[#713650] shadow-lg sm:left-8 sm:translate-x-0">
                                A community of women who inspire
                            </div>
                        </div>

                    </div>
                </section>

                {/* UPCOMING EVENTS */}
                <section className="bg-[#f8f1f4] px-6 py-16 sm:py-20">
                    <div className="mx-auto max-w-6xl text-center">

                        <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a4517c]">
                            Save Your Spot
                        </p>

                        <h2 className="mt-4 text-3xl font-bold text-[#542642] sm:text-4xl">
                            Upcoming Events
                        </h2>

                        <p className="mx-auto mt-5 max-w-2xl leading-7 text-[#78636e]">
                            Discover approved workshops, meetups and community
                            gatherings organised by Women Business Club.
                        </p>

                        {/* EXISTING APPROVED EVENTS COMPONENT PRESERVED */}
                        <div className="mt-10">
                            <ApprovedEvents />
                        </div>

                        <Link
                            href="/register"
                            className="mt-10 inline-block rounded-full bg-[#8b4565] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#713650]"
                        >
                            Join the Community →
                        </Link>

                    </div>
                </section>

                {/* INTRODUCTION */}
                <section className="px-6 py-20 sm:py-24">
                    <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2 lg:items-center">

                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a4517c]">
                                More Than Just Events
                            </p>

                            <h2 className="mt-4 text-3xl font-bold leading-tight text-[#542642] sm:text-4xl">
                                Where Conversations
                                <span className="block font-serif italic text-[#a34f75]">
                                    Become Opportunities.
                                </span>
                            </h2>
                        </div>

                        <div>
                            <p className="leading-8 text-[#78636e]">
                                Our community experiences are created to make business
                                networking feel natural, welcoming and meaningful.
                                Whether you want to learn something new, introduce
                                your business or meet like-minded entrepreneurs,
                                there is something to discover.
                            </p>

                            <p className="mt-4 leading-8 text-[#78636e]">
                                From informal coffee meetups to learning workshops
                                and business showcases, every experience is an
                                opportunity to connect and grow.
                            </p>
                        </div>

                    </div>
                </section>

                {/* EVENT EXPERIENCES */}
                <section
                    id="event-experiences"
                    className="bg-white px-6 py-20 sm:py-24"
                >
                    <div className="mx-auto max-w-7xl">

                        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">

                            <div className="max-w-2xl">
                                <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a4517c]">
                                    Discover Our Experiences
                                </p>

                                <h2 className="mt-4 text-3xl font-bold text-[#542642] sm:text-4xl">
                                    Something for Every
                                    <span className="font-serif italic text-[#a34f75]">
                                        {" "}Business Journey.
                                    </span>
                                </h2>
                            </div>

                            <p className="max-w-md text-sm leading-7 text-[#78636e]">
                                Explore different ways to meet, learn, celebrate
                                and build relationships within the community.
                            </p>

                        </div>

                        <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                            {eventTypes.map((event) => (
                                <article
                                    key={event.number}
                                    className="group overflow-hidden rounded-3xl border border-[#f0e1e8] bg-[#fffafc] transition duration-300 hover:-translate-y-2 hover:shadow-xl"
                                >
                                    <div className="relative h-56 overflow-hidden">
                                        <img
                                            src={event.image}
                                            alt={event.title}
                                            loading="lazy"
                                            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                                        />

                                        <div className="absolute inset-0 bg-gradient-to-t from-[#321726]/50 to-transparent" />

                                        <span className="absolute left-5 top-5 rounded-full bg-white/90 px-4 py-2 text-xs font-semibold text-[#8b4565]">
                                            {event.tag}
                                        </span>

                                        <span className="absolute bottom-4 right-5 font-serif text-4xl italic text-white/90">
                                            {event.number}
                                        </span>
                                    </div>

                                    <div className="p-7">
                                        <h3 className="text-xl font-bold text-[#542642]">
                                            {event.title}
                                        </h3>

                                        <p className="mt-3 text-sm leading-7 text-[#796a71]">
                                            {event.description}
                                        </p>

                                        <div className="mt-5 h-px bg-[#f0e1e8]" />

                                        <p className="mt-4 text-xs font-bold uppercase tracking-widest text-[#a34f75]">
                                            Connect & Grow
                                        </p>
                                    </div>
                                </article>
                            ))}
                        </div>

                    </div>
                </section>

                {/* CULTURAL INCLUSION */}
                <section className="bg-[#f8edf2] px-6 py-20 sm:py-24">
                    <div className="mx-auto max-w-7xl">

                        <div className="grid items-center gap-12 lg:grid-cols-2">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a4517c]">
                                    An Inclusive Community
                                </p>

                                <h2 className="mt-5 text-3xl font-bold leading-tight text-[#542642] sm:text-5xl">
                                    Different Backgrounds.
                                    <span className="mt-2 block font-serif italic text-[#a34f75]">
                                        Shared Ambitions.
                                    </span>
                                </h2>

                                <p className="mt-6 leading-8 text-[#78636e]">
                                    Women from different religions, regions and cultural
                                    backgrounds bring unique experiences and perspectives
                                    to entrepreneurship. Our community celebrates this
                                    diversity and welcomes women who want to learn,
                                    connect and grow together.
                                </p>

                                <p className="mt-5 leading-8 text-[#78636e]">
                                    From business discussions to product showcases,
                                    our aim is to create a respectful environment where
                                    every woman can participate and share her ideas.
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                {culturalImages.map((item) => (
                                    <div
                                        key={item.image}
                                        className="relative overflow-hidden rounded-2xl"
                                    >
                                        <img
                                            src={item.image}
                                            alt={item.alt}
                                            loading="lazy"
                                            style={{
                                                objectPosition: item.objectPosition || "center",
                                            }}
                                            className="h-52 w-full object-cover sm:h-64"
                                        />

                                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent p-3">
                                            <p className="text-xs font-semibold text-white">
                                                {item.label}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <p className="mt-8 text-center text-xs leading-6 text-[#93828a]">
                            Cultural photographs are illustrative visuals and are not
                            verified photographs of specific WBC members or events.
                        </p>
                    </div>
                </section>

                {/* SAMPLE MEETUP AGENDA */}
                <section className="bg-white px-6 py-20 sm:py-24">
                    <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2 lg:items-center">

                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a4517c]">
                                A Look Inside Our Meetups
                            </p>

                            <h2 className="mt-5 text-3xl font-bold leading-tight text-[#542642] sm:text-5xl">
                                Meaningful Moments.
                                <span className="block font-serif italic text-[#a34f75]">
                                    Useful Conversations.
                                </span>
                            </h2>

                            <p className="mt-6 leading-8 text-[#78636e]">
                                A community meetup can bring together introductions,
                                learning, business pitches and open networking.
                                Here is an example of how a gathering may be organised.
                            </p>

                            <p className="mt-4 text-sm leading-7 text-[#78636e]">
                                The actual agenda, speakers and schedule will depend
                                on each approved event.
                            </p>

                            <Link
                                href="/membership"
                                className="mt-8 inline-block rounded-full border border-[#8b4565] px-7 py-3.5 text-sm font-semibold text-[#8b4565] transition hover:bg-[#f8eaf0]"
                            >
                                Explore Membership →
                            </Link>
                        </div>

                        <div className="rounded-3xl border border-[#f0e1e8] bg-[#fbf3f6] p-7 shadow-sm sm:p-10">
                            <p className="text-xs font-bold uppercase tracking-widest text-[#a4517c]">
                                Example Schedule
                            </p>

                            <h3 className="mt-3 text-2xl font-bold text-[#542642]">
                                Sample Meetup Agenda
                            </h3>

                            <div className="mt-8 space-y-5">
                                {sampleAgenda.map(([activity, duration], index) => (
                                    <div
                                        key={activity}
                                        className="flex items-center gap-4 border-b border-[#eadde3] pb-4 last:border-0"
                                    >
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-[#8b4565]">
                                            {String(index + 1).padStart(2, "0")}
                                        </div>

                                        <p className="flex-1 text-sm font-semibold text-[#542642]">
                                            {activity}
                                        </p>

                                        <p className="whitespace-nowrap text-xs text-[#987b89]">
                                            {duration}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <p className="mt-4 text-xs leading-6 text-[#93828a]">
                                Illustrative agenda only. Actual event schedules may vary.
                            </p>
                        </div>

                    </div>
                </section>

                {/* EVENT INFORMATION */}
                <section className="px-6 py-20 sm:py-24">
                    <div className="mx-auto max-w-7xl">

                        <div className="mx-auto max-w-3xl text-center">
                            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a4517c]">
                                Event Information
                            </p>

                            <h2 className="mt-4 text-3xl font-bold text-[#542642] sm:text-4xl">
                                Everything You Need to Know
                            </h2>

                            <p className="mt-4 leading-7 text-[#78636e]">
                                Each approved event should display the information
                                members and guests need before completing registration.
                            </p>
                        </div>

                        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {eventFeatures.map((feature, index) => (
                                <div
                                    key={feature}
                                    className="flex items-center gap-4 rounded-2xl border border-[#f0e1e8] bg-white p-5 shadow-sm"
                                >
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f8eaf0] text-sm font-bold text-[#a34f75]">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>

                                    <p className="text-sm font-semibold text-[#542642]">
                                        {feature}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <p className="mt-6 text-center text-xs leading-6 text-[#93828a]">
                            Pricing, seating, booking and ticket information must be
                            displayed using the details configured for each approved event.
                        </p>

                        <div className="mt-10 grid gap-6 md:grid-cols-2">
                            <div className="rounded-3xl border border-[#eadde5] bg-white p-7">
                                <p className="text-xs font-bold uppercase tracking-widest text-[#a4517c]">
                                    Member Registration
                                </p>

                                <h3 className="mt-3 text-xl font-semibold text-[#542642]">
                                    Member Ticket Price
                                </h3>

                                <p className="mt-3 text-sm leading-7 text-[#78636e]">
                                    The event's configured member price should be shown
                                    clearly. Members must sign in before completing a
                                    member booking.
                                </p>

                                <Link
                                    href="/login"
                                    className="mt-6 inline-flex rounded-full bg-[#7c365d] px-6 py-3 text-sm font-semibold text-white hover:bg-[#602746]"
                                >
                                    Member Login →
                                </Link>
                            </div>

                            <div className="rounded-3xl border border-[#eadde5] bg-white p-7">
                                <p className="text-xs font-bold uppercase tracking-widest text-[#a4517c]">
                                    Guest Registration
                                </p>

                                <h3 className="mt-3 text-xl font-semibold text-[#542642]">
                                    Non-Member Ticket Price
                                </h3>

                                <p className="mt-3 text-sm leading-7 text-[#78636e]">
                                    The configured non-member price should be visible
                                    separately, with its own registration details and
                                    booking confirmation.
                                </p>

                                <Link
                                    href="/register"
                                    className="mt-6 inline-flex rounded-full border border-[#7c365d] px-6 py-3 text-sm font-semibold text-[#7c365d] hover:bg-[#f8eaf0]"
                                >
                                    Registration →
                                </Link>
                            </div>
                        </div>

                        <div className="mt-8 rounded-3xl bg-[#f8eaf0] p-7 sm:p-9">
                            <p className="text-xs font-bold uppercase tracking-widest text-[#a4517c]">
                                After Registration
                            </p>

                            <h3 className="mt-3 text-2xl font-semibold text-[#542642]">
                                Marketing Toolkit & QR Code
                            </h3>

                            <p className="mt-4 max-w-3xl leading-7 text-[#78636e]">
                                The downloadable Marketing Toolkit should include the
                                attendee's unique Registration ID and QR code for event
                                entry verification. The QR scanning application will be
                                handled separately from the website.
                            </p>
                        </div>

                    </div>
                </section>

                {/* WHY ATTEND */}
                <section className="bg-[#542642] px-6 py-20 text-white sm:py-24">
                    <div className="mx-auto max-w-7xl">

                        <div className="mx-auto max-w-2xl text-center">
                            <p className="text-xs font-bold uppercase tracking-[0.25em] text-pink-200">
                                Why Be a Part?
                            </p>

                            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
                                Grow Through
                                <span className="font-serif italic text-pink-200">
                                    {" "}Community.
                                </span>
                            </h2>

                            <p className="mt-5 leading-7 text-pink-100">
                                Every connection can open a new door. Make time to
                                learn, share and grow together.
                            </p>
                        </div>

                        <div className="mt-12 grid gap-7 md:grid-cols-3">
                            {eventBenefits.map((benefit) => (
                                <article
                                    key={benefit.title}
                                    className="rounded-3xl border border-white/15 bg-white/5 p-8 transition hover:-translate-y-2 hover:bg-white/10"
                                >
                                    <p className="font-serif text-4xl italic text-pink-200">
                                        {benefit.number}
                                    </p>

                                    <h3 className="mt-6 text-xl font-bold">
                                        {benefit.title}
                                    </h3>

                                    <p className="mt-4 text-sm leading-7 text-pink-100">
                                        {benefit.description}
                                    </p>
                                </article>
                            ))}
                        </div>

                    </div>
                </section>

                {/* FINAL CTA */}
                <section className="px-6 py-20 sm:py-24">
                    <div className="mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-gradient-to-r from-[#542642] to-[#8b4565] px-7 py-16 text-center text-white shadow-xl sm:px-16">

                        <p className="text-xs font-bold uppercase tracking-[0.25em] text-pink-200">
                            Your Community Awaits
                        </p>

                        <h2 className="mt-5 text-3xl font-bold sm:text-5xl">
                            Your Next Connection
                            <span className="block font-serif italic text-pink-200">
                                Could Start Here.
                            </span>
                        </h2>

                        <p className="mx-auto mt-6 max-w-2xl leading-8 text-[#f5dce8]">
                            Become a part of Women Business Club and discover
                            a community that believes in supporting, celebrating
                            and growing together.
                        </p>

                        <Link
                            href="/register"
                            className="mt-9 inline-block rounded-full bg-white px-9 py-4 text-sm font-bold text-[#542642] transition hover:-translate-y-1 hover:bg-[#f5e8ee]"
                        >
                            Join Women Business Club →
                        </Link>

                    </div>
                </section>

            </main>

            <Footer />
        </>
    );
}



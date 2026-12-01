
const overviewCards = [
    {
        title: "Total Members",
        value: "—",
        description: "Registered club members",
    },
    {
        title: "Pending Approvals",
        value: "—",
        description: "Members awaiting approval",
    },
    {
        title: "Upcoming Events",
        value: "—",
        description: "Scheduled club events",
    },
    {
        title: "Pending Payments",
        value: "—",
        description: "Payments awaiting verification",
    },
];

export default function AdminOverview() {
    return (
        <div className="mx-auto max-w-7xl">

            {/* Page Heading */}
            <div className="mb-8">
                <p className="mb-2 text-sm font-medium text-[#a34f75]">
                    Women Business Club / Administration
                </p>

                <h1 className="text-2xl font-bold text-[#512d40] sm:text-3xl">
                    Admin Overview
                </h1>

                <p className="mt-2 text-sm text-[#8b7180]">
                    Manage your club members, memberships and events.
                </p>
            </div>

            {/* Welcome Section */}
            <div className="mb-8 rounded-2xl bg-gradient-to-r from-[#512d40] to-[#87516d] p-6 text-white sm:p-8">
                <p className="text-sm text-white/80">
                    Welcome to
                </p>

                <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                    Women Business Club Admin Panel
                </h2>

                <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80">
                    Manage member registrations, membership activities
                    and club events from one place.
                </p>
            </div>

            {/* Summary Cards */}
            <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

                {overviewCards.map((card) => (
                    <div
                        key={card.title}
                        className="rounded-2xl border border-[#f0dfe7] bg-white p-6 shadow-sm"
                    >
                        <p className="text-sm font-medium text-[#8b7180]">
                            {card.title}
                        </p>

                        <h3 className="mt-3 text-3xl font-bold text-[#512d40]">
                            {card.value}
                        </h3>

                        <p className="mt-2 text-xs text-[#a58b98]">
                            {card.description}
                        </p>
                    </div>
                ))}

            </div>

            {/* Management Sections */}
            <div className="grid gap-6 lg:grid-cols-2">

                {/* Member Management */}
                <div className="rounded-2xl border border-[#f0dfe7] bg-white p-6 shadow-sm">

                    <h2 className="text-lg font-bold text-[#512d40]">
                        Member Management
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-[#8b7180]">
                        Review member registrations and manage their
                        membership status.
                    </p>

                    <div className="mt-5 rounded-xl bg-[#fff8fb] p-4">
                        <p className="text-sm font-medium text-[#654354]">
                            Member management will appear here.
                        </p>

                        <p className="mt-1 text-xs text-[#a58b98]">
                            Connect the member database to view registrations.
                        </p>
                    </div>

                </div>

                {/* Event Management */}
                <div className="rounded-2xl border border-[#f0dfe7] bg-white p-6 shadow-sm">

                    <h2 className="text-lg font-bold text-[#512d40]">
                        Event Management
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-[#8b7180]">
                        Create and manage club events and view member
                        registrations.
                    </p>

                    <div className="mt-5 rounded-xl bg-[#fff8fb] p-4">
                        <p className="text-sm font-medium text-[#654354]">
                            Event management will appear here.
                        </p>

                        <p className="mt-1 text-xs text-[#a58b98]">
                            Connect the event database to view event details.
                        </p>
                    </div>

                </div>

            </div>

            {/* Backend Notice */}
            <div className="mt-8 rounded-xl border border-[#eadde4] bg-white p-4">
                <p className="text-sm text-[#8b7180]">
                    <strong className="text-[#654354]">Development note:</strong>{" "}
                    Admin overview is currently a frontend layout.
                    Live member counts, payment records and event details
                    will be displayed after backend integration.
                </p>
            </div>

        </div>
    );
}

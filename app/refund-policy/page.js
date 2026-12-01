
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
    title: "Refund & Cancellation Policy | Women Business Club",
    description: "Read the refund and cancellation policy of Women Business Club membership and events.",
};

export default function RefundPolicyPage() {
    return (
        <>
            <Navbar />

            <main className="bg-[#fffaf7] min-h-screen">

                {/* Hero */}
                <section className="bg-[#542642] text-white px-6 py-16 text-center">
                    <p className="text-[#f3c8d8] uppercase tracking-[3px] text-sm mb-4">
                        Policies & Guidelines
                    </p>

                    <h1 className="text-4xl md:text-5xl font-bold mb-5">
                        Refund & Cancellation Policy
                    </h1>

                    <p className="max-w-2xl mx-auto text-white/80 leading-7">
                        Please read our refund and cancellation terms
                        carefully before purchasing a membership or booking an event.
                    </p>
                </section>

                {/* Policy Content */}
                <section className="max-w-4xl mx-auto px-6 py-14">

                    <p className="text-sm text-[#987d8b] mb-8">
                        Last Updated: November 2026
                    </p>

                    <div className="space-y-10 text-[#765d69] leading-8">

                        <div>
                            <h2 className="text-2xl font-bold text-[#542642] mb-3">
                                1. Membership Fees
                            </h2>
                            <p>
                                Membership fees are charged for the selected
                                membership period and its associated benefits.
                                Please review the membership plan carefully
                                before completing your payment.
                            </p>
                        </div>

                        <div>
                            <h2 className="text-2xl font-bold text-[#542642] mb-3">
                                2. Membership Refunds
                            </h2>
                            <p>
                                Membership refund requests will be reviewed
                                by the Women Business Club administration.
                                Refund eligibility and any applicable deductions
                                will be determined according to the terms
                                communicated at the time of purchase and
                                applicable law.
                            </p>
                        </div>

                        <div>
                            <h2 className="text-2xl font-bold text-[#542642] mb-3">
                                3. Membership Cancellation
                            </h2>
                            <p>
                                Members may request cancellation by contacting
                                the club administration. Cancellation does not
                                automatically mean that a refund will be issued.
                            </p>
                        </div>

                        <div>
                            <h2 className="text-2xl font-bold text-[#542642] mb-3">
                                4. Event Cancellation
                            </h2>
                            <p>
                                If an event is cancelled by Women Business Club,
                                registered participants will be informed about
                                the available refund or alternative arrangements.
                            </p>
                        </div>

                        <div>
                            <h2 className="text-2xl font-bold text-[#542642] mb-3">
                                5. Event Rescheduling
                            </h2>
                            <p>
                                If an event is rescheduled, registered participants
                                will be notified of the revised date and time.
                                Alternative arrangements will be communicated
                                where applicable.
                            </p>
                        </div>

                        <div>
                            <h2 className="text-2xl font-bold text-[#542642] mb-3">
                                6. Refund Processing
                            </h2>
                            <p>
                                Approved refunds will be processed through the
                                original payment method wherever possible.
                                The time taken may depend on the payment provider
                                and banking process.
                            </p>
                        </div>

                        <div>
                            <h2 className="text-2xl font-bold text-[#542642] mb-3">
                                7. Duplicate or Failed Payments
                            </h2>
                            <p>
                                If you are charged more than once or face a
                                payment issue, contact the administration with
                                your transaction details so the issue can be reviewed.
                            </p>
                        </div>

                        <div>
                            <h2 className="text-2xl font-bold text-[#542642] mb-3">
                                8. Contact for Refund Queries
                            </h2>
                            <p>
                                For membership cancellation, refund requests
                                or payment-related questions, please contact
                                Women Business Club through our Contact Us page.
                            </p>

                            <a
                                href="/contact"
                                className="inline-block mt-4 bg-[#8b4565] text-white px-6 py-3 rounded-full font-semibold hover:bg-[#713650] transition"
                            >
                                Contact Us →
                            </a>
                        </div>

                    </div>

                </section>

            </main>

            <Footer />
        </>
    );
}

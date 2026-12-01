
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";


function formatMoney(value) {
    return `₹${Number(value || 0).toLocaleString("en-IN", {
        maximumFractionDigits: 2,
    })}`;
}

const initialPricing = {
    baseAmount: 0,
    discountAmount: 0,
    payableAmount: 0,
    appliedCoupon: null,
};

export default function PaymentPage() {
    const router = useRouter();

    const [member, setMember] = useState(null);
    const [pricing, setPricing] = useState(initialPricing);

    const [couponCode, setCouponCode] = useState("");
    const [couponMessage, setCouponMessage] = useState("");

    const [loading, setLoading] = useState(true);
    const [paying, setPaying] = useState(false);
    const [applyingCoupon, setApplyingCoupon] = useState(false);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Fetch registered member's payment details
    useEffect(() => {
        let isMounted = true;

        async function fetchPaymentDetails() {
            try {
                const response = await fetch("/api/mock-payment", {
                    cache: "no-store",
                });

                const result = await response.json();

                if (response.status === 401) {
                    router.replace("/register");
                    return;
                }

                if (!response.ok || !result.success) {
                    if (isMounted) {
                        setError(
                            result.message ||
                            "Unable to load payment details."
                        );
                    }
                    return;
                }

                if (isMounted) {
                    setMember(result.member);

                    setPricing(
                        result.pricing || {
                            ...initialPricing,
                            baseAmount: result.member.amount,
                            payableAmount: result.member.amount,
                        }
                    );

                    setCouponMessage(
                        result.couponMessage || ""
                    );

                    if (result.pricing?.appliedCoupon) {
                        setCouponCode(
                            result.pricing.appliedCoupon.code || ""
                        );
                    }
                }

            } catch (error) {
                console.error("Payment Details Error:", error);

                if (isMounted) {
                    setError(
                        "Unable to connect to the server."
                    );
                }

            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        fetchPaymentDetails();

        return () => {
            isMounted = false;
        };
    }, [router]);

    // Apply Coupon
    async function handleApplyCoupon(event) {
        event.preventDefault();

        if (!couponCode.trim() || applyingCoupon || paying) {
            return;
        }

        try {
            setApplyingCoupon(true);
            setError("");
            setMessage("");
            setCouponMessage("");

            const response = await fetch("/api/mock-payment", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    action: "applyCoupon",
                    code: couponCode.trim().toUpperCase(),
                }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to apply coupon."
                );
            }

            setPricing(result.pricing);

            setCouponCode(
                result.pricing?.appliedCoupon?.code || couponCode.toUpperCase()
            );

            setMessage(result.message || "Coupon applied successfully.");

        } catch (error) {
            setError(
                error.message || "Unable to apply coupon."
            );
        } finally {
            setApplyingCoupon(false);
        }
    }

    // Remove Applied Coupon
    async function handleRemoveCoupon() {
        try {
            setApplyingCoupon(true);
            setError("");
            setMessage("");
            setCouponMessage("");

            const response = await fetch("/api/mock-payment", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    action: "removeCoupon",
                }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to remove coupon."
                );
            }

            setPricing(result.pricing);
            setCouponCode("");

            setMessage(result.message || "Coupon removed successfully.");

        } catch (error) {
            setError(
                error.message || "Unable to remove coupon."
            );
        } finally {
            setApplyingCoupon(false);
        }
    }

    // Simulate payment
    async function handlePayment(action) {
        try {
            setPaying(true);
            setError("");
            setMessage("");

            const response = await fetch("/api/mock-payment", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ action }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                setError(
                    result.message || "Payment failed."
                );
                return;
            }

            if (
                action === "success" &&
                result.paymentStatus === "paid"
            ) {
                setMessage(
                    `Payment successful! ${formatMoney(result.amount)} paid. Your membership is activated. Redirecting to Login...`
                );

                setTimeout(() => {
                    router.replace("/login");
                    router.refresh();
                }, 2000);

                return;
            }

            setMessage(
                result.message ||
                "Demo payment failed. Please try again."
            );

            if (action === "failed") {
                setMember((previous) => ({
                    ...previous,
                    paymentStatus: "failed",
                }));
            }

        } catch (error) {
            console.error("Payment Error:", error);

            setError(
                "Something went wrong. Please try again."
            );
        } finally {
            setPaying(false);
        }
    }

    const originalAmount =
        pricing.baseAmount || member?.amount || 0;

    const discountAmount =
        pricing.discountAmount || 0;

    const finalAmount =
        pricing.payableAmount ?? member?.amount ?? 0;

    const appliedCoupon = pricing.appliedCoupon;

    return (
        <>


            <main className="payment-page">
                <div className="payment-container">

                    {/* Page Heading */}
                    <div className="payment-heading">
                        <span className="payment-tag">
                            MEMBERSHIP PAYMENT
                        </span>

                        <h1>Complete Your Membership</h1>

                        <p>
                            Activate your Women Business Club membership
                            by completing the demo payment.
                        </p>
                    </div>

                    {/* Loading */}
                    {loading ? (
                        <div className="payment-card">
                            <p>
                                Loading your payment details...
                            </p>
                        </div>
                    ) : error && !member ? (
                        <div className="payment-card">
                            <p className="payment-error">
                                {error}
                            </p>

                            <button
                                className="payment-secondary-btn"
                                onClick={() => router.push("/register")}
                            >
                                Go to Registration
                            </button>
                        </div>
                    ) : member ? (
                        <div className="payment-card">

                            {/* Membership Plan */}
                            <div className="payment-plan-header">
                                <div>
                                    <span className="payment-small-label">
                                        SELECTED MEMBERSHIP
                                    </span>

                                    <h2>
                                        {member.membershipPlan} Plan
                                    </h2>
                                </div>

                                <span className="payment-status">
                                    Pending Payment
                                </span>
                            </div>

                            {/* Payment Amount */}
                            <div className="payment-amount-section">
                                <span className="payment-small-label">
                                    AMOUNT TO PAY
                                </span>

                                <h1>
                                    {formatMoney(finalAmount)}
                                </h1>

                                {discountAmount > 0 && (
                                    <div className="discount-summary">
                                        <span className="original-price">
                                            {formatMoney(originalAmount)}
                                        </span>

                                        <span className="discount-badge">
                                            You save {formatMoney(discountAmount)}
                                        </span>
                                    </div>
                                )}

                                <p>
                                    Indian Rupees (INR)
                                </p>
                            </div>

                            {/* Payment Details */}
                            <div className="payment-details">
                                <div>
                                    <span>Member Name</span>
                                    <strong>{member.fullName}</strong>
                                </div>

                                <div>
                                    <span>Membership Plan</span>
                                    <strong>{member.membershipPlan}</strong>
                                </div>

                                <div>
                                    <span>Original Amount</span>
                                    <strong>
                                        {formatMoney(originalAmount)}
                                    </strong>
                                </div>

                                {discountAmount > 0 && (
                                    <div>
                                        <span>Coupon Discount</span>
                                        <strong className="discount-text">
                                            - {formatMoney(discountAmount)}
                                        </strong>
                                    </div>
                                )}

                                {appliedCoupon && (
                                    <div>
                                        <span>Applied Coupon</span>
                                        <strong className="coupon-text">
                                            {appliedCoupon.code}
                                        </strong>
                                    </div>
                                )}

                                <div className="payment-total-row">
                                    <span>Final Payable Amount</span>
                                    <strong>
                                        {formatMoney(finalAmount)}
                                    </strong>
                                </div>

                                <div>
                                    <span>Payment Status</span>
                                    <strong>
                                        {member.paymentStatus === "failed"
                                            ? "Previous attempt failed"
                                            : "Not Paid"}
                                    </strong>
                                </div>

                                <div>
                                    <span>Payment Type</span>
                                    <strong>Demo Payment</strong>
                                </div>
                            </div>

                            {/* Coupon Application */}
                            <section className="coupon-section">
                                <h3>Have a Coupon Code?</h3>

                                <p className="coupon-description">
                                    Apply your promotional coupon to get a membership discount.
                                </p>

                                <form
                                    onSubmit={handleApplyCoupon}
                                    className="coupon-form"
                                >
                                    <input
                                        type="text"
                                        value={couponCode}
                                        onChange={(event) =>
                                            setCouponCode(
                                                event.target.value.toUpperCase()
                                            )
                                        }
                                        placeholder="Enter coupon code"
                                        maxLength={30}
                                        disabled={
                                            applyingCoupon ||
                                            paying ||
                                            Boolean(appliedCoupon)
                                        }
                                    />

                                    {appliedCoupon ? (
                                        <button
                                            type="button"
                                            onClick={handleRemoveCoupon}
                                            disabled={applyingCoupon || paying}
                                            className="coupon-remove-btn"
                                        >
                                            {applyingCoupon
                                                ? "Please wait..."
                                                : "Remove"}
                                        </button>
                                    ) : (
                                        <button
                                            type="submit"
                                            disabled={
                                                applyingCoupon ||
                                                paying ||
                                                !couponCode.trim()
                                            }
                                            className="coupon-apply-btn"
                                        >
                                            {applyingCoupon
                                                ? "Applying..."
                                                : "Apply Coupon"}
                                        </button>
                                    )}
                                </form>

                                {appliedCoupon && (
                                    <p className="coupon-applied-message">
                                        Coupon {appliedCoupon.code} applied successfully.
                                    </p>
                                )}

                                {couponMessage && (
                                    <p className="coupon-warning">
                                        {couponMessage}
                                    </p>
                                )}
                            </section>

                            {/* Error Message */}
                            {error && (
                                <div className="payment-error">
                                    {error}
                                </div>
                            )}

                            {/* Success Message */}
                            {message && (
                                <div className="payment-success">
                                    {message}
                                </div>
                            )}

                            {/* Payment Actions */}
                            <div className="payment-actions">
                                <button
                                    className="payment-primary-btn"
                                    onClick={() => handlePayment("success")}
                                    disabled={paying || applyingCoupon}
                                >
                                    {paying
                                        ? "Please wait..."
                                        : `Simulate Successful Payment - ${formatMoney(finalAmount)}`}
                                </button>


                            </div>


                        </div>
                    ) : null}

                </div>
            </main>

            <style jsx>{`
                .payment-page {
                    min-height: 75vh;
                    padding: 65px 20px;
                    background: #f8f7fb;
                }

                .payment-container {
                    max-width: 650px;
                    margin: 0 auto;
                }

                .payment-heading {
                    text-align: center;
                    margin-bottom: 30px;
                }

                .payment-tag {
                    color: #8054a6;
                    font-size: 12px;
                    font-weight: 700;
                    letter-spacing: 2px;
                }

                .payment-heading h1 {
                    color: #292139;
                    font-size: 32px;
                    margin: 12px 0;
                }

                .payment-heading p {
                    color: #77717e;
                    line-height: 1.6;
                }

                .payment-card {
                    background: white;
                    border: 1px solid #eee8f2;
                    border-radius: 16px;
                    padding: 32px;
                    box-shadow: 0 10px 35px rgba(40, 20, 60, 0.06);
                }

                .payment-plan-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 12px;
                    padding-bottom: 22px;
                    border-bottom: 1px solid #eeeaf1;
                }

                .payment-small-label {
                    color: #89818f;
                    font-size: 11px;
                    font-weight: 700;
                    letter-spacing: 1px;
                }

                .payment-plan-header h2 {
                    color: #30243b;
                    margin: 8px 0 0;
                    font-size: 23px;
                }

                .payment-status {
                    background: #fff5e8;
                    color: #a66b18;
                    padding: 8px 12px;
                    border-radius: 20px;
                    font-size: 11px;
                    font-weight: 700;
                }

                .payment-amount-section {
                    text-align: center;
                    padding: 28px 0;
                }

                .payment-amount-section h1 {
                    color: #70458f;
                    font-size: 42px;
                    margin: 10px 0 4px;
                }

                .payment-amount-section p {
                    color: #89818f;
                    font-size: 13px;
                    margin: 5px 0 0;
                }

                .discount-summary {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: 10px;
                    margin-top: 8px;
                }

                .original-price {
                    color: #999;
                    font-size: 15px;
                    text-decoration: line-through;
                }

                .discount-badge {
                    background: #edf9f0;
                    color: #18733b;
                    padding: 5px 10px;
                    border-radius: 20px;
                    font-size: 12px;
                    font-weight: 700;
                }

                .payment-details {
                    background: #faf9fc;
                    border-radius: 10px;
                    padding: 18px;
                }

                .payment-details div {
                    display: flex;
                    justify-content: space-between;
                    gap: 12px;
                    padding: 10px 0;
                    font-size: 13px;
                }

                .payment-details span {
                    color: #827b89;
                }

                .payment-details strong {
                    color: #352a40;
                    text-align: right;
                }

                .payment-total-row {
                    border-top: 1px solid #e9e2ef;
                    margin-top: 5px;
                    padding-top: 15px !important;
                }

                .discount-text {
                    color: #18733b !important;
                }

                .coupon-text {
                    color: #70458f !important;
                }

                .coupon-section {
                    margin-top: 24px;
                    padding: 20px;
                    border: 1px solid #eee3ef;
                    border-radius: 12px;
                    background: #fffafd;
                }

                .coupon-section h3 {
                    color: #35243e;
                    font-size: 15px;
                    font-weight: 700;
                }

                .coupon-description {
                    color: #89818f;
                    font-size: 12px;
                    line-height: 1.5;
                    margin-top: 5px;
                }

                .coupon-form {
                    display: flex;
                    gap: 10px;
                    margin-top: 15px;
                }

                .coupon-form input {
                    min-width: 0;
                    flex: 1;
                    padding: 12px;
                    border: 1px solid #ddd4e5;
                    border-radius: 8px;
                    outline: none;
                    font-size: 13px;
                }

                .coupon-form input:focus {
                    border-color: #79509a;
                }

                .coupon-form button {
                    padding: 12px 16px;
                    border-radius: 8px;
                    font-size: 12px;
                    font-weight: 700;
                    border: none;
                    cursor: pointer;
                    white-space: nowrap;
                }

                .coupon-apply-btn {
                    background: #79509a;
                    color: white;
                }

                .coupon-remove-btn {
                    background: #fff0f0;
                    color: #b42318;
                }

                .coupon-form button:disabled {
                    opacity: 0.55;
                    cursor: not-allowed;
                }

                .coupon-applied-message {
                    margin-top: 12px;
                    color: #18733b;
                    font-size: 12px;
                    font-weight: 600;
                }

                .coupon-warning {
                    margin-top: 12px;
                    color: #a66b18;
                    font-size: 12px;
                }

                .payment-actions {
                    display: grid;
                    gap: 12px;
                    margin-top: 24px;
                }

                .payment-primary-btn,
                .payment-failed-btn,
                .payment-secondary-btn {
                    width: 100%;
                    padding: 14px;
                    border-radius: 8px;
                    font-size: 14px;
                    font-weight: 700;
                    cursor: pointer;
                    border: none;
                }

                .payment-primary-btn {
                    background: #79509a;
                    color: white;
                }

                .payment-primary-btn:hover {
                    background: #633d82;
                }

                .payment-failed-btn {
                    background: white;
                    border: 1px solid #ddd4e5;
                    color: #6b536f;
                }

                .payment-secondary-btn {
                    background: #79509a;
                    color: white;
                    margin-top: 15px;
                }

                .payment-primary-btn:disabled,
                .payment-failed-btn:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                .payment-note {
                    color: #89818f;
                    font-size: 12px;
                    text-align: center;
                    line-height: 1.6;
                    margin: 20px 0 0;
                }

                .payment-error,
                .payment-success {
                    padding: 12px;
                    border-radius: 8px;
                    font-size: 13px;
                    margin-top: 16px;
                }

                .payment-error {
                    background: #fff0f0;
                    color: #b42318;
                }

                .payment-success {
                    background: #edf9f0;
                    color: #18733b;
                }

                @media (max-width: 550px) {
                    .payment-page {
                        padding: 40px 14px;
                    }

                    .payment-card {
                        padding: 22px 16px;
                    }

                    .payment-heading h1 {
                        font-size: 26px;
                    }

                    .payment-plan-header h2 {
                        font-size: 19px;
                    }

                    .payment-amount-section h1 {
                        font-size: 35px;
                    }

                    .payment-details div {
                        font-size: 12px;
                    }

                    .coupon-section {
                        padding: 15px;
                    }

                    .coupon-form {
                        flex-direction: column;
                    }

                    .coupon-form button {
                        width: 100%;
                    }
                }
            `}</style>


        </>
    );
}

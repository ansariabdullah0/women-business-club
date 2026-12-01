export async function sendEmail({
    to,
    subject,
    html,
    text,
    idempotencyKey,
}) {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.EMAIL_FROM;

    if (!apiKey || !from) {
        throw new Error(
            "Email configuration is missing. Check RESEND_API_KEY and EMAIL_FROM."
        );
    }

    if (
        typeof to !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)
    ) {
        throw new Error("Invalid recipient email address.");
    }

    if (!subject || (!html && !text)) {
        throw new Error("Email subject and content are required.");
    }

    const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
    };

    if (idempotencyKey) {
        headers["Idempotency-Key"] = idempotencyKey;
    }

    const response = await fetch(
        "https://api.resend.com/emails",
        {
            method: "POST",
            headers,
            cache: "no-store",
            body: JSON.stringify({
                from,
                to: [to],
                subject,
                html,
                text,
            }),
        }
    );

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            result.message || "Unable to send email."
        );
    }

    return {
        emailId: result.id,
    };
}
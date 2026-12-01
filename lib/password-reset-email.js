import nodemailer from "nodemailer";

let transporter;

function getTransporter() {
    const email = process.env.SMTP_EMAIL?.trim();
    const password = process.env.SMTP_APP_PASSWORD?.replace(/\s/g, "");

    if (!email || !password) {
        throw new Error("Gmail SMTP configuration is missing.");
    }

    if (!transporter) {
        transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: email,
                pass: password,
            },
        });
    }

    return { transporter, email };
}

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
    })[character]);
}

export async function sendPasswordResetEmail({
    to,
    resetUrl,
    memberName,
}) {
    if (
        typeof to !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)
    ) {
        throw new Error("Invalid recipient email address.");
    }

    let parsedUrl;

    try {
        parsedUrl = new URL(resetUrl);
    } catch {
        throw new Error("Invalid password reset URL.");
    }

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        throw new Error("Invalid reset link protocol.");
    }

    const { transporter, email } = getTransporter();

    const safeName = escapeHtml(memberName || "Member");
    const safeUrl = escapeHtml(resetUrl);

    const result = await transporter.sendMail({
        from: `"Women Business Club" <${email}>`,
        to,
        subject: "Reset Your Women Business Club Password",

        text: `
Hello ${memberName || "Member"},

You requested to reset your Women Business Club password.

Open this link to set your new password:

${resetUrl}

This link expires in 15 minutes and can only be used once.

If you did not request this, please ignore this email.

Women Business Club
        `,

        html: `
            <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto; padding: 25px; color: #542642;">

                <h2>Women Business Club</h2>

                <h3>Password Reset Request</h3>

                <p>Hello ${safeName},</p>

                <p>
                    You requested to reset your Women Business Club
                    account password.
                </p>

                <p>
                    Click below to create your new password:
                </p>

                <div style="text-align: center; margin: 30px 0;">
                    <a
                        href="${safeUrl}"
                        style="background: #7c365d; color: white; padding: 14px 25px; text-decoration: none; border-radius: 25px; font-weight: bold;"
                    >
                        Reset Password
                    </a>
                </div>

                <p>
                    This link expires in <strong>15 minutes</strong>
                    and can only be used once.
                </p>

                <p>
                    If you did not request this, please ignore this email.
                </p>

                <hr style="border: 0; border-top: 1px solid #eee;">

                <p style="font-size: 12px; color: #888;">
                    Women Business Club
                </p>    

            </div>
        `,
    });

    return {
        messageId: result.messageId,
    };
}
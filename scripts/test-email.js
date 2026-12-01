
import { sendEmail } from "../lib/email.js";

async function testEmail() {
    try {
        const to = process.argv[2];

        if (!to) {
            throw new Error(
                "Please provide your Resend account email address."
            );
        }

        console.log("Sending test email...");

        const result = await sendEmail({
            to,
            subject: "Women Business Club - Email Test",
            text: "Congratulations! Your WBC email configuration is working.",
            html: `
                <h2>Women Business Club</h2>
                <p>Congratulations!</p>
                <p>Your email configuration is working successfully.</p>
            `,
        });

        console.log("Email sent successfully!");
        console.log("Email ID:", result.emailId);

    } catch (error) {
        console.error("Email Test Failed:", error.message);
        process.exitCode = 1;
    }
}

testEmail();


import { sendEmail } from "../lib/email.js";

async function testReminderEmail() {
    try {
        const to = process.argv[2];

        if (!to) {
            throw new Error("Please provide your email address.");
        }

        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + 30);

        const formattedDate = expiryDate.toLocaleDateString("en-IN", {
            timeZone: "Asia/Kolkata",
            day: "2-digit",
            month: "long",
            year: "numeric",
        });

        const result = await sendEmail({
            to,
            subject: "Your WBC membership expires in 30 days",

            text: `
Hello Test Member,

Your Women Business Club membership is approaching its expiry date.

Days Remaining: 30
Expiry Date: ${formattedDate}

Please contact Women Business Club for membership renewal.

Regards,
Women Business Club Team
            `,

            html: `
            <div style="font-family:Arial,sans-serif;color:#382331;line-height:1.6;max-width:600px;margin:auto;">
                <div style="background:#542642;color:white;padding:24px;text-align:center;">
                    <h2>Women Business Club</h2>
                    <p>Membership Reminder</p>
                </div>

                <div style="padding:28px;background:#fffaf7;">
                    <h2>Hello Test Member,</h2>

                    <p>Your Women Business Club membership is approaching its expiry date.</p>

                    <div style="background:white;border:1px solid #f0dfe7;padding:18px;border-radius:10px;">
                        <p><strong>Days remaining:</strong> 30</p>
                        <p><strong>Expiry date:</strong> ${formattedDate}</p>
                    </div>

                    <p>Please contact Women Business Club for membership renewal.</p>

                    <p>
                        Regards,<br/>
                        <strong>Women Business Club Team</strong>
                    </p>
                </div>
            </div>
            `,
        });

        console.log("Reminder test email sent successfully!");
        console.log("Email ID:", result.emailId);

    } catch (error) {
        console.error("Reminder Email Test Failed:", error.message);
        process.exitCode = 1;
    }
}

testReminderEmail();

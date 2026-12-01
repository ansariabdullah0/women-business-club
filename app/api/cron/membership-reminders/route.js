
import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import clientPromise from "@/lib/mongodb";
import { sendEmail } from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const reminderDays = [30, 7, 1];

const paidStatuses = [
    "paid",
    "captured",
    "success",
    "completed",
];

const MAX_ATTEMPTS = 5;
const PROCESSING_TIMEOUT_MINUTES = 30;

// ============================================================
// CRON AUTHENTICATION
// ============================================================

function isAuthorized(request) {
    const secret = process.env.CRON_SECRET;

    if (!secret || secret.length < 32) {
        return false;
    }

    const authorization =
        request.headers.get("authorization") || "";

    if (!authorization.startsWith("Bearer ")) {
        return false;
    }

    const suppliedSecret = authorization.slice(7);

    const expected = Buffer.from(secret);
    const supplied = Buffer.from(suppliedSecret);

    return (
        expected.length === supplied.length &&
        timingSafeEqual(expected, supplied)
    );
}

// ============================================================
// NORMALIZE STATUS
// ============================================================

function normalizeStatus(value) {
    return String(value || "").trim().toLowerCase();
}

// ============================================================
// GET CURRENT DATE IN INDIA
// ============================================================

function getIndiaDateKey(value = new Date()) {
    // Preserve valid database date-only values
    if (
        typeof value === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        const check = new Date(`${value}T00:00:00.000Z`);

        if (
            !Number.isNaN(check.getTime()) &&
            check.toISOString().slice(0, 10) === value
        ) {
            return value;
        }

        return null;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    const parts = new Intl.DateTimeFormat("en", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(date);

    const year = parts.find(
        (part) => part.type === "year"
    )?.value;

    const month = parts.find(
        (part) => part.type === "month"
    )?.value;

    const day = parts.find(
        (part) => part.type === "day"
    )?.value;

    return `${year}-${month}-${day}`;
}

// ============================================================
// CALCULATE CALENDAR DAYS UNTIL EXPIRY
// ============================================================

function getDaysUntilExpiry(expiryKey, todayKey) {
    const expiry = Date.parse(
        `${expiryKey}T00:00:00.000Z`
    );

    const today = Date.parse(
        `${todayKey}T00:00:00.000Z`
    );

    return Math.round(
        (expiry - today) / 86400000
    );
}

// ============================================================
// AUTOMATIC MEMBERSHIP EXPIRY
// ============================================================

async function expirePastDueMemberships(
    members,
    todayKey,
    dryRun
) {
    const membersToCheck = await members.find(
        {
            role: "member",
        },
        {
            projection: {
                memberCode: 1,
                accountStatus: 1,
                membershipStatus: 1,
                paymentStatus: 1,
                membershipExpiryDate: 1,
                expiryDate: 1,
            },
        }
    ).toArray();

    let expired = 0;

    const wouldExpire = [];

    for (const member of membersToCheck) {
        const accountStatus = normalizeStatus(
            member.accountStatus
        );

        const membershipStatus = normalizeStatus(
            member.membershipStatus
        );

        const paymentStatus = normalizeStatus(
            member.paymentStatus
        );

        // Only expire currently active, paid memberships
        if (
            accountStatus !== "active" ||
            membershipStatus !== "active" ||
            !paidStatuses.includes(paymentStatus)
        ) {
            continue;
        }

        const expiryValue =
            member.membershipExpiryDate ||
            member.expiryDate;

        if (!expiryValue) {
            continue;
        }

        const expiryKey = getIndiaDateKey(expiryValue);

        if (!expiryKey) {
            continue;
        }

        // Membership remains valid throughout its expiry date.
        // Expire it only from the following Indian calendar day.
        if (expiryKey >= todayKey) {
            continue;
        }

        const preview = {
            memberCode: member.memberCode || null,
            expiryDate: expiryKey,
        };

        if (dryRun) {
            wouldExpire.push(preview);
            continue;
        }

        const now = new Date();

        const updateFilter = {
            _id: member._id,
            role: "member",

            accountStatus: member.accountStatus,
            membershipStatus: member.membershipStatus,
            paymentStatus: member.paymentStatus,
        };

        // Prevent an old expiry check from expiring a renewed member.
        if (member.membershipExpiryDate) {
            updateFilter.membershipExpiryDate =
                member.membershipExpiryDate;
        } else {
            updateFilter.$and = [
                {
                    $or: [
                        {
                            membershipExpiryDate: {
                                $exists: false,
                            },
                        },
                        {
                            membershipExpiryDate: null,
                        },
                        {
                            membershipExpiryDate: "",
                        },
                    ],
                },
                {
                    expiryDate: member.expiryDate,
                },
            ];
        }

        const result = await members.updateOne(
            updateFilter,
            {
                $set: {
                    membershipStatus: "expired",
                    membershipExpiredAt: now,
                    updatedAt: now,
                },
            }
        );

        if (result.modifiedCount === 1) {
            expired++;

            console.log(
                "Membership automatically expired:",
                member.memberCode || member._id.toString()
            );
        }
    }

    return {
        expired,
        wouldExpire,
    };
}

// ============================================================
// ESCAPE USER DATA BEFORE PUTTING IT INTO HTML
// ============================================================

function escapeHtml(value) {
    return String(value || "").replace(
        /[&<>"']/g,
        (character) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        })[character]
    );
}

// ============================================================
// CREATE MEMBERSHIP REMINDER EMAIL
// ============================================================

function createReminderEmail(member, days, expiryKey) {
    const name = escapeHtml(
        member.fullName || "Member"
    );

    const expiryDate = new Date(
        `${expiryKey}T00:00:00.000Z`
    ).toLocaleDateString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "long",
        year: "numeric",
    });

    const subject =
        days === 1
            ? "Your WBC membership expires tomorrow"
            : `Your WBC membership expires in ${days} days`;

    const text = [
        `Hello ${member.fullName || "Member"},`,
        "",
        `Your Women Business Club membership expires in ${days} day(s).`,
        `Expiry date: ${expiryDate}`,
        "",
        "Please contact Women Business Club for membership renewal.",
        "",
        "Women Business Club",
    ].join("\n");

    const html = `
        <div style="font-family:Arial,sans-serif;color:#382331;line-height:1.6;max-width:600px;margin:auto;">
            <div style="background:#542642;color:white;padding:24px;text-align:center;">
                <h2 style="margin:0;">Women Business Club</h2>
                <p style="margin:6px 0 0;">Membership Reminder</p>
            </div>

            <div style="padding:28px;background:#fffaf7;">
                <h2>Hello ${name},</h2>

                <p>Your Women Business Club membership is approaching its expiry date.</p>

                <div style="background:#ffffff;border:1px solid #f0dfe7;padding:18px;border-radius:10px;">
                    <p><strong>Days remaining:</strong> ${days}</p>
                    <p><strong>Expiry date:</strong> ${expiryDate}</p>
                </div>

                <p>Please contact Women Business Club for membership renewal.</p>

                <p style="margin-top:28px;">
                    Regards,<br/>
                    <strong>Women Business Club Team</strong>
                </p>
            </div>
        </div>
    `;

    return {
        subject,
        html,
        text,
    };
}

// ============================================================
// CLAIM REMINDER AND PREVENT DUPLICATE PROCESSING
// ============================================================

async function claimReminder(logs, reminder) {
    const existing = await logs.findOne({
        memberId: reminder.memberId,
        expiryDateKey: reminder.expiryDateKey,
        reminderDays: reminder.reminderDays,
    });

    if (existing?.status === "sent") {
        return false;
    }

    const now = new Date();

    const staleTime = new Date(
        now.getTime() -
        PROCESSING_TIMEOUT_MINUTES * 60 * 1000
    );

    if (existing) {
        if (
            Number(existing.attempts || 0) >= MAX_ATTEMPTS
        ) {
            return false;
        }

        let retryFilter;

        if (existing.status === "failed") {
            retryFilter = {
                _id: existing._id,
                status: "failed",
            };

        } else if (existing.status === "processing") {
            const processingStartedAt =
                existing.processingStartedAt
                    ? new Date(existing.processingStartedAt)
                    : new Date(0);

            if (
                !Number.isNaN(processingStartedAt.getTime()) &&
                processingStartedAt >= staleTime
            ) {
                return false;
            }

            retryFilter = {
                _id: existing._id,
                status: "processing",
                $or: [
                    {
                        processingStartedAt: {
                            $lt: staleTime,
                        },
                    },
                    {
                        processingStartedAt: {
                            $exists: false,
                        },
                    },
                ],
            };

        } else {
            return false;
        }

        const retry = await logs.updateOne(
            retryFilter,
            {
                $set: {
                    status: "processing",
                    processingStartedAt: now,
                    updatedAt: now,
                    lastError: null,
                },
                $inc: {
                    attempts: 1,
                },
            }
        );

        return retry.modifiedCount === 1;
    }

    try {
        await logs.insertOne({
            ...reminder,
            status: "processing",
            attempts: 1,
            processingStartedAt: now,
            createdAt: now,
            updatedAt: now,
        });

        return true;

    } catch (error) {
        if (error.code === 11000) {
            return false;
        }

        throw error;
    }
}

// ============================================================
// GET: AUTOMATIC EXPIRY + DAILY MEMBERSHIP REMINDERS
// ============================================================

export async function GET(request) {
    try {
        // Authenticate scheduled requests
        if (!isAuthorized(request)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Unauthorized scheduled request.",
                },
                { status: 401 }
            );
        }

        const client = await clientPromise;

        const db = client.db(
            process.env.DB_NAME || "women_business_club"
        );

        const members = db.collection("members");

        const logs = db.collection(
            "membershipReminderLogs"
        );

        // One reminder record per member, expiry date and reminder day
        await logs.createIndex(
            {
                memberId: 1,
                expiryDateKey: 1,
                reminderDays: 1,
            },
            {
                unique: true,
            }
        );

        const todayKey = getIndiaDateKey();

        const dryRun =
            new URL(request.url).searchParams.get("dryRun") === "1";

        if (!todayKey) {
            throw new Error(
                "Unable to determine current Indian date."
            );
        }

        // ----------------------------------------------------
        // 1. AUTOMATICALLY EXPIRE MEMBERSHIPS
        // ----------------------------------------------------

        const expiryResult = await expirePastDueMemberships(
            members,
            todayKey,
            dryRun
        );

        // ----------------------------------------------------
        // 2. FETCH MEMBERS FOR EXPIRY REMINDERS
        // ----------------------------------------------------

        const dueReminders = [];

        const membersToCheck = await members.find(
            {
                role: "member",
                email: {
                    $type: "string",
                },
            },
            {
                projection: {
                    memberCode: 1,
                    fullName: 1,
                    email: 1,
                    accountStatus: 1,
                    membershipStatus: 1,
                    paymentStatus: 1,
                    membershipExpiryDate: 1,
                    expiryDate: 1,
                    membershipPlan: 1,
                },
            }
        ).toArray();

        // Only active, paid and non-expired members qualify
        const activeMembers = membersToCheck.filter(
            (member) => {
                const accountStatus = normalizeStatus(
                    member.accountStatus
                );

                const membershipStatus = normalizeStatus(
                    member.membershipStatus
                );

                const paymentStatus = normalizeStatus(
                    member.paymentStatus
                );

                return (
                    accountStatus === "active" &&
                    membershipStatus === "active" &&
                    paidStatuses.includes(paymentStatus)
                );
            }
        );

        let sent = 0;
        let skipped = 0;
        let failed = 0;

        // ----------------------------------------------------
        // 3. PROCESS REMINDERS
        // ----------------------------------------------------

        for (const member of activeMembers) {
            const expiryValue =
                member.membershipExpiryDate ||
                member.expiryDate;

            if (!expiryValue) {
                skipped++;
                continue;
            }

            const expiryKey = getIndiaDateKey(
                expiryValue
            );

            if (!expiryKey) {
                skipped++;
                continue;
            }

            const daysLeft = getDaysUntilExpiry(
                expiryKey,
                todayKey
            );

            // Do not send reminders after membership expiry
            if (daysLeft <= 0) {
                skipped++;
                continue;
            }

            const email = String(member.email || "")
                .trim()
                .toLowerCase();

            if (
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
            ) {
                skipped++;
                continue;
            }

            // Include today's scheduled reminder
            const daysToProcess = new Set();

            if (reminderDays.includes(daysLeft)) {
                daysToProcess.add(daysLeft);
            }

            // Include failed or abandoned reminders for retry
            const retryableLogs = await logs.find({
                memberId: member._id,
                expiryDateKey: expiryKey,
                reminderDays: {
                    $in: reminderDays,
                },
                status: {
                    $in: ["failed", "processing"],
                },
            }).toArray();

            for (const previousReminder of retryableLogs) {
                if (
                    reminderDays.includes(
                        previousReminder.reminderDays
                    )
                ) {
                    daysToProcess.add(
                        previousReminder.reminderDays
                    );
                }
            }

            for (const reminderDay of daysToProcess) {
                const reminder = {
                    memberId: member._id,
                    memberCode: member.memberCode || null,
                    email,
                    expiryDateKey: expiryKey,
                    reminderDays: reminderDay,
                    reminderType: "membership_expiry",
                };

                // DRY RUN: no email and no database status change
                if (dryRun) {
                    dueReminders.push({
                        memberCode: member.memberCode || null,
                        reminderDays: reminderDay,
                        daysUntilExpiry: daysLeft,
                        expiryDate: expiryKey,
                        reason:
                            reminderDay === daysLeft
                                ? "Scheduled reminder"
                                : "Retry of previous reminder",
                    });

                    continue;
                }

                // Claim reminder to prevent duplicate processing
                const claimed = await claimReminder(
                    logs,
                    reminder
                );

                if (!claimed) {
                    skipped++;
                    continue;
                }

                try {
                    const {
                        subject,
                        html,
                        text,
                    } = createReminderEmail(
                        member,
                        daysLeft,
                        expiryKey
                    );

                    const result = await sendEmail({
                        to: email,
                        subject,
                        html,
                        text,

                        idempotencyKey:
                            `membership-expiry-${member._id.toString()}-${expiryKey}-${reminderDay}`,
                    });

                    await logs.updateOne(
                        {
                            memberId: member._id,
                            expiryDateKey: expiryKey,
                            reminderDays: reminderDay,
                        },
                        {
                            $set: {
                                status: "sent",
                                emailId: result.emailId,
                                sentAt: new Date(),
                                updatedAt: new Date(),
                                lastError: null,
                            },
                        }
                    );

                    sent++;

                } catch (error) {
                    await logs.updateOne(
                        {
                            memberId: member._id,
                            expiryDateKey: expiryKey,
                            reminderDays: reminderDay,
                        },
                        {
                            $set: {
                                status: "failed",

                                lastError: String(
                                    error.message || "Email failed"
                                ).slice(0, 500),

                                failedAt: new Date(),
                                updatedAt: new Date(),
                            },
                        }
                    );

                    failed++;

                    console.error(
                        "Membership reminder email failed:",
                        member._id.toString(),
                        error.message
                    );
                }
            }
        }

        // ----------------------------------------------------
        // 4. RETURN CRON SUMMARY
        // ----------------------------------------------------

        return NextResponse.json({
            success: true,

            message: dryRun
                ? "Membership expiry and reminder dry run completed."
                : "Membership expiry and reminder check completed.",

            date: todayKey,
            dryRun,

            expiry: {
                expired: expiryResult.expired,
                wouldExpire: expiryResult.wouldExpire,
            },

            eligibleMembers: activeMembers.length,

            due: dueReminders.length,
            dueReminders,

            sent,
            skipped,
            failed,
        });

    } catch (error) {
        console.error(
            "Membership reminder cron error:",
            error
        );

        return NextResponse.json(
            {
                success: false,
                message: "Unable to process membership reminders.",
            },
            { status: 500 }
        );
    }
}

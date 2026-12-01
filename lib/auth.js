
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";

export function verifySessionToken(token) {
    try {
        const secret = process.env.SESSION_SECRET;

        if (!token || !secret || secret.length < 32) {
            return null;
        }

        const parts = token.split(".");

        if (parts.length !== 2) {
            return null;
        }

        const [payload, signature] = parts;

        const expectedSignature = createHmac("sha256", secret)
            .update(payload)
            .digest();

        const receivedSignature = Buffer.from(
            signature,
            "base64url"
        );

        if (
            expectedSignature.length !== receivedSignature.length ||
            !timingSafeEqual(expectedSignature, receivedSignature)
        ) {
            return null;
        }

        const sessionData = JSON.parse(
            Buffer.from(payload, "base64url").toString("utf8")
        );

        if (
            !sessionData.memberId ||
            !sessionData.role ||
            !sessionData.exp ||
            sessionData.exp <= Math.floor(Date.now() / 1000)
        ) {
            return null;
        }

        return sessionData;

    } catch (error) {
        return null;
    }
}

// Get authenticated user's session
export async function getAuthenticatedSession() {
    const cookieStore = await cookies();

    const token = cookieStore.get("wbc_session")?.value;

    const session = verifySessionToken(token);

    if (!session) {
        return null;
    }

    const client = await clientPromise;

    const db = client.db(
        process.env.DB_NAME || "women_business_club"
    );

    // MEMBER SESSION VERIFICATION
    if (session.role === "member") {

        if (!ObjectId.isValid(session.memberId)) {
            return null;
        }

        const member = await db.collection("members").findOne(
            {
                _id: new ObjectId(session.memberId),
                role: "member",
            },
            {
                projection: {
                    accountStatus: 1,
                    sessionVersion: 1,
                },
            }
        );

        if (!member) {
            return null;
        }

        // Block suspended members
        if (
            String(member.accountStatus || "").toLowerCase() === "suspended"
        ) {
            return null;
        }

        // Verify member session version
        const currentSessionVersion =
            Number.isSafeInteger(member.sessionVersion) &&
                member.sessionVersion >= 0
                ? member.sessionVersion
                : 0;

        const tokenSessionVersion =
            Number.isSafeInteger(session.sessionVersion) &&
                session.sessionVersion >= 0
                ? session.sessionVersion
                : 0;

        if (currentSessionVersion !== tokenSessionVersion) {
            return null;
        }

        return session;
    }

    // ADMIN SESSION VERIFICATION
    if (session.role === "admin") {

        const adminId = session.adminId || session.memberId;

        if (
            !ObjectId.isValid(session.memberId) ||
            !ObjectId.isValid(adminId) ||
            adminId !== session.memberId
        ) {
            return null;
        }

        const admin = await db.collection("admins").findOne(
            {
                _id: new ObjectId(adminId),
                role: "admin",
                status: "active",
            },
            {
                projection: {
                    status: 1,
                    sessionVersion: 1,
                },
            }
        );

        if (!admin) {
            return null;
        }

        // Verify admin session version
        const currentSessionVersion =
            Number.isSafeInteger(admin.sessionVersion) &&
                admin.sessionVersion >= 0
                ? admin.sessionVersion
                : 0;

        const tokenSessionVersion =
            Number.isSafeInteger(session.sessionVersion) &&
                session.sessionVersion >= 0
                ? session.sessionVersion
                : 0;

        if (currentSessionVersion !== tokenSessionVersion) {
            return null;
        }

        return session;
    }

    // Reject unsupported roles
    return null;
}

// Get authenticated member with completed payment
export async function getPaidMemberSession() {
    const session = await getAuthenticatedSession();

    if (!session || session.role !== "member") {
        return null;
    }

    if (!ObjectId.isValid(session.memberId)) {
        return null;
    }

    const client = await clientPromise;

    const db = client.db(
        process.env.DB_NAME || "women_business_club"
    );

    const member = await db.collection("members").findOne(
        {
            _id: new ObjectId(session.memberId),
            role: "member",
        },
        {
            projection: {
                accountStatus: 1,
                membershipStatus: 1,
                paymentStatus: 1,
            },
        }
    );

    if (!member) {
        return null;
    }

    // Only fully paid and active members are allowed
    if (
        member.accountStatus !== "active" ||
        member.membershipStatus !== "active" ||
        member.paymentStatus !== "paid"
    ) {
        return null;
    }

    return session;
}


import { createHmac, timingSafeEqual } from "crypto";

// Generate a stable signed QR token for a member
export function createMemberQrToken(memberId, memberCode, qrVersion = 1) {
    const secret = process.env.QR_SECRET;

    if (!secret || secret.length < 32) {
        throw new Error("QR_SECRET is missing or invalid.");
    }

    if (!memberId || !memberCode) {
        throw new Error("Member identity is missing.");
    }

    return createHmac("sha256", secret)
        .update(
            `wbc-member-qr:v1:${memberId}:${memberCode}:${qrVersion}`
        )
        .digest("base64url");
}

// Verify QR token safely
export function verifyMemberQrToken(
    memberId,
    memberCode,
    qrVersion,
    receivedToken
) {
    try {
        if (
            typeof receivedToken !== "string" ||
            !/^[A-Za-z0-9_-]{43}$/.test(receivedToken)
        ) {
            return false;
        }

        const expectedToken = createMemberQrToken(
            memberId,
            memberCode,
            qrVersion
        );

        const expectedBuffer = Buffer.from(
            expectedToken,
            "base64url"
        );

        const receivedBuffer = Buffer.from(
            receivedToken,
            "base64url"
        );

        return (
            expectedBuffer.length === receivedBuffer.length &&
            timingSafeEqual(expectedBuffer, receivedBuffer)
        );

    } catch (error) {
        return false;
    }
}

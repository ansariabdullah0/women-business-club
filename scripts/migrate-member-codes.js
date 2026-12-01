
import { MongoClient } from "mongodb";

async function migrateMemberCodes() {
    let client;

    try {
        const uri = process.env.MONGODB_URI;
        const dbName = process.env.DB_NAME;

        if (!uri || !dbName) {
            throw new Error("MONGODB_URI or DB_NAME is missing.");
        }

        client = new MongoClient(uri);
        await client.connect();

        const db = client.db(dbName);
        const members = db.collection("members");

        // Create a unique index for Member IDs
        await members.createIndex(
            { memberCode: 1 },
            {
                unique: true,
                partialFilterExpression: {
                    memberCode: { $type: "string" }
                }
            }
        );

        // Find existing members without a Member ID
        const existingMembers = await members.find({
            role: "member",
            $or: [
                { memberCode: { $exists: false } },
                { memberCode: null },
                { memberCode: "" }
            ]
        })
        .sort({ _id: 1 })
        .toArray();

        console.log(
            `Found ${existingMembers.length} members without Member ID.`
        );

        let updated = 0;
        let skipped = 0;

        for (const member of existingMembers) {
            const databaseId = member._id.toString();

            let memberCode =
                `WBC${databaseId.slice(-8).toUpperCase()}`;

            try {
                let result = await members.updateOne(
                    {
                        _id: member._id,
                        role: "member",
                        $or: [
                            { memberCode: { $exists: false } },
                            { memberCode: null },
                            { memberCode: "" }
                        ]
                    },
                    {
                        $set: {
                            memberCode,
                            updatedAt: new Date()
                        }
                    }
                );

                // If the short code already exists,
                // use the complete MongoDB ID as fallback.
                if (result.matchedCount > 0 &&
                    result.modifiedCount === 0) {
                    skipped++;
                    continue;
                }

                updated++;

            } catch (error) {
                if (error.code !== 11000) {
                    throw error;
                }

                // Unique fallback using the complete ObjectId
                memberCode = `WBC${databaseId.toUpperCase()}`;

                await members.updateOne(
                    {
                        _id: member._id,
                        role: "member",
                        $or: [
                            { memberCode: { $exists: false } },
                            { memberCode: null },
                            { memberCode: "" }
                        ]
                    },
                    {
                        $set: {
                            memberCode,
                            updatedAt: new Date()
                        }
                    }
                );

                updated++;
            }
        }

        console.log("Member ID migration completed.");
        console.log(`Updated: ${updated}`);
        console.log(`Skipped: ${skipped}`);

    } catch (error) {
        console.error("Member ID Migration Error:", error.message);

    } finally {
        if (client) {
            await client.close();
        }
    }
}

migrateMemberCodes();

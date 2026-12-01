
import { MongoClient } from "mongodb";
import bcrypt from "bcryptjs";
import readline from "readline/promises";
import { stdin as input, stdout as output } from "process";

const rl = readline.createInterface({ input, output });

async function createAdmin() {
    let client;

    try {
        const email = (await rl.question("Enter admin email: "))
            .trim()
            .toLowerCase();

        const password = await rl.question("Enter admin password: ");

        if (!email || !email.includes("@") || password.length < 8) {
            console.log("Valid email and minimum 8-character password required.");
            return;
        }

        const uri = process.env.MONGODB_URI;
        const dbName = process.env.DB_NAME;

        if (!uri || !dbName) {
            throw new Error("MONGODB_URI or DB_NAME is missing.");
        }

        client = new MongoClient(uri);
        await client.connect();

        const db = client.db(dbName);
        const admins = db.collection("admins");

        const existingAdmin = await admins.findOne({ email });

        if (existingAdmin) {
            console.log("Admin with this email already exists.");
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await admins.insertOne({
            email,
            password: hashedPassword,
            role: "admin",
            status: "active",
            createdAt: new Date(),
            updatedAt: new Date()
        });

        await admins.createIndex({ email: 1 }, { unique: true });

        console.log("Admin account created successfully!");

    } catch (error) {
        console.error("Admin creation error:", error.message);
    } finally {
        if (client) {
            await client.close();
        }

        rl.close();
    }
}

createAdmin();

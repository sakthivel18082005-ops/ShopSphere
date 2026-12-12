
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("./models/Admin");

async function checkPassword() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
        const password = process.env.ADMIN_PASSWORD;

        const admin = await Admin.findOne({ email })
            .select("+passwordHash");

        if (!admin) {
            console.log("Admin account not found.");
            return;
        }

        const isMatch = await bcrypt.compare(
            password,
            admin.passwordHash
        );

        console.log("Admin found:", true);
        console.log("Password matches:", isMatch);

    } catch (error) {
        console.error("Test failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

checkPassword();

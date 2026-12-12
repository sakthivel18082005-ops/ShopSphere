
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("../models/Admin");

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        if (!email || !password || password.length < 12) {
            throw new Error(
                "Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters in .env"
            );
        }

        const existingAdmin = await Admin.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingAdmin) {
            console.log("Admin account already exists.");
            return;
        }

        const passwordHash = await bcrypt.hash(password, 12);

        await Admin.create({
            email,
            passwordHash,
            role: "admin"
        });

        console.log("Admin account created successfully!");

    } catch (error) {
        console.error("Admin creation error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();


const mongoose = require("mongoose");

const adminSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        passwordHash: {
            type: String,
            required: true,
            select: false
        },

        role: {
            type: String,
            default: "admin",
            enum: ["admin"]
        },

        // Failed login attempts
        failedLoginAttempts: {
            type: Number,
            default: 0
        },

        // Account lock expiration time
        lockUntil: {
            type: Date,
            default: null
        },

        // Password reset token (hashed)
        resetTokenHash: {
            type: String,
            default: undefined,
            select: false
        },

        // Password reset token expiration
        resetTokenExpires: {
            type: Date,
            default: undefined,
            select: false
        }
    },
    {
        timestamps: true
    }
);

const Admin = mongoose.model("Admin", adminSchema);

module.exports = Admin;

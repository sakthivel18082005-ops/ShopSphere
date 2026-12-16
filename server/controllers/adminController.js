
const Admin = require("../models/Admin");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { Resend } = require("resend");

// ========================================
// ADMIN LOGIN WITH ACCOUNT LOCKOUT
// ========================================
const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const admin = await Admin.findOne({
            email: email.trim().toLowerCase()
        }).select("+passwordHash");

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const now = Date.now();

        // Check whether the account is locked.
        if (admin.lockUntil && admin.lockUntil.getTime() > now) {
            return res.status(423).json({
                success: false,
                message: "Account is temporarily locked. Please try again after 15 minutes."
            });
        }

        // Reset attempts if the previous lock has expired.
        if (admin.lockUntil && admin.lockUntil.getTime() <= now) {
            admin.failedLoginAttempts = 0;
            admin.lockUntil = null;
            await admin.save();
        }

        const isMatch = await bcrypt.compare(
            password,
            admin.passwordHash
        );

        if (!isMatch) {
            admin.failedLoginAttempts =
                (admin.failedLoginAttempts || 0) + 1;

            console.log(
                "Failed attempts:",
                admin.failedLoginAttempts
            );

            // Lock account after 5 failed attempts.
            if (admin.failedLoginAttempts >= 5) {
                admin.lockUntil = new Date(
                    Date.now() + 15 * 60 * 1000
                );

                await admin.save();

                return res.status(423).json({
                    success: false,
                    message: "Account is temporarily locked after 5 failed login attempts. Please try again after 15 minutes."
                });
            }

            await admin.save();

            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // Reset failed attempts after successful login.
        admin.failedLoginAttempts = 0;
        admin.lockUntil = null;
        await admin.save();

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured.");
        }

        const token = jwt.sign(
            {
                id: admin._id,
                role: admin.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1h"
            }
        );

        return res.status(200).json({
            success: true,
            message: "Admin login successful!",
            token,
            admin: {
                id: admin._id,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {
        console.error("Admin login error:", error);

        return res.status(500).json({
            success: false,
            message: "Admin login failed."
        });
    }
};

// ========================================
// FORGOT PASSWORD WITH RESEND
// ========================================
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required."
            });
        }

        const admin = await Admin.findOne({
            email: email.trim().toLowerCase()
        });

        const successMessage =
            "If the admin email exists, a password reset link will be sent.";

        if (!admin) {
            return res.status(200).json({
                success: true,
                message: successMessage
            });
        }

        if (
            !process.env.RESEND_API_KEY ||
            !process.env.FRONTEND_URL
        ) {
            throw new Error(
                "Resend email configuration is incomplete."
            );
        }

        const resetToken = crypto.randomBytes(32).toString("hex");

        admin.resetTokenHash = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        admin.resetTokenExpires =
            Date.now() + 15 * 60 * 1000;

        await admin.save();

        const resetLink =
            `${process.env.FRONTEND_URL}/admin/reset-password/${resetToken}`;

        const resend = new Resend(process.env.RESEND_API_KEY);

        try {
            const { data, error } = await resend.emails.send({
                from: "ShopSphere <onboarding@resend.dev>",
                to: [admin.email],
                subject: "ShopSphere Password Reset",
                text: `You requested a password reset.

Open this link to reset your password:
${resetLink}

This link expires in 15 minutes.

If you did not request this, please ignore this email.`
            });

            if (error) {
                throw new Error(error.message);
            }

            console.log(
                "Password reset email sent:",
                data?.id
            );

        } catch (emailError) {
            admin.resetTokenHash = undefined;
            admin.resetTokenExpires = undefined;
            await admin.save();

            throw emailError;
        }

        return res.status(200).json({
            success: true,
            message: successMessage
        });

    } catch (error) {
        console.error("Forgot password error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to process password reset request."
        });
    }
};

// ========================================
// RESET PASSWORD
// ========================================
const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        if (!token || !password) {
            return res.status(400).json({
                success: false,
                message: "Token and new password are required."
            });
        }

        if (password.length < 12) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 12 characters."
            });
        }

        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const admin = await Admin.findOne({
            resetTokenHash: hashedToken,
            resetTokenExpires: { $gt: Date.now() }
        }).select("+resetTokenHash +resetTokenExpires +passwordHash");

        if (!admin) {
            return res.status(400).json({
                success: false,
                message: "Password reset link is invalid or expired."
            });
        }

        admin.passwordHash = await bcrypt.hash(password, 12);

        // Clear password reset token.
        admin.resetTokenHash = undefined;
        admin.resetTokenExpires = undefined;

        // Clear account lockout after password reset.
        admin.failedLoginAttempts = 0;
        admin.lockUntil = null;

        await admin.save();

        return res.status(200).json({
            success: true,
            message: "Password has been reset successfully."
        });

    } catch (error) {
        console.error("Reset password error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to reset password."
        });
    }
};

// ========================================
// EXPORT ALL CONTROLLERS
// ========================================
module.exports = {
    adminLogin,
    forgotPassword,
    resetPassword
};

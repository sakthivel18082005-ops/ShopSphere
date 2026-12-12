
const express = require("express");
const router = express.Router();
const rateLimit = require("express-rate-limit");

const {
    adminLogin,
    forgotPassword,
    resetPassword
} = require("../controllers/adminController");

// Rate limiter for forgot password
const forgotPasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: {
        success: false,
        message: "Too many password reset requests. Please try again after 15 minutes."
    },
    standardHeaders: true,
    legacyHeaders: false
});

// Rate limiter for admin login
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: {
        success: false,
        message: "Too many login attempts. Please try again after 15 minutes."
    },
    standardHeaders: true,
    legacyHeaders: false
});

// Rate limiter for reset password
const resetPasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: {
        success: false,
        message: "Too many password reset attempts. Please try again after 15 minutes."
    },
    standardHeaders: true,
    legacyHeaders: false
});

// Admin login with rate limiting
router.post("/login", loginLimiter, adminLogin);

// Forgot password with rate limiting
router.post(
    "/forgot-password",
    forgotPasswordLimiter,
    forgotPassword
);

// Reset password with rate limiting
router.post(
    "/reset-password/:token",
    resetPasswordLimiter,
    resetPassword
);

module.exports = router;

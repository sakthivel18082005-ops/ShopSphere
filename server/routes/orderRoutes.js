
const express = require("express");
const router = express.Router();

const {
    createOrder,
    getAllOrders,
    updateOrderStatus
} = require("../controllers/orderController");

const protectAdmin = require("../middleware/authMiddleware");

// Create a new order (customer checkout)
router.post("/", createOrder);

// Admin-only routes
router.get("/", protectAdmin, getAllOrders);

router.put(
    "/:id/status",
    protectAdmin,
    updateOrderStatus
);

module.exports = router;

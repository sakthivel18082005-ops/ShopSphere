
const Order = require("../models/Order");
const Product = require("../models/Product");
const mongoose = require("mongoose");
const { randomUUID } = require("crypto");

// Create a new order
const createOrder = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { customer, items } = req.body;

        // Validate customer details
        if (
            !customer ||
            !customer.name ||
            !customer.email ||
            !customer.phone ||
            !customer.address ||
            !customer.city ||
            !customer.pincode
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all customer details."
            });
        }

        // Validate cart items
        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Your cart is empty."
            });
        }

        // Validate product IDs and quantities
        for (const item of items) {
            if (
                !item.productId ||
                !mongoose.isValidObjectId(item.productId) ||
                !Number.isInteger(item.quantity) ||
                item.quantity < 1
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product or quantity."
                });
            }
        }

        // Generate unique order ID
        const orderId = `SS-${randomUUID().slice(0, 8).toUpperCase()}`;

        let savedOrder;

        // Start MongoDB transaction
        await session.withTransaction(async () => {
            const orderItems = [];
            let totalAmount = 0;

            // Verify products and reduce stock
            for (const item of items) {
                const product = await Product.findOneAndUpdate(
                    {
                        _id: item.productId,
                        stock: { $gte: item.quantity }
                    },
                    {
                        $inc: { stock: -item.quantity }
                    },
                    {
                       returnDocument: "after",
                        session
                    }
                );

                // Check whether product exists or stock is insufficient
                if (!product) {
                    const existingProduct = await Product.findById(
                        item.productId
                    ).session(session);

                    if (!existingProduct) {
                        const error = new Error(
                            "A product in your cart was not found."
                        );
                        error.statusCode = 404;
                        throw error;
                    }

                    const error = new Error(
                        `${existingProduct.name} does not have enough stock.`
                    );
                    error.statusCode = 400;
                    throw error;
                }

                // Calculate item total using database price
                const itemTotal = product.price * item.quantity;

                totalAmount += itemTotal;

                orderItems.push({
                    productId: product._id,
                    name: product.name,
                    price: product.price,
                    quantity: item.quantity
                });
            }

            // Save order inside the transaction
            const orders = await Order.create(
                [{
                    orderId,
                    customer,
                    items: orderItems,
                    totalAmount
                }],
                { session }
            );

            savedOrder = orders[0];
        });

        return res.status(201).json({
            success: true,
            message: "Order placed successfully!",
            order: savedOrder
        });

    } catch (error) {
        console.error("Order creation error:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Failed to place order."
        });

    } finally {
        await session.endSession();
    }
};


// Get all orders
const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error("Fetch orders error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch orders."
        });
    }
};


// Update order status
const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const { id } = req.params;

        // Allowed order statuses
        const allowedStatuses = [
            "Pending",
            "Shipped",
            "Delivered"
        ];

        // Validate status
        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status."
            });
        }

        // Validate order ID
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID."
            });
        }

        // Find and update order
        const order = await Order.findByIdAndUpdate(
            id,
            { status },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Order status updated successfully!",
            order
        });

    } catch (error) {
        console.error("Update order status error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update order status."
        });
    }
};


// Export controller functions
module.exports = {
    createOrder,
    getAllOrders,
    updateOrderStatus
};

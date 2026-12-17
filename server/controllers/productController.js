
const Product = require("../models/Product");
const mongoose = require("mongoose");

// Validate MongoDB Product ID
const isValidProductId = (id) => {
    return mongoose.Types.ObjectId.isValid(id);
};

// Get all products with search, filtering, sorting and pagination
const getProducts = async (req, res) => {
    try {
        const search = req.query.search;
        const category = req.query.category;
        const minPrice = req.query.minPrice;
        const maxPrice = req.query.maxPrice;
        const sort = req.query.sort;

        const page = req.query.page === undefined ? 1 : Number(req.query.page);
        const limit = req.query.limit === undefined ? 5 : Number(req.query.limit);

        if (
            !Number.isInteger(page) ||
            page < 1 ||
            !Number.isInteger(limit) ||
            limit < 1 ||
            limit > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Page must be a positive integer and limit must be between 1 and 100"
            });
        }

        let filter = {};

        // Search by product name
        if (search) {
            filter.name = {
                $regex: search,
                $options: "i"
            };
        }

        // Filter by category
        if (category) {
            filter.category = {
                $regex: `^${category}$`,
                $options: "i"
            };
        }

        // Filter by minimum and maximum price
        if (minPrice !== undefined || maxPrice !== undefined) {

            if (
                (minPrice !== undefined &&
                    (!Number.isFinite(Number(minPrice)) || Number(minPrice) < 0)) ||
                (maxPrice !== undefined &&
                    (!Number.isFinite(Number(maxPrice)) || Number(maxPrice) < 0))
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Price filters must be valid non-negative numbers"
                });
            }

            if (
                minPrice !== undefined &&
                maxPrice !== undefined &&
                Number(minPrice) > Number(maxPrice)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Minimum price cannot be greater than maximum price"
                });
            }

            filter.price = {};

            if (minPrice !== undefined) {
                filter.price.$gte = Number(minPrice);
            }

            if (maxPrice !== undefined) {
                filter.price.$lte = Number(maxPrice);
            }
        }

        // Sort products by price
        let sortOption = {};

        if (sort === "low-to-high") {
            sortOption.price = 1;
        } else if (sort === "high-to-low") {
            sortOption.price = -1;
        }

        // Pagination
        const skip = (page - 1) * limit;

        const products = await Product.find(filter)
            .sort(sortOption)
            .skip(skip)
            .limit(limit);

        const totalProducts = await Product.countDocuments(filter);
        const totalPages = Math.ceil(totalProducts / limit);

        res.status(200).json({
            success: true,
            count: products.length,
            totalProducts,
            totalPages,
            currentPage: page,
            products
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch products",
            error: error.message
        });
    }
};

// Create a new product
const createProduct = async (req, res) => {
    try {
        const { name, description, price, category, stock } = req.body;

        if (!name || !description || price === undefined || !category) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required product fields"
            });
        }

        if (Number(price) < 0 || !Number.isFinite(Number(price))) {
            return res.status(400).json({
                success: false,
                message: "Price must be a valid non-negative number"
            });
        }

        if (
            stock !== undefined &&
            (!Number.isInteger(Number(stock)) || Number(stock) < 0)
        ) {
            return res.status(400).json({
                success: false,
                message: "Stock must be a non-negative integer"
            });
        }

        const product = await Product.create(req.body);

        res.status(201).json({
            success: true,
            message: "Product created successfully!",
            product
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Failed to create product",
            error: error.message
        });
    }
};

// Update an existing product
const updateProduct = async (req, res) => {
    try {
        const id = req.params.id;

        if (!isValidProductId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await Product.findByIdAndUpdate(
            id,
            req.body,
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product updated successfully!",
            product
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update product",
            error: error.message
        });
    }
};

// Get a single product by ID
const getProductById = async (req, res) => {
    try {
        const id = req.params.id;

        if (!isValidProductId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            product
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch product",
            error: error.message
        });
    }
};

// Delete a product
const deleteProduct = async (req, res) => {
    try {
        const id = req.params.id;

        if (!isValidProductId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await Product.findByIdAndDelete(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete product",
            error: error.message
        });
    }
};

// Export controller functions
module.exports = {
    getProducts,
    createProduct,
    updateProduct,
    getProductById,
    deleteProduct
};


const express = require("express");

const router = express.Router();

const {
    getProducts,
    createProduct,
    updateProduct,
    getProductById,
    deleteProduct
} = require("../controllers/productController");
// GET all products
router.get("/", getProducts);
// GET a single product by ID
router.get("/:id", getProductById);

// POST a new product
router.post("/", createProduct);
// PUT - Update a product
router.put("/:id", updateProduct);
// DELETE a product
router.delete("/:id", deleteProduct);

module.exports = router;

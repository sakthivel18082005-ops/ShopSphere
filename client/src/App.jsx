
import { useEffect, useState } from 'react'
import './App.css'
import API_URL from './config/api'

import {
  BrowserRouter,
  Routes,
  Route,
  Link
} from 'react-router-dom'

import ProductDetails from './pages/ProductDetails'
import Checkout from './pages/Checkout'
import Orders from './pages/Orders'
import Login from './pages/Login'
import ProtectedRoute from './components/ProtectedRoute'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'

function App() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Search and filter states
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [sortOption, setSortOption] = useState('default')

  // Cart states
  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem('shopsphere-cart')
      return savedCart ? JSON.parse(savedCart) : []
    } catch {
      return []
    }
  })

  const [cartOpen, setCartOpen] = useState(false)
  const [cartMessage, setCartMessage] = useState('')

  // Save cart to localStorage
  useEffect(() => {
    localStorage.setItem('shopsphere-cart', JSON.stringify(cart))
  }, [cart])

  // Fetch products from backend
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/products`
        )

        if (!response.ok) {
          throw new Error('Failed to fetch products')
        }

        const data = await response.json()
        const latestProducts = data.products || []

        setProducts(latestProducts)

        // Synchronize cart with latest available stock
        setCart((previousCart) =>
          previousCart
            .map((item) => {
              const latestProduct = latestProducts.find(
                (product) => product._id === item._id
              )

              if (!latestProduct) {
                return item
              }

              return {
                ...item,
                ...latestProduct,
                quantity: Math.min(
                  item.quantity,
                  latestProduct.stock
                )
              }
            })
            .filter((item) => item.stock > 0)
        )

      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  // Calculate total cart quantity
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  )

  // Calculate total cart price
  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  )

  // Add product to cart with stock validation
  const addToCart = (product) => {
    const latestProduct = products.find(
      (item) => item._id === product._id
    ) || product

    const availableStock = Number(latestProduct.stock)

    if (availableStock <= 0) {
      setCartMessage('This product is out of stock.')
      return
    }

    const existingItem = cart.find(
      (item) => item._id === product._id
    )

    if (existingItem && existingItem.quantity >= availableStock) {
      setCartMessage(
        `Only ${availableStock} units of ${latestProduct.name} are available.`
      )
      return
    }

    setCart((previousCart) => {
      const existing = previousCart.find(
        (item) => item._id === product._id
      )

      if (existing) {
        return previousCart.map((item) =>
          item._id === product._id
            ? {
                ...item,
                ...latestProduct,
                quantity: Math.min(
                  item.quantity + 1,
                  availableStock
                )
              }
            : item
        )
      }

      return [
        ...previousCart,
        {
          ...latestProduct,
          quantity: 1
        }
      ]
    })

    setCartMessage(`${latestProduct.name} added to cart!`)
  }

  // Increase product quantity with stock validation
  const increaseQuantity = (productId) => {
    const latestProduct = products.find(
      (product) => product._id === productId
    )

    if (!latestProduct || latestProduct.stock <= 0) {
      setCartMessage('This product is out of stock.')
      return
    }

    const existingItem = cart.find(
      (item) => item._id === productId
    )

    if (!existingItem) return

    if (existingItem.quantity >= latestProduct.stock) {
      setCartMessage(
        `Only ${latestProduct.stock} units are available.`
      )
      return
    }

    setCart((previousCart) =>
      previousCart.map((item) =>
        item._id === productId
          ? {
              ...item,
              ...latestProduct,
              quantity: Math.min(
                item.quantity + 1,
                latestProduct.stock
              )
            }
          : item
      )
    )

    setCartMessage('')
  }

  // Decrease product quantity
  const decreaseQuantity = (productId) => {
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          item._id === productId
            ? {
                ...item,
                quantity: item.quantity - 1
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    )

    setCartMessage('')
  }

  // Remove product completely
  const removeFromCart = (productId) => {
    setCart((previousCart) =>
      previousCart.filter(
        (item) => item._id !== productId
      )
    )

    setCartMessage('Product removed from cart.')
  }

  // Clear entire cart after placing order
  const clearCart = () => {
    setCart([])
    setCartMessage('')
  }

  // Search and filter products
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesCategory =
      category === 'All' || product.category === category

    const matchesMinPrice =
      minPrice === '' || product.price >= Number(minPrice)

    const matchesMaxPrice =
      maxPrice === '' || product.price <= Number(maxPrice)

    return (
      matchesSearch &&
      matchesCategory &&
      matchesMinPrice &&
      matchesMaxPrice
    )
  })

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortOption) {
      case 'price-low':
        return a.price - b.price

      case 'price-high':
        return b.price - a.price

      case 'name-asc':
        return a.name.localeCompare(b.name)

      case 'name-desc':
        return b.name.localeCompare(a.name)

      default:
        return 0
    }
  })

  return (
    <BrowserRouter>
      <Routes>

        {/* Home Page */}
        <Route
          path="/"
          element={
            <div className="app">

              {/* Navigation */}
              <header className="navbar">
                <h1 className="logo">
                  Shop<span>Sphere</span>
                </h1>

                <input
                  type="text"
                  placeholder="Search products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Search products"
                />

                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  aria-label="Filter by category"
                >
                  <option value="All">All Categories</option>

                  {[...new Set(
                    products.map((product) => product.category)
                  )].map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                  aria-label="Sort products"
                >
                  <option value="default">Default Sorting</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                  <option value="name-desc">Name: Z to A</option>
                </select>

                <input
                  type="number"
                  placeholder="Min Price"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  min="0"
                  aria-label="Minimum price"
                />

                <input
                  type="number"
                  placeholder="Max Price"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  min="0"
                  aria-label="Maximum price"
                />

                <button
                  className="cart-button"
                  type="button"
                  onClick={() => setCartOpen(!cartOpen)}
                >
                  My Cart ({cartCount})
                </button>
              </header>

              <main>

                {/* Hero Section */}
                <section className="hero-section">
                  <div>
                    <p className="hero-tag">
                      WELCOME TO SHOPSPHERE
                    </p>

                    <h2>Discover Products You'll Love</h2>

                    <p>
                      Find your favourite products at great prices.
                      Enjoy a simple and convenient shopping experience.
                    </p>

                    <a href="#products" className="shop-button">
                      Shop Now
                    </a>
                  </div>
                </section>

                {/* Cart Section */}
                {cartOpen && (
                  <section className="cart-section">
                    <div className="cart-heading">
                      <h2>Shopping Cart</h2>

                      <button
                        type="button"
                        onClick={() => setCartOpen(false)}
                      >
                        Close
                      </button>
                    </div>

                    {cart.length === 0 ? (
                      <p>Your cart is empty.</p>
                    ) : (
                      <>
                        {cart.map((item) => (
                          <div
                            className="cart-item"
                            key={item._id}
                          >
                            <div>
                              <h3>{item.name}</h3>
                              <p>₹{item.price} each</p>
                              <p>Available stock: {item.stock}</p>
                            </div>

                            <div className="quantity-controls">
                              <button
                                type="button"
                                onClick={() =>
                                  decreaseQuantity(item._id)
                                }
                              >
                                -
                              </button>

                              <span>{item.quantity}</span>

                              <button
                                type="button"
                                disabled={
                                  item.quantity >= item.stock
                                }
                                onClick={() =>
                                  increaseQuantity(item._id)
                                }
                              >
                                +
                              </button>
                            </div>

                            <button
                              className="remove-button"
                              type="button"
                              onClick={() =>
                                removeFromCart(item._id)
                              }
                            >
                              Remove
                            </button>
                          </div>
                        ))}

                        <h3 className="cart-total">
                          Total: ₹{cartTotal.toFixed(2)}
                        </h3>

                        <Link
                          to="/checkout"
                          className="shop-button checkout-button"
                        >
                          Proceed to Checkout
                        </Link>
                      </>
                    )}
                  </section>
                )}

                {/* Products Section */}
                <section
                  className="products-section"
                  id="products"
                >
                  <h2>Our Products</h2>

                  <p className="section-description">
                    Explore our latest collection
                  </p>

                  {loading && <p>Loading products...</p>}

                  {error && (
                    <p className="error-message">{error}</p>
                  )}

                  {!loading &&
                    !error &&
                    sortedProducts.length === 0 && (
                      <p>No products found.</p>
                    )}

                  <div className="product-grid">
                    {sortedProducts.map((product) => (
                      <article
                        className="product-card"
                        key={product._id}
                      >
                        <div className="product-image">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              onError={(e) => {
                                e.currentTarget.style.display = 'none'
                              }}
                            />
                          ) : (
                            <span>Product Image</span>
                          )}
                        </div>

                        <div className="product-details">
                          <p className="category">
                            {product.category}
                          </p>

                          <h3>
                            <Link to={`/product/${product._id}`}>
                              {product.name}
                            </Link>
                          </h3>

                          <p className="description">
                            {product.description}
                          </p>

                          <div className="product-bottom">
                            <strong>₹{product.price}</strong>
                            <span>Stock: {product.stock}</span>
                          </div>

                          <Link
                            className="shop-button"
                            to={`/product/${product._id}`}
                          >
                            View Details
                          </Link>

                          <button
                            className="add-button"
                            type="button"
                            disabled={
                              product.stock <= 0 ||
                              cart.some(
                                (item) =>
                                  item._id === product._id &&
                                  item.quantity >= product.stock
                              )
                            }
                            onClick={() => addToCart(product)}
                          >
                            {product.stock <= 0
                              ? 'Out of Stock'
                              : cart.some(
                                  (item) =>
                                    item._id === product._id &&
                                    item.quantity >= product.stock
                                )
                                ? 'Stock Limit Reached'
                                : 'Add to Cart'}
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>

              </main>

              {cartMessage && (
                <p className="cart-message" role="status">
                  {cartMessage}
                </p>
              )}

              {/* Footer */}
              <footer className="footer">
                <h2>ShopSphere</h2>

                <p>
                  Your one-stop destination for online shopping.
                </p>

                <p>© 2026 ShopSphere. All rights reserved.</p>
              </footer>

            </div>
          }
        />

        {/* Product Details Page */}
        <Route
          path="/product/:id"
          element={
            <ProductDetails addToCart={addToCart} />
          }
        />

        {/* Checkout Page */}
        <Route
          path="/checkout"
          element={
            <Checkout
              cart={cart}
              cartTotal={cartTotal}
              clearCart={clearCart}
            />
          }
        />

        {/* Admin Login Page */}
        <Route
          path="/admin/login"
          element={<Login />}
        />

        {/* Forgot Password Page */}
        <Route
          path="/admin/forgot-password"
          element={<ForgotPassword />}
        />

        {/* Reset Password Page */}
        <Route
          path="/admin/reset-password/:token"
          element={<ResetPassword />}
        />

        {/* Protected Admin Orders Page */}
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <Orders />
            </ProtectedRoute>
          }
        />

        {/* Invalid Page */}
        <Route
          path="*"
          element={<h2>404 - Page Not Found</h2>}
        />

      </Routes>
    </BrowserRouter>
  )
}

export default App

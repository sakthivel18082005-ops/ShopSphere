
import { useState } from 'react'
import { Link } from 'react-router-dom'
import API_URL from '../config/api'

function Checkout({ cart, cartTotal, clearCart }) {
  const [customer, setCustomer] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    pincode: ''
  })

  const [orderPlaced, setOrderPlaced] = useState(false)

  const handleChange = (e) => {
    setCustomer({
      ...customer,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (cart.length === 0) {
      alert('Your cart is empty!')
      return
    }

    try {
      const response = await fetch(
        `${API_URL}/api/orders`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            customer,
            items: cart.map((item) => ({
              productId: item._id,
              quantity: item.quantity
            }))
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to place order.')
      }

      setCustomer((previous) => ({
        ...previous,
        orderId: data.order.orderId
      }))

      clearCart()
      setOrderPlaced(true)

    } catch (error) {
      alert(error.message)
    }
  }

  if (orderPlaced) {
    return (
      <section className="checkout-page">
        <h2>Order Placed Successfully!</h2>

        <p>Thank you for shopping with ShopSphere.</p>

        <h3>Your Order ID: {customer.orderId}</h3>

        <p>Your order details have been submitted.</p>

        <Link to="/">Continue Shopping</Link>
      </section>
    )
  }

  if (cart.length === 0) {
    return (
      <section className="checkout-page">
        <h2>Your cart is empty!</h2>
        <Link to="/">Continue Shopping</Link>
      </section>
    )
  }

  return (
    <section className="checkout-page">
      <Link to="/">← Back to Home</Link>

      <h2>Checkout</h2>

      <div className="checkout-summary">
        <h3>Order Summary</h3>

        {cart.map((item) => (
          <div key={item._id} className="checkout-item">
            <span>{item.name} × {item.quantity}</span>
            <span>₹{item.price * item.quantity}</span>
          </div>
        ))}

        <h3>Total: ₹{cartTotal.toFixed(2)}</h3>
      </div>

      <form onSubmit={handleSubmit} className="checkout-form">
        <h3>Delivery Details</h3>

        <input
          name="name"
          placeholder="Full Name"
          value={customer.name}
          onChange={handleChange}
          required
        />

        <input
          name="email"
          type="email"
          placeholder="Email Address"
          value={customer.email}
          onChange={handleChange}
          required
        />

        <input
          name="phone"
          type="tel"
          placeholder="Phone Number"
          value={customer.phone}
          onChange={handleChange}
          required
        />

        <textarea
          name="address"
          placeholder="Delivery Address"
          value={customer.address}
          onChange={handleChange}
          required
        />

        <input
          name="city"
          placeholder="City"
          value={customer.city}
          onChange={handleChange}
          required
        />

        <input
          name="pincode"
          placeholder="PIN Code"
          value={customer.pincode}
          onChange={handleChange}
          required
        />

        <button type="submit">
          Place Order
        </button>
      </form>
    </section>
  )
}

export default Checkout

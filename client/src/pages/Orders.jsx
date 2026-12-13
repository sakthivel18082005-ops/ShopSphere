
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import API_URL from '../config/api'

function Orders() {
  const navigate = useNavigate()

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState('')
  const [message, setMessage] = useState('')

  // Admin logout
  const handleLogout = useCallback(() => {
    sessionStorage.removeItem('adminToken')
    sessionStorage.removeItem('adminEmail')

    navigate('/admin/login', { replace: true })
  }, [navigate])

  // Fetch all orders
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = sessionStorage.getItem('adminToken')

        if (!token) {
          handleLogout()
          return
        }

        const response = await fetch(
          `${API_URL}/api/orders`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        if (response.status === 401) {
          handleLogout()
          return
        }

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Failed to fetch orders.')
        }

        setOrders(data.orders || [])
      } catch (error) {
        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [handleLogout])

  // Update order status
  const handleStatusChange = async (orderId, status) => {
    setUpdatingId(orderId)
    setMessage('')
    setError('')

    try {
      const token = sessionStorage.getItem('adminToken')

      if (!token) {
        handleLogout()
        return
      }

      const response = await fetch(
        `${API_URL}/api/orders/${orderId}/status`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status })
        }
      )

      if (response.status === 401) {
        handleLogout()
        return
      }

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update status.')
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId ? data.order : order
        )
      )

      setMessage('Order status updated successfully!')
    } catch (error) {
      setError(error.message)
    } finally {
      setUpdatingId('')
    }
  }

  if (loading) {
    return <h2>Loading orders...</h2>
  }

  return (
    <div className="orders-page">

      {/* Admin Header */}
      <div className="orders-header">
        <div>
          <h2>Admin - Order Management</h2>
          <p>Welcome, {sessionStorage.getItem('adminEmail')}</p>
        </div>

        <button
          type="button"
          className="logout-button"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>

      <h3>Total Orders: {orders.length}</h3>

      {message && <p>{message}</p>}
      {error && <p>Error: {error}</p>}

      {orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div className="order-card" key={order._id}>
              <h3>Order ID: {order.orderId}</h3>

              <p>
                <strong>Customer:</strong> {order.customer.name}
              </p>

              <p>
                <strong>Email:</strong> {order.customer.email}
              </p>

              <p>
                <strong>Phone:</strong> {order.customer.phone}
              </p>

              <p>
                <strong>Address:</strong>{' '}
                {order.customer.address}, {order.customer.city} - {order.customer.pincode}
              </p>

              <h4>Products</h4>

              {order.items.map((item) => (
                <p key={item._id}>
                  {item.name} {' × '} {item.quantity} {' — ₹'}
                  {item.price * item.quantity}
                </p>
              ))}

              <h3>Total: ₹{order.totalAmount}</h3>

              <p>
                <strong>Current Status:</strong> {order.status}
              </p>

              <label>
                <strong>Update Order Status:</strong>
              </label>

              <select
                value={order.status}
                onChange={(event) =>
                  handleStatusChange(order._id, event.target.value)
                }
                disabled={updatingId === order._id}
              >
                <option value="Pending">Pending</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
              </select>

              {updatingId === order._id && (
                <p>Updating status...</p>
              )}

              <p>
                <strong>Order Date:</strong>{' '}
                {new Date(order.createdAt).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Orders

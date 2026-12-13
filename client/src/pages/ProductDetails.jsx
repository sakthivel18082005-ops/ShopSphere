
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import API_URL from '../config/api'

function ProductDetails({ addToCart }) {
  const { id } = useParams()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(
          `${API_URL}/api/products/${id}`
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Product not found')
        }

        setProduct(data.product)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [id])

  if (loading) return <p>Loading product...</p>

  if (error || !product) {
    return <p>{error || 'Product not found'}</p>
  }

  return (
    <section className="product-details-page">

      <Link to="/">← Back to Home</Link>

      {product.image && (
        <img
          src={product.image}
          alt={product.name}
          className="details-product-image"
        />
      )}

      <h2>{product.name}</h2>

      <p>{product.description}</p>

      <h3>Price: ₹{product.price}</h3>

      <p>Category: {product.category}</p>

      <p>Available Stock: {product.stock}</p>

      <button
        onClick={() => addToCart(product)}
        disabled={product.stock === 0}
      >
        {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
      </button>

    </section>
  )
}

export default ProductDetails

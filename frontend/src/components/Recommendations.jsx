import React from 'react'
import ProductGrid from './ProductGrid'

export default function Recommendations({
  products,
  onAddToCart,
  onProductClick,
  onToggleSave,
  isSaved,
  onShowDetails,
  cartItemQuantities,
  onUpdateQuantity
}) {
  if (!products || products.length === 0) return null

  return (
    <div className="recommendations-grid">
      <ProductGrid
        products={products}
        onAddToCart={onAddToCart}
        onProductClick={onProductClick}
        onToggleSave={onToggleSave}
        isSaved={isSaved}
        onShowDetails={onShowDetails}
        cartItemQuantities={cartItemQuantities}
        onUpdateQuantity={onUpdateQuantity}
      />
    </div>
  )
}


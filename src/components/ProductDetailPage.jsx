import { useState, useEffect, useMemo } from 'react'
import Navbar from './Navbar'
import OfferMarquee from './OfferMarquee'
import Footer from './Footer'
import { useCart } from '../context/CartContext'
import { useProducts } from '../lib/useProducts'
import { brandInfo } from '../data/products'
import { ImageWithSkeleton } from './Skeleton'
import { getProductImage, getProductImages } from '../lib/productService'
import './PagesShared.css'
import './ProductDetailPage.css'

const ProductDetailPage = ({ productId, onOpenAccount }) => {
  const {
    selectedProduct,
    setSelectedProduct,
    addToCart,
    openCart,
    storeSettings,
    isLoggedIn,
  } = useCart()
  const { products, podis } = useProducts()
  const [qty, setQty] = useState(1)
  const [activeImageIndex, setActiveImageIndex] = useState(0)

  const allCatalog = useMemo(() => {
    const normalizedPodis = podis.map((podi) => ({
      ...podi,
      category: 'podi',
      categoryLabel: podi.categoryLabel || 'Traditional Food Podi',
      volume: podi.weight || podi.volume || '100g Pouch',
      originalPrice: podi.originalPrice || (podi.price ? podi.price + 50 : null),
      description: podi.description || podi.desc || 'Authentic stone-ground village podi for daily wellness.',
      benefits: podi.benefits || ['Zero Preservatives', 'Traditional Village Recipe', 'Rich in Natural Nutrients'],
    }))
    return [...products, ...normalizedPodis]
  }, [products, podis])

  const product = useMemo(() => {
    if (selectedProduct && (!productId || selectedProduct.id === productId)) {
      return selectedProduct
    }
    if (productId) {
      const found = allCatalog.find((item) => String(item.id) === String(productId))
      if (found) return found
    }
    return selectedProduct || allCatalog[0] || null
  }, [selectedProduct, productId, allCatalog])

  useEffect(() => {
    setQty(1)
    setActiveImageIndex(0)
  }, [product?.id])

  const productImages = useMemo(() => getProductImages(product), [product])
  const safeImageIndex = activeImageIndex < productImages.length ? activeImageIndex : 0
  const activeImageSrc = productImages[safeImageIndex] || getProductImage(product)

  const relatedProducts = useMemo(() => {
    if (!product) return []
    return allCatalog.filter((item) => item.id !== product.id).slice(0, 4)
  }, [allCatalog, product])

  if (!product) {
    return (
      <div className="page-wrapper product-detail-page">
        <OfferMarquee />
        <header className="site-header-sticky">
          <Navbar onOpenAccount={onOpenAccount} currentRoute="products" />
        </header>
        <main className="page-main-content pdetail-empty">
          <h2>Product not found</h2>
          <p>The product you are looking for is unavailable.</p>
          <a href="#products" className="pdetail-back-btn">Browse All Products</a>
        </main>
        <Footer />
      </div>
    )
  }

  const discountPercent = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0

  const handleAddToCart = () => {
    addToCart(product, qty)
    openCart()
  }

  const handleBuyNow = () => {
    addToCart(product, qty)
    if (isLoggedIn) {
      window.location.hash = 'checkout'
    } else {
      sessionStorage.setItem('thenee_login_redirect', 'checkout')
      window.location.hash = 'login'
    }
  }

  return (
    <div className="page-wrapper product-detail-page">
      <OfferMarquee />
      <header className="site-header-sticky">
        <Navbar onOpenAccount={onOpenAccount} currentRoute="products" />
      </header>

      <main className="page-main-content pdetail-main">
        {/* Top Breadcrumb */}
        <div className="pdetail-top-bar">
          <div className="pdetail-breadcrumb">
            <a href="#home">Home</a>
            <span>/</span>
            <a href={product.category === 'podi' ? '#podis' : '#products'}>
              {product.category === 'podi' ? 'Food Podis' : 'Products'}
            </a>
            <span>/</span>
            <span className="current">{product.name}</span>
          </div>

          <button
            type="button"
            className="pdetail-back-link"
            onClick={() => {
              if (window.history.length > 1) {
                window.history.back()
              } else {
                window.location.hash = 'products'
              }
            }}
          >
            ← Back to Catalog
          </button>
        </div>

        {/* Product Main Two-Column Section */}
        <section className="pdetail-grid">
          {/* Left: Gallery */}
          <div className="pdetail-gallery-col">
            <div className="pdetail-media-card">
              <span className="pdetail-badge-clean">100% Organic &amp; Chemical-Free</span>

              <div className="pdetail-main-image-wrap">
                {productImages.length > 1 && (
                  <button
                    type="button"
                    className="pdetail-gallery-nav prev"
                    onClick={() =>
                      setActiveImageIndex((safeImageIndex - 1 + productImages.length) % productImages.length)
                    }
                    aria-label="Previous product photo"
                  >
                    ‹
                  </button>
                )}

                <ImageWithSkeleton
                  src={activeImageSrc}
                  alt={`${product.name} photo ${safeImageIndex + 1}`}
                  className="pdetail-main-img"
                  skeletonBorderRadius="16px"
                />

                {productImages.length > 1 && (
                  <button
                    type="button"
                    className="pdetail-gallery-nav next"
                    onClick={() =>
                      setActiveImageIndex((safeImageIndex + 1) % productImages.length)
                    }
                    aria-label="Next product photo"
                  >
                    ›
                  </button>
                )}
              </div>

              {productImages.length > 1 && (
                <div className="pdetail-thumbs-row" aria-label="Product photo thumbnails">
                  {productImages.map((imgUrl, idx) => (
                    <button
                      key={`${idx}-${imgUrl.slice(0, 24)}`}
                      type="button"
                      className={`pdetail-thumb-btn ${idx === safeImageIndex ? 'is-active' : ''}`}
                      onClick={() => setActiveImageIndex(idx)}
                      aria-label={`View photo ${idx + 1}`}
                    >
                      <img src={imgUrl} alt={`${product.name} ${idx + 1}`} />
                    </button>
                  ))}
                </div>
              )}

              <span className="pdetail-badge-fssai">
                FSSAI Certified: {storeSettings?.fssai || brandInfo.fssai}
              </span>
            </div>
          </div>

          {/* Right: Info & Actions */}
          <div className="pdetail-info-col">
            <div className="pdetail-category-tag">
              {product.categoryLabel || 'Herbal Wellness'}
            </div>

            <h1 className="pdetail-title">{product.name}</h1>

            {product.tagline && (
              <p className="pdetail-tagline">{product.tagline}</p>
            )}

            <div className="pdetail-rating-row">
              <div className="pdetail-stars">{'★'.repeat(5)}</div>
              <span className="pdetail-rating-val">{product.rating || 4.9}</span>
              <span className="pdetail-rating-count">
                ({product.reviews || 450}+ verified reviews)
              </span>
            </div>

            <div className="pdetail-price-row">
              <span className="pdetail-price">₹{product.price}</span>
              {product.originalPrice > product.price && (
                <span className="pdetail-original">₹{product.originalPrice}</span>
              )}
              {discountPercent > 0 && (
                <span className="pdetail-save-pill">Save {discountPercent}%</span>
              )}
              {product.volume && (
                <span className="pdetail-volume-tag">{product.volume}</span>
              )}
            </div>

            <p className="pdetail-desc">
              {product.description || product.desc || product.shortDesc}
            </p>

            {/* Purchase Controls */}
            <div className="pdetail-purchase-box">
              <div className="pdetail-qty-selector">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span>{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                className="pdetail-add-btn"
                onClick={handleAddToCart}
                disabled={product.inStock === false}
              >
                {product.inStock === false
                  ? 'Out of Stock'
                  : `Add to Cart • ₹${product.price * qty}`}
              </button>

              <button
                type="button"
                className="pdetail-buy-btn"
                onClick={handleBuyNow}
                disabled={product.inStock === false}
              >
                Buy Now
              </button>
            </div>

            <div className="pdetail-guarantees">
              <span>🌾 Tenkasi Roots</span>
              <span>👩‍🌾 Handcrafted by Women</span>
              <span>✨ 100% Chemical-Free</span>
            </div>

            {/* Key Benefits */}
            {((product.keyBenefits && product.keyBenefits.length > 0) ||
              (product.benefits && product.benefits.length > 0)) && (
              <div className="pdetail-section">
                <h3>Key Health Benefits</h3>
                <div className="pdetail-benefits-grid">
                  {(
                    product.keyBenefits ||
                    product.benefits.map((b) =>
                      typeof b === 'string' ? { title: b, desc: '' } : b
                    )
                  ).map((b, i) => (
                    <div className="pdetail-benefit-item" key={i}>
                      <span className="pdetail-benefit-check">✓</span>
                      <div>
                        <strong>{b.title}</strong>
                        {b.desc && <p>{b.desc}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* How to Use */}
            {((product.howToUse && product.howToUse.length > 0) || product.shortDesc) && (
              <div className="pdetail-section">
                <h3>How to Use</h3>
                <ol className="pdetail-steps">
                  {(
                    product.howToUse && product.howToUse.length > 0
                      ? product.howToUse
                      : [
                          product.shortDesc ||
                            'Steep 1 teaspoon in hot water for 3–5 minutes or mix with steamed rice & cow ghee.',
                        ]
                  ).map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>
            )}

            {/* Ingredients */}
            {(product.ingredients || product.tagline) && (
              <div className="pdetail-ingredients">
                <strong>Ingredients:</strong>{' '}
                {product.ingredients || product.tagline || '100% Pure Natural Botanicals'}
              </div>
            )}
          </div>
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="pdetail-related-section">
            <div className="pdetail-related-header">
              <h2>Explore More Botanicals</h2>
              <a href="#products">View All →</a>
            </div>
            <div className="pdetail-related-grid">
              {relatedProducts.map((item) => (
                <div
                  key={item.id}
                  className="pdetail-related-card"
                  onClick={() => setSelectedProduct(item)}
                >
                  <div className="pdetail-related-img-wrap">
                    <ImageWithSkeleton
                      src={getProductImage(item)}
                      alt={item.name}
                      className="pdetail-related-img"
                      skeletonBorderRadius="12px"
                    />
                  </div>
                  <div className="pdetail-related-body">
                    <span className="pdetail-related-cat">
                      {item.categoryLabel || 'Herbal Wellness'}
                    </span>
                    <h4>{item.name}</h4>
                    <div className="pdetail-related-price">
                      <strong>₹{item.price}</strong>
                      {item.originalPrice > item.price && (
                        <span>₹{item.originalPrice}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  )
}

export default ProductDetailPage

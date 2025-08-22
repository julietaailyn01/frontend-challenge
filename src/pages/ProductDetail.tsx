import { useState, useEffect, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { products } from "../data/products";
import { Product } from "../types/Product";
import PricingCalculator from "../components/PricingCalculator";
import "./ProductDetail.css";
import { useCart } from "../context/CartContext";

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { add } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1);
  const [mainImage, setMainImage] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const found = products.find((p) => p.id === parseInt(id));
    setProduct(found || null);

    if (found?.colors?.length) setSelectedColor(found.colors[0]);
    if (found?.sizes?.length) setSelectedSize(found.sizes[0]);
    setMainImage(found?.image ?? null);
  }, [id]);

  // ✅ TODOS los hooks arriba, sin early return
  const canAddToCart =
    product?.status === "active" && (product?.stock ?? 0) > 0;

  const hardMax = useMemo(() => {
    if (!product) return 0;
    const stockMax = Math.max(0, product.stock ?? 0);
    const declaredMax = Number.isFinite(product.maxQuantity ?? Infinity)
      ? (product.maxQuantity as number)
      : Infinity;
    return Math.min(stockMax, declaredMax);
  }, [product]);

  const outOfStock = hardMax === 0;
  const decQty = () => setQuantity((q) => Math.max(1, q - 1));
  const incQty = () => setQuantity((q) => Math.min(hardMax || 1, q + 1));
  const setQtySafe = (raw: string) => {
    const n = Number.parseInt(raw, 10);
    if (!Number.isFinite(n)) return;
    if (outOfStock) {
      setQuantity(0);
      return;
    }
    setQuantity(Math.min(Math.max(1, n), hardMax));
  };

  return (
    <div className="product-detail-page">
      <div className="container">
        {/* Breadcrumb siempre renderizado */}
        <nav className="breadcrumb" aria-label="Ruta de navegación">
          <Link to="/" className="breadcrumb-link l1">
            Catálogo
          </Link>
          <span className="breadcrumb-separator l1">/</span>
          <span className="breadcrumb-current l1">
            {product?.name ?? "Producto"}
          </span>
        </nav>

        {/* ✅ En vez de early return, ramificamos dentro del JSX */}
        {!product ? (
          <div className="product-not-found">
            <span className="material-icons">error_outline</span>
            <h2 className="h2">Producto no encontrado</h2>
            <p className="p1">
              El producto que buscas no existe o ha sido eliminado.
            </p>
            <Link to="/" className="btn btn-primary cta1">
              <span className="material-icons">arrow_back</span>
              Volver al catálogo
            </Link>
          </div>
        ) : (
          <>
            <div className="product-detail">
              {/* Imágenes */}
              <div className="product-images">
                <div className="main-image">
                  {mainImage ? (
                    <img
                      src={mainImage}
                      alt={product.name}
                      className="product-main-img"
                      loading="lazy"
                    />
                  ) : (
                    <div className="image-placeholder" aria-hidden="true">
                      <span className="material-icons">image</span>
                    </div>
                  )}
                </div>

                {product.image && (
                  <div className="image-thumbnails">
                    <button
                      type="button"
                      className={`thumbnail ${
                        mainImage === product.image ? "active" : ""
                      }`}
                      onClick={() => setMainImage(product.image!)}
                    >
                      <img
                        src={product.image}
                        alt={`${product.name} miniatura`}
                        loading="lazy"
                      />
                    </button>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="product-details">
                <div className="product-header">
                  <h1 className="product-title h2">{product.name}</h1>
                  <p className="product-sku p1">SKU: {product.sku}</p>
                  <div className="product-status">
                    {product.status === "active" ? (
                      <span className="status-badge status-active l1">
                        ✓ Disponible
                      </span>
                    ) : product.status === "pending" ? (
                      <span className="status-badge status-pending l1">
                        ⏳ Pendiente
                      </span>
                    ) : (
                      <span className="status-badge status-inactive l1">
                        ❌ No disponible
                      </span>
                    )}
                  </div>
                </div>

                {product.description && (
                  <div className="product-description">
                    <h3 className="p1-medium">Descripción</h3>
                    <p className="p1">{product.description}</p>
                  </div>
                )}

                {product.features?.length ? (
                  <div className="product-features">
                    <h3 className="p1-medium">Características</h3>
                    <ul className="features-list">
                      {product.features.map((feature, idx) => (
                        <li key={idx} className="feature-item l1">
                          <span className="material-icons">check_circle</span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {product.colors?.length ? (
                  <div className="selection-group">
                    <h3 className="selection-title p1-medium">
                      Color disponibles
                    </h3>
                    <div className="color-options">
                      {product.colors.map((color) => (
                        <button
                          key={color}
                          className={`color-option ${
                            selectedColor === color ? "selected" : ""
                          }`}
                          onClick={() => setSelectedColor(color)}
                          type="button"
                          aria-pressed={selectedColor === color}
                          aria-label={`Color ${color}`}
                        >
                          <div
                            className="color-preview"
                            style={{ backgroundColor: color }}
                          />
                          <span className="l1">{color}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {product.sizes?.length ? (
                  <div className="selection-group">
                    <h3 className="selection-title p1-medium">
                      Tallas disponibles
                    </h3>
                    <div className="size-options">
                      {product.sizes.map((size) => (
                        <button
                          key={size}
                          className={`size-option ${
                            selectedSize === size ? "selected" : ""
                          }`}
                          onClick={() => setSelectedSize(size)}
                          type="button"
                          aria-pressed={selectedSize === size}
                        >
                          <span className="l1">{size}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {/* Acciones rápidas */}
                <div className="product-actions">
                  <div className="quantity-selector">
                    <label className="quantity-label l1">Cantidad:</label>
                    <div className="quantity-controls">
                      <button
                        onClick={decQty}
                        className="quantity-btn"
                        type="button"
                        disabled={outOfStock || quantity <= 1}
                      >
                        <span className="material-icons">remove</span>
                      </button>
                      <input
                        type="number"
                        value={quantity}
                        onChange={(e) => setQtySafe(e.target.value)}
                        className="quantity-input"
                        min={outOfStock ? 0 : 1}
                        max={hardMax}
                        disabled={outOfStock}
                      />
                      <button
                        onClick={incQty}
                        className="quantity-btn"
                        type="button"
                        disabled={outOfStock || quantity >= hardMax}
                      >
                        <span className="material-icons">add</span>
                      </button>
                    </div>
                    {!outOfStock && (
                      <p className="l1 stock-hint">
                        Stock disponible: {hardMax}
                      </p>
                    )}
                    {outOfStock && (
                      <p className="l1 stock-hint out">Sin stock</p>
                    )}
                  </div>

                  <div className="action-buttons">
                    <button
                      className={`btn btn-primary cta1 ${
                        !canAddToCart ? "disabled" : ""
                      }`}
                      disabled={!canAddToCart}
                      onClick={() => add(String(product.id), quantity)}
                      type="button"
                    >
                      <span className="material-icons">shopping_cart</span>
                      {canAddToCart ? "Agregar al carrito" : "No disponible"}
                    </button>

                    <button
                      className="btn btn-secondary cta1"
                      onClick={() => {
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      type="button"
                    >
                      <span className="material-icons">calculate</span>
                      Solicitar cotización
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Pricing Calculator */}
            <div className="pricing-section">
              <PricingCalculator product={product} />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;

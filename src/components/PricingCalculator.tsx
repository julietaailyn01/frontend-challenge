import { useState } from "react";
import { Product } from "../types/Product";
import "./PricingCalculator.css";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

interface PricingCalculatorProps {
  product: Product;
}

const PricingCalculator = ({ product }: PricingCalculatorProps) => {
  const navigate = useNavigate();
  const { add } = useCart();
  const [quantity, setQuantity] = useState<number>(1);
  const [selectedBreak, setSelectedBreak] = useState<number | null>(null);

  const bestUnitPrice = (qty: number) => {
    const breaks = product.priceBreaks ?? [];
    const applicable = breaks.filter((b) => qty >= b.minQty);
    if (!applicable.length) return product.basePrice;
    const minUnit = Math.min(...applicable.map((b) => b.price));
    return Math.min(minUnit, product.basePrice);
  };
  const calculatePrice = (qty: number) => bestUnitPrice(qty) * qty;

  const getDiscount = (qty: number) => {
    const baseTotal = product.basePrice * qty;
    const discountedTotal = calculatePrice(qty);
    if (baseTotal <= 0) return 0;
    return Math.max(0, ((baseTotal - discountedTotal) / baseTotal) * 100);
  };

  const maxQty = Math.max(0, product.stock ?? 0);
  const outOfStock = maxQty === 0;
  const updateQty = (raw: string) => {
    const n = Number.parseInt(raw, 10);
    if (!Number.isFinite(n)) return;
    if (maxQty === 0) {
      setQuantity(0);
      return;
    }
    setQuantity(Math.min(Math.max(1, n), maxQty));
  };

  // Format price display
  const formatCLP = (value: number) =>
    new Intl.NumberFormat("es-CL", {
      style: "currency",
      currency: "CLP",
      maximumFractionDigits: 0,
    }).format(value);

  const currentPrice = calculatePrice(quantity);
  const discountPercent = getDiscount(quantity);

  return (
    <div className="pricing-calculator">
      <div className="calculator-header">
        <h3 className="calculator-title p1-medium">Calculadora de Precios</h3>
        <p className="calculator-subtitle l1">
          Calcula el precio según la cantidad que necesitas
        </p>
      </div>

      <div className="calculator-content">
        {/* Quantity Input */}
        <div className="quantity-section">
          <label className="quantity-label p1-medium">Cantidad</label>
          <div className="quantity-input-group">
            <input
              type="number"
              value={quantity}
              onChange={(e) => updateQty(e.target.value)}
              className="quantity-input p1"
              min={outOfStock ? 0 : 1}
              max={maxQty}
              disabled={outOfStock}
            />
            <span className="quantity-unit l1">unidades</span>
          </div>
        </div>

        {/* Price Breaks */}
        {product.priceBreaks && product.priceBreaks.length > 0 && (
          <div className="price-breaks-section">
            <h4 className="breaks-title p1-medium">Descuentos por volumen</h4>
            <div className="price-breaks">
              {product.priceBreaks
                .slice()
                .sort((a, b) => a.minQty - b.minQty)
                .map((priceBreak, index) => {
                  const isActive = quantity >= priceBreak.minQty;
                  const isSelected = selectedBreak === index;

                  return (
                    <button
                      key={index}
                      className={`price-break ${isActive ? "active" : ""} ${
                        isSelected ? "selected" : ""
                      }`}
                      onClick={() => {
                        setSelectedBreak(index);
                        const next = Math.min(
                          Math.max(priceBreak.minQty, 1),
                          maxQty || 1
                        );
                        setQuantity(next);
                      }}
                      type="button"
                      aria-pressed={isSelected}
                    >
                      <div className="break-quantity l1">
                        {priceBreak.minQty}+ unidades
                      </div>
                      <div className="break-price p1-medium">
                        {formatCLP(priceBreak.price)}
                      </div>
                      {priceBreak.discount && (
                        <div className="break-discount l1">
                          -{priceBreak.discount}%
                        </div>
                      )}
                    </button>
                  );
                })}
            </div>
          </div>
        )}

        {/* Price Summary */}
        <div className="price-summary">
          <div className="summary-row">
            <span className="summary-label p1">Precio unitario:</span>
            <span className="summary-value p1-medium">
              {formatCLP(currentPrice / Math.max(1, quantity))}
            </span>
          </div>

          <div className="summary-row">
            <span className="summary-label p1">Cantidad:</span>
            <span className="summary-value p1-medium">{quantity} unidades</span>
          </div>

          {discountPercent > 0 && (
            <div className="summary-row discount-row">
              <span className="summary-label p1">Descuento:</span>
              <span className="summary-value discount-value p1-medium">
                -{discountPercent.toFixed(1)}%
              </span>
            </div>
          )}

          <div className="summary-row total-row">
            <span className="summary-label p1-medium">Total:</span>
            <span className="summary-value total-value h2">
              {formatCLP(currentPrice)}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="calculator-actions">
          <button
            className="btn btn-secondary cta1"
            onClick={() => {
              navigate("/quote");
            }}
          >
            <span className="material-icons">email</span>
            Solicitar cotización oficial
          </button>

          <button
            className="btn btn-primary cta1"
            disabled={outOfStock || quantity < 1}
            onClick={() => add(String(product.id), quantity)}
          >
            <span className="material-icons">shopping_cart</span>
            Agregar al carrito
          </button>
        </div>

        {/* Additional Info */}
        <div className="additional-info">
          <div className="info-item">
            <span className="material-icons">local_shipping</span>
            <div className="info-content">
              <span className="info-title l1">Envío gratis</span>+
              <span className="info-detail l1">
                En pedidos sobre {formatCLP(50000)}
              </span>
            </div>
          </div>

          <div className="info-item">
            <span className="material-icons">schedule</span>
            <div className="info-content">
              <span className="info-title l1">Tiempo de producción</span>
              <span className="info-detail l1">7-10 días hábiles</span>
            </div>
          </div>

          <div className="info-item">
            <span className="material-icons">verified</span>
            <div className="info-content">
              <span className="info-title l1">Garantía</span>
              <span className="info-detail l1">30 días de garantía</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricingCalculator;

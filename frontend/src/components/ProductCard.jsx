import { useState } from 'react';
import { useCart } from '../services/CartContext';
import './ProductCard.css';

// Badge y texto estado de stock
const STOCK_CONFIG = {
  in_stock:     { label: 'En stock',      cls: 'badge-stock',    canBuy: true  },
  out_of_stock: { label: 'Sin stock',     cls: 'badge-nostock',  canBuy: false },
  on_demand:    { label: 'Por encargo · ~30 días', cls: 'badge-demand', canBuy: true  },
};

export default function ProductCard({ product }) {
  const { addItem }               = useCart();
  const [added, setAdded]         = useState(false);
  const [imgIndex, setImgIndex]   = useState(0);

  const images   = product.images || [];
  const hasImg   = images.length > 0;
  const currentImg = hasImg ? `http://localhost:3001${images[imgIndex].url}` : null;

  const stockCfg = STOCK_CONFIG[product.stock_status] || STOCK_CONFIG.in_stock;

  const handleAdd = () => {
    if (!stockCfg.canBuy) return;
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1000);
  };

  return (
    <div className="product-card">
      {/* Categoría */}
      <span className="product-badge">{product.category}</span>

      {/* Imagen principal */}
      <div className="product-thumb">
        {hasImg
          ? <img src={currentImg} alt={product.name} />
          : (
            // Placeholder
            <div className="product-placeholder">
              <img
                src="/images/icons/icono-producto.png"
                alt="Product"
                onError={e => e.target.style.display = 'none'}
              />
            </div>
          )
        }

        {/* Mini galería */}
        {images.length > 1 && (
          <div className="img-dots">
            {images.map((_, i) => (
              <button
                key={i}
                className={`img-dot ${i === imgIndex ? 'active' : ''}`}
                onMouseEnter={() => setImgIndex(i)}
                onClick={() => setImgIndex(i)}
              />
            ))}
          </div>
        )}

        {/* Overlay con botón*/}
        <div className="product-overlay">
          {stockCfg.canBuy ? (
            <button className={`add-btn ${added ? 'added' : ''}`} onClick={handleAdd}>
              {added ? '✓ Agregado' : '+ Agregar'}
            </button>
          ) : (
            <span className="no-stock-overlay">Sin stock disponible</span>
          )}
        </div>
      </div>

      {/* Miniaturas */}
      {images.length > 1 && (
        <div className="thumbnails">
          {images.map((img, i) => (
            <button
              key={i}
              className={`thumb-btn ${i === imgIndex ? 'active' : ''}`}
              onClick={() => setImgIndex(i)}
            >
              <img src={`http://localhost:3001${img.url}`} alt={`Vista ${i+1}`} />
            </button>
          ))}
        </div>
      )}

      {/* Info */}
      <div className="product-info">
        <h3 className="product-name">{product.name}</h3>
        {product.description && <p className="product-desc">{product.description}</p>}

        {/* Badge de por encargo */}
        {product.stock_status === 'on_demand' && (
          <p className="on-demand-note">Made to order — approx. 30 day delivery</p>
        )}

        <div className="product-footer">
          <span className="product-price">${Number(product.price).toLocaleString('es-CL')}</span>
          <span className={`stock-badge ${stockCfg.cls}`}>{stockCfg.label}</span>
        </div>
      </div>
    </div>
  );
}

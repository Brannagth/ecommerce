import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productsApi } from '../services/api';
import ProductCard from '../components/ProductCard';
import './Home.css';

import bosque from '../images/bosque.jpg';
import emptyIcon from '../images/icons/icon-empty.png';

const CATEGORIES = ['Todo', 'Anime', 'Videojuegos', 'Criaturas', 'Coleccionables', 'Accesorios'];

// Stats
const STATS = [
  { num: 'Envío', label: 'A todo Chile' },
  { num: 'Alta', label: 'Resolución de impresión' },
  { num: '30d', label: 'Pedidos personalizados' },
  { num: '100%', label: 'Pago seguro' },
];

const FEATURES = [
  {
    img: '/images/icons/icon-shipping.png',
    title: 'Envíos a todo Chile',
    desc: 'Despachamos tus figuras de forma segura'
  },
  {
    img: '/images/icons/icon-quality.png',
    title: 'Alta resolución',
    desc: 'Impresión 3D con gran nivel de detalle'
  },
  {
    img: '/images/icons/icon-sizes.png',
    title: 'Distintas escalas',
    desc: 'Figuras en varios tamaños'
  },
  {
    img: '/images/icons/icon-secure.png',
    title: 'Compra segura',
    desc: 'Pago protegido y confiable'
  },
];

export default function Home() {

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activecat, setActiveCat] = useState('Todo');

  useEffect(() => {
    productsApi.getAll()
      .then(data => setProducts(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const featured = activecat === 'Todo'
    ? products.slice(0, 8)
    : products.filter(p => p.category === activecat).slice(0, 8);

  return (
    <main className="home">

<section className="hero">

  <div className="hero-bg">
    <img
      src={bosque}
      alt="Fondo bosque"
      className="hero-bg-img"
    />
    <div className="hero-bg-overlay" />
  </div>

  <div className="hero-inner">

    <div className="hero-text">

      <h1 className="hero-h1">
        FIGURAS<br />
        <em>IMPRESAS EN 3D</em>
      </h1>

      <p className="hero-sub">
        Modelos únicos listos para pintar.<br />
        Diseños detallados para coleccionistas y creadores.
      </p>

      <div className="hero-btns">
        <Link to="/shop" className="btn-yellow">
          Ver productos
        </Link>

        <Link to="/about" className="btn-outline-white">
          Nuestra historia
        </Link>
      </div>

    </div>

  </div>

  <div className="hero-stats">
    {STATS.map((s, i) => (
      <div key={i} className="hero-stat">
        <span className="stat-num">{s.num}</span>
        <span className="stat-lbl">{s.label}</span>
      </div>
    ))}
  </div>

</section>

<section className="cat-bar-section">

  <div className="cat-bar-inner">

    <span className="cat-bar-title">
      Explorar por categoría
    </span>

    <div className="cat-pills">
      {CATEGORIES.map(cat => (
        <button
          key={cat}
          className={`cat-pill ${activecat === cat ? 'active' : ''}`}
          onClick={() => setActiveCat(cat)}
        >
          {cat}
        </button>
      ))}
    </div>

  </div>

</section>

<section className="products-section">

  <div className="products-section-inner">

    <div className="section-head">

      <div>
        <p className="eyebrow">Catálogo</p>

        <h2 className="section-h2">
          {activecat === 'Todo'
            ? 'Productos destacados'
            : activecat}
        </h2>
      </div>

      <Link to="/shop" className="see-all-link">
        Ver todos los productos
      </Link>

    </div>

{loading && (
  <div className="skeleton-grid">
    {[...Array(8)].map((_, i) => (
      <div
        key={i}
        className="skeleton-card"
        style={{ animationDelay: `${i * 80}ms` }}
      />
    ))}
  </div>
)}


{!loading && featured.length === 0 && (

  <div className="empty-products">

    <img
      src={emptyIcon}
      alt="Sin productos"
      className="empty-icon"
    />

    <p>No hay productos en esta categoría aún</p>

    <button
      onClick={() => setActiveCat('Todo')}
      className="btn-yellow"
    >
      Ver todo
    </button>

  </div>

)}

{!loading && featured.length > 0 && (

  <>
  <div className="products-grid">

    {featured.map((p, i) => (

      <div
        key={p.id}
        className="card-animate"
        style={{ animationDelay: `${i * 60}ms` }}
      >
        <ProductCard product={p} />
      </div>

    ))}

  </div>

  <div className="see-all-row">

    <Link to="/shop" className="btn-yellow btn-lg">
      Explorar catálogo completo
    </Link>

  </div>

  </>

)}

  </div>

</section>


<section className="custom-banner">

  <div className="custom-banner-inner">

    <div className="custom-banner-text">

      <span className="custom-tag">
        Impresión personalizada
      </span>

      <h2>¿Quieres una figura específica?</h2>

      <p>
        También realizamos impresiones 3D por encargo.<br />
        Modelos especiales o pedidos personalizados.<br />
        Tiempo estimado de entrega: <strong>30 días</strong>.
      </p>

      <Link to="/about" className="btn-yellow">
        Más información
      </Link>

    </div>


    <div className="custom-banner-deco">
      <div className="deco-hex h1" />
      <div className="deco-hex h2" />
      <div className="deco-hex h3" />
    </div>

  </div>

</section>


<section className="features-strip">

{FEATURES.map((f, i) => (

  <div key={i} className="feature-block">

    <div className="feature-icon-box">
      <img
        src={f.img}
        alt={f.title}
        onError={e => e.target.style.display = 'none'}
      />
    </div>

    <div>
      <p className="feature-title">{f.title}</p>
      <p className="feature-desc">{f.desc}</p>
    </div>

  </div>

))}

</section>

    </main>
  );
}
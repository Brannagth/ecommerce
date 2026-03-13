import { useEffect, useState } from 'react';
import { productsApi } from '../services/api';
import ProductCard from '../components/ProductCard';
import './Shop.css';

export default function Shop() {
  const [products,   setProducts]   = useState([]);
  const [filtered,   setFiltered]   = useState([]);
  const [categories, setCategories] = useState([]);
  const [activecat,  setActiveCat]  = useState('All');
  const [search,     setSearch]     = useState('');
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');

  useEffect(() => {
    productsApi.getAll()
      .then(data => {
        setProducts(data);
        setFiltered(data);
        setCategories(['All', ...new Set(data.map(p => p.category))]);
      })
      .catch(() => setError('Could not load products. Make sure the backend is running.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let list = products;
    if (activecat !== 'All') list = list.filter(p => p.category === activecat);
    if (search) list = list.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
    setFiltered(list);
  }, [activecat, search, products]);

  return (
    <main className="shop-page">
      <div className="shop-header">
        <div className="shop-header-inner">
          <div>
            <p className="shop-eyebrow">▲ Full catalog</p>
            <h1 className="shop-title">ALL GEAR</h1>
          </div>
          <p className="shop-count">{filtered.length} products</p>
        </div>
      </div>

      <div className="shop-body">
        <aside className="shop-filters">
          <div className="filter-group">
            <label className="filter-label">Search</label>
            <div className="search-box">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
              </svg>
              <input type="text" placeholder="Search products..."
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>

          <div className="filter-group">
            <label className="filter-label">Category</label>
            <div className="cat-list">
              {categories.map(cat => (
                <button key={cat}
                  className={`cat-btn ${activecat === cat ? 'active' : ''}`}
                  onClick={() => setActiveCat(cat)}>
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <section className="shop-grid-area">
          {loading && (
            <div className="shop-loading">
              {[...Array(8)].map((_, i) => <div key={i} className="skeleton-card" />)}
            </div>
          )}
          {error && (
            <div className="shop-error"><span>⚠️</span><p>{error}</p></div>
          )}
          {!loading && !error && filtered.length === 0 && (
            <div className="shop-empty">
              <span>🔍</span>
              <p>No products found with that filter.</p>
              <button onClick={() => { setSearch(''); setActiveCat('All'); }}>Clear filters</button>
            </div>
          )}
          {!loading && !error && filtered.length > 0 && (
            <div className="shop-grid">
              {filtered.map((p, i) => (
                <div key={p.id} style={{ animationDelay:`${i*60}ms` }} className="fade-up">
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

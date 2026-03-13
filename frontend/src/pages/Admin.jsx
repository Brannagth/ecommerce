import { useState, useEffect, useRef } from 'react';
import { authApi, productsApi, ordersApi } from '../services/api';
import { useToast } from '../components/Toast';
import './Admin.css';

const EMPTY_FORM = {
  name: '', category: '', description: '',
  price: '', stock: '', stock_status: 'in_stock'
};

const STOCK_LABELS = {
  in_stock:     'Disponible',
  out_of_stock: 'Agotado',
  on_demand:    'Por encargo',
};

export default function Admin() {
  const showToast               = useToast();
  const [token,     setToken]   = useState(() => localStorage.getItem('admin_token'));
  const [tab,       setTab]     = useState('products');
  const [products,  setProducts]= useState([]);
  const [orders,    setOrders]  = useState([]);
  const [loading,   setLoading] = useState(false);
  const [delTarget, setDelTarget] = useState(null);
  const [form,      setForm]    = useState(EMPTY_FORM);
  const [images,    setImages]  = useState([]);   // File[]
  const [previews,  setPreviews]= useState([]);   // blob URLs
  const fileRef = useRef();

  useEffect(() => { if (token) { loadProducts(); loadOrders(); } }, [token]);

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files).slice(0, 4);
    setImages(files);
    setPreviews(files.map(f => URL.createObjectURL(f)));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files)
      .filter(f => f.type.startsWith('image/'))
      .slice(0, 4);
    setImages(files);
    setPreviews(files.map(f => URL.createObjectURL(f)));
  };

  const removePreview = (idx) => {
    setImages(prev => prev.filter((_, i) => i !== idx));
    setPreviews(prev => prev.filter((_, i) => i !== idx));
  };

  const login = async (e) => {
    e.preventDefault();
    try {
      const data = await authApi.login(e.target.email.value, e.target.password.value);
      localStorage.setItem('admin_token', data.token);
      setToken(data.token);
      showToast('Bienvenido nuevamente', 'success');
    } catch (err) { showToast(err.message, 'error'); }
  };

  const logout = () => { localStorage.removeItem('admin_token'); setToken(null); };

  const loadProducts = async () => {
    setLoading(true);
    try { setProducts(await productsApi.getAll()); }
    catch (err) { showToast(err.message, 'error'); }
    finally { setLoading(false); }
  };

  const loadOrders = async () => {
    try { setOrders(await ordersApi.getAll()); } catch {}
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price) {
      showToast('Nombre y precio son obligatorios', 'error'); return;
    }
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    images.forEach(img => fd.append('images', img));
    try {
      await productsApi.createWithImages(fd);
      setForm(EMPTY_FORM);
      setImages([]); setPreviews([]);
      if (fileRef.current) fileRef.current.value = '';
      loadProducts();
      showToast('Producto agregado', 'success');
    } catch (err) { showToast(err.message, 'error'); }
  };

  const handleDelete = async () => {
    if (!delTarget) return;
    try {
      await productsApi.remove(delTarget);
      setDelTarget(null); loadProducts();
      showToast('Producto eliminado');
    } catch (err) { showToast(err.message, 'error'); }
  };

  const updateStatus = async (id, status) => {
    try { await ordersApi.updateStatus(id, status); loadOrders(); showToast('Estado actualizado', 'success'); }
    catch (err) { showToast(err.message, 'error'); }
  };

  // ── LOGIN ──
  if (!token) return (
    <main className="admin-login-page">
      <form className="login-card" onSubmit={login}>
        <div className="login-logo">
          <img src="/images/logo-white.png" alt="PeakGear"
            onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='block'; }} />
          <span style={{display:'none'}}>PEAKGEAR</span>
        </div>
        <h2>Panel Administrador</h2>
        <p>Accede para gestionar tu tienda</p>
        <div className="form-group">
          <label>EMAIL</label>
          <input name="email" type="email" placeholder="admin@peakgear.com" required />
        </div>
        <div className="form-group">
          <label>Contraseña</label>
          <input name="password" type="password" placeholder="••••••••" required />
        </div>
        <button type="submit" className="login-btn">Sign in</button>
      </form>
    </main>
  );

  // ── PANEL ──
  return (
    <main className="admin-page">
      <div className="admin-header">
        <div className="admin-header-inner">
          {/* Logo en el header del panel */}
          <div className="admin-logo">
            <img src="/images/logo-white.png" alt="PeakGear"
              onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='block'; }} />
            <span style={{display:'none'}}>PEAKGEAR</span>
          </div>

          <div className="admin-tabs">
            <button
              className={`admin-tab ${tab==='products' ? 'active' : ''}`}
              onClick={() => setTab('products')}>
                Productos ({products.length})
            </button>
            <button
              className={`admin-tab ${tab==='orders' ? 'active' : ''}`}
              onClick={() => { setTab('orders'); loadOrders(); }}>
              Pedidos  ({orders.length})
            </button>
          </div>

          <button className="logout-btn" onClick={logout}>Cerrar sesión</button>
        </div>
      </div>

      <div className="admin-body">

        {/* ── PRODUCTS TAB ── */}
        {tab === 'products' && (
          <div className="admin-products-layout">

            {/* ADD PRODUCT FORM */}
            <div className="admin-card">
              <h3>Agregar producto</h3>
              <form onSubmit={handleAdd} className="product-form">

                <div className="form-group">
                  <label>Nombre  *</label>
                  <input
                    value={form.name}
                    onChange={e => setForm(p => ({...p, name: e.target.value}))}
                    placeholder="e.g. Summit Pro Jacket" />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Categoría</label>
                    <input
                      value={form.category}
                      onChange={e => setForm(p => ({...p, category: e.target.value}))}
                      placeholder="Jackets, Snow Gear..." />
                  </div>
                  <div className="form-group">
                    <label>STOCK</label>
                    <input
                      type="number" min="0"
                      value={form.stock}
                      onChange={e => setForm(p => ({...p, stock: e.target.value}))}
                      placeholder="0" />
                  </div>
                </div>

                <div className="form-group">
                  <label>Descripción</label>
                  <textarea
                    value={form.description}
                    onChange={e => setForm(p => ({...p, description: e.target.value}))}
                    placeholder="Describe the product..." />
                </div>

                <div className="form-group">
                  <label>Precio  *</label>
                  <input
                    type="number" min="0"
                    value={form.price}
                    onChange={e => setForm(p => ({...p, price: e.target.value}))}
                    placeholder="9990" />
                </div>

                {/* AVAILABILITY */}
                <div className="form-group">
                  <label>AVAILABILITY</label>
                  <div className="stock-options">
                    {[
                      { val: 'in_stock',     label: 'En stock',     desc: 'Disponible, envío inmediato'    },
                      { val: 'out_of_stock', label: 'Agotado', desc: 'No disponible'           },
                      { val: 'on_demand',    label: 'Bajo demanda',    desc: 'Hecho a pedido · ~30 días'},
                    ].map(opt => (
                      <label key={opt.val}
                        className={`stock-option ${form.stock_status === opt.val ? 'selected' : ''}`}>
                        <input
                          type="radio" name="stock_status" value={opt.val}
                          checked={form.stock_status === opt.val}
                          onChange={() => setForm(p => ({...p, stock_status: opt.val}))} />
                        <div>
                          <span className="opt-label">{opt.label}</span>
                          <span className="opt-desc">{opt.desc}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* IMAGE UPLOAD — hasta 4 imágenes */}
                <div className="form-group">
                  <label>IMÁGENES DEL PRODUCTO (max. 4)</label>
                  <div
                    className="upload-zone"
                    onClick={() => fileRef.current?.click()}
                    onDragOver={e => e.preventDefault()}
                    onDrop={handleDrop}
                  >
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      multiple
                      style={{ display: 'none' }}
                      onChange={handleFileSelect}
                    />

                    {previews.length === 0 ? (
                      <div className="upload-placeholder">
                        {/* Icono de subida — pon tu imagen en /images/icons/icono-upload.png */}
                        <img
                          src="/images/icons/icono-upload.png"
                          alt="Upload"
                          className="upload-icon-img"
                          onError={e => e.target.style.display = 'none'}
                        />
                        <p className="upload-text">Haga clic o arrastre las imágenes aquí</p>
                        <span className="upload-hint">JPG, PNG, WEBP · Max 5MB cada uno · Hasta 4 imágenes</span>
                      </div>
                    ) : (
                      <div className="preview-grid">
                        {previews.map((src, i) => (
                          <div key={i} className="preview-item">
                            <img src={src} alt={`Preview ${i + 1}`} />
                            <button
                              type="button"
                              className="preview-remove"
                              onClick={e => { e.stopPropagation(); removePreview(i); }}>
                              ×
                            </button>
                            {i === 0 && <span className="preview-main">Cover</span>}
                          </div>
                        ))}
                        {previews.length < 4 && (
                          <div className="preview-add">
                            <span>+</span>
                            <span className="preview-add-label">Añadir más</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <p className="upload-note">
                    Primera imagen = portada del producto. Puedes añadir más imágenes posteriormente desde la lista de productos.
                  </p>
                </div>

                <button type="submit" className="add-product-btn">Añadir producto</button>
              </form>
            </div>

            {/* PRODUCT LIST */}
            <div className="admin-card">
              <h3>producto ({products.length})</h3>
              {loading && <p className="admin-loading">Loading...</p>}
              {!loading && products.length === 0 && (
                <p className="admin-empty">Aún no hay productos. Añade el primero.</p>
              )}
              {!loading && products.length > 0 && (
                <div className="admin-product-list">
                  {products.map(p => (
                    <div key={p.id} className="admin-product-row">

                      <div className="admin-product-thumb">
                        {p.images?.length > 0 ? (
                          <img
                            src={`http://localhost:3001${p.images[0].url}`}
                            alt={p.name}
                            onError={e => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                        ) : null}
                        <div className="thumb-placeholder"
                          style={{ display: p.images?.length > 0 ? 'none' : 'flex' }}>
                          <img
                            src="/images/icons/icono-producto.png"
                            alt=""
                            onError={e => e.target.style.display = 'none'}
                          />
                        </div>
                      </div>

                      <div className="admin-product-info">
                        <strong>{p.name}</strong>
                        <span>
                          ${Number(p.price).toLocaleString('es-CL')}
                          {' · '}{p.category}
                          {' · '}
                          <span className={`inline-status status-${p.stock_status}`}>
                            {STOCK_LABELS[p.stock_status] || p.stock_status}
                          </span>
                        </span>
                        {p.images?.length > 0 && (
                          <span className="img-count">
                            {p.images.length} image{p.images.length > 1 ? 's' : ''}
                          </span>
                        )}
                      </div>

                      <button className="del-btn" onClick={() => setDelTarget(p.id)}>
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── ORDERS TAB ── */}
        {tab === 'orders' && (
          <div className="admin-card">
            <h3>Órdenes</h3>
            {orders.length === 0 ? (
              <p className="admin-empty">Aún no hay pedidos.</p>
            ) : (
              <div className="orders-list">
                {orders.map(o => (
                  <div key={o.id} className="order-row">
                    <div className="order-row-header">
                      <div>
                        <span className="order-num">Order #{o.id}</span>
                        {o.customer && <span className="order-customer"> · {o.customer}</span>}
                        <span className="order-date">
                          {' · '}{new Date(o.created_at).toLocaleDateString('en-GB')}
                        </span>
                      </div>
                      <strong className="order-total">
                        ${Number(o.total).toLocaleString('es-CL')}
                      </strong>
                    </div>
                    <div className="order-row-footer">
                      <span className="order-items-text">
                        {(o.items || []).map(i => `${i.name} x${i.quantity}`).join(', ')}
                      </span>
                      <select
                        className={`status-select status-${o.status}`}
                        value={o.status}
                        onChange={e => updateStatus(o.id, e.target.value)}>
                        <option value="pending">Pendiente</option>
                        <option value="paid">Pagado</option>
                        <option value="shipped">Enviado</option>
                        <option value="done">Entregado</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* DELETE MODAL */}
      {delTarget && (
        <div className="modal-overlay" onClick={() => setDelTarget(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Delete product?</h3>
            <p>This cannot be undone. All images will also be deleted.</p>
            <div className="modal-actions">
              <button className="modal-cancel" onClick={() => setDelTarget(null)}>Cancel</button>
              <button className="modal-confirm" onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

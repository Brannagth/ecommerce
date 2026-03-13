import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">

        <div className="footer-brand">
          <span className="footer-logo">
            PEAK<span>GEAR</span>
          </span>

          <p>
            Equipamiento técnico para montaña y outdoor.<br />
            Prendas resistentes diseñadas para rendir en cada aventura.
          </p>
        </div>

        <div className="footer-links">
          <h4>Tienda</h4>
          <Link to="/shop">Ver productos</Link>
          <Link to="/cart">Mi carrito</Link>
          <Link to="/about">Sobre nosotros</Link>
        </div>

        <div className="footer-links">
          <h4>Información</h4>

          <a href="mailto:contacto@peakgear.cl">
            contacto@peakgear.cl
          </a>

          <span>Envíos a todo Chile</span>
          <span>Envío gratis sobre $50.000</span>
        </div>

      </div>

      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} PEAKGEAR. Todos los derechos reservados.
        </span>

        <Link to="/admin" className="footer-admin-link">
          Admin
        </Link>
      </div>
    </footer>
  );
}
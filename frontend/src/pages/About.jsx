import { Link } from 'react-router-dom';
import './About.css';

export default function About() {
  return (
    <main className="about-page">

      <section className="about-hero">
        <div className="about-hero-content">
          <p className="about-eyebrow">▲ Who we are</p>
          <h1>PEAK<span>GEAR</span></h1>
          <p className="about-sub">
            Diseñado para senderos, cumbres y todo lo demás. Ropa técnica que te acompaña, sin importar las condiciones.
          </p>
        </div>
      </section>

      <section className="about-content">
        <div className="about-grid">
          <div className="about-text">
            <h2>Our story</h2>
            <p>
              PeakGear nació con una idea sencilla: la ropa de exterior no debería implicar elegir entre rendimiento y estilo. Diseñamos ropa para quienes realmente salen al exterior: senderistas, escaladores, esquiadores y aventureros de fin de semana.
            </p>
            <p>
              Cada prenda de nuestro catálogo se prueba en condiciones reales. Capas cortavientos, capas térmicas y membranas impermeables: diseñadas para rendir en altura y lucir impecables en las bajadas.
            </p>
          </div>

          <div className="about-stats">
            {[
              { num: '100%', label: 'Tecnicas' },
              { num: '-20°', label: 'Resistencia al frío'   },
              { num: '∞',    label: 'Posibilidades de senderismo'},
              { num: 'Chile', label: 'Envíos nacionales' },
            ].map((s, i) => (
              <div key={i} className="stat-card">
                <span className="stat-num">{s.num}</span>
                <span className="stat-label">{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="how-it-works">
          <h2>como funciona</h2>
          <div className="steps">
            {[
              { step:'01', title:'Navegar por el catálogo',    desc:'Explora chaquetas, equipos de nieve, ropa térmica y accesorios.' },
              { step:'02', title:'Ordene en línea',          desc:'Pago sencillo y seguro. Envíos a todo el país.' },
              { step:'03', title:'El equipo llega rápido',     desc:'Entrega estándar en artículos en stock. Pedidos personalizados: ~30 días.' },
              { step:'04', title:'Escala la montaña',      desc:'Equipo probado, listo para funcionar desde el primer día.' },
            ].map(s => (
              <div key={s.step} className="step-card">
                <span className="step-num">{s.step}</span>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="about-cta">
          <h2>¿Listo para subir?</h2>
          <Link to="/shop" className="btn-primary btn-large">Explora la colección →</Link>
        </div>
      </section>

    </main>
  );
}

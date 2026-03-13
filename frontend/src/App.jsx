import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CartProvider }  from './services/CartContext';
import { ToastProvider } from './components/Toast';
import Navbar  from './components/Navbar';
import Footer  from './components/Footer';
import Home    from './pages/Home';
import Shop    from './pages/Shop';
import Cart    from './pages/Cart';
import About   from './pages/About';
import Admin   from './pages/Admin';
import './styles/global.css';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <CartProvider>
          <div style={{ display:'flex', flexDirection:'column', minHeight:'100vh' }}>
            <Navbar />
            <div style={{ flex: 1 }}>
              <Routes>
                <Route path="/"      element={<Home  />} />
                <Route path="/shop"  element={<Shop  />} />
                <Route path="/cart"  element={<Cart  />} />
                <Route path="/about" element={<About />} />
                <Route path="/admin" element={<Admin />} />
              </Routes>
            </div>
            <Footer />
          </div>
        </CartProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

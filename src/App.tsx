import { useEffect, useRef } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import TryOn from './pages/TryOn';
import Checkout from './pages/Checkout';
import Confirmation from './pages/Confirmation';
import Wishlist from './pages/Wishlist';
import Profile from './pages/Profile';
import Stylist from './pages/Stylist';
import { TabBar } from './components/Chrome';
import { CartSheet } from './components/CartSheet';
import { Toast } from './components/Toast';

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

export default function App() {
  const location = useLocation();
  const prevPath = useRef(location.pathname);
  const hideTab = location.pathname.startsWith('/commande') || location.pathname.startsWith('/confirmation');

  /**
   * Le mouvement de sortie de page ne doit PAS se jouer quand la barre
   * d'onglets apparaît/disparaît (commande ↔ confirmation), sinon la barre
   * semble décoller / se figer à mi-hauteur.
   */
  const tabVisibilityChanged =
    prevPath.current.startsWith('/commande') !== location.pathname.startsWith('/commande') ||
    prevPath.current.startsWith('/confirmation') !== location.pathname.startsWith('/confirmation');

  useEffect(() => {
    prevPath.current = location.pathname;
  }, [location.pathname]);

  return (
    <div className="app-shell">
      <ScrollTop />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: hideTab ? 6 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={tabVisibilityChanged ? { opacity: 0 } : { opacity: 0, y: -6 }}
          transition={{ duration: 0.24, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/boutique" element={<Shop />} />
            <Route path="/produit/:id" element={<ProductDetail />} />
            <Route path="/essayage" element={<TryOn />} />
            <Route path="/favoris" element={<Wishlist />} />
            <Route path="/styliste" element={<Stylist />} />
            <Route path="/commande" element={<Checkout />} />
            <Route path="/confirmation/:id" element={<Confirmation />} />
            <Route path="/profil" element={<Profile />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </motion.main>
      </AnimatePresence>
      <CartSheet />
      <Toast />
      {!hideTab && <TabBar />}
    </div>
  );
}

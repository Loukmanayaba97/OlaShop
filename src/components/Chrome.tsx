import { Link, useLocation } from 'react-router-dom';
import { Home, LayoutGrid, Heart, User, Sparkles, ShoppingBag, ChevronLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { useStore } from '../lib/store';

const tabs = [
  { to: '/', label: 'Accueil', icon: Home },
  { to: '/boutique', label: 'Boutique', icon: LayoutGrid },
  { to: '/essayage', label: 'Miroir', icon: Sparkles, fab: true },
  { to: '/favoris', label: 'Favoris', icon: Heart },
  { to: '/profil', label: 'Profil', icon: User },
];

export function TabBar() {
  const { pathname } = useLocation();
  const { wishlist } = useStore();

  return (
    <nav className="tabbar">
      {tabs.map(({ to, label, icon: Icon, fab }) => {
        const active = pathname === to;
        if (fab) {
          return (
            <Link key={to} to={to} className="tab" aria-label="Miroir magique">
              <motion.span
                className="tab-fab"
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Icon size={24} strokeWidth={1.9} />
              </motion.span>
              <span>{label}</span>
            </Link>
          );
        }
        return (
          <Link key={to} to={to} className={`tab ${active ? 'active' : ''}`}>
            <Icon size={20} strokeWidth={active ? 2.3 : 1.7} />
            <span>{label}</span>
            {label === 'Favoris' && wishlist.length > 0 && (
              <i
                style={{
                  position: 'absolute',
                  top: 2,
                  right: '26%',
                  width: 6,
                  height: 6,
                  borderRadius: 6,
                  background: 'var(--rose)',
                }}
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export function TopBar({
  title,
  back,
  right,
}: {
  title?: string;
  back?: boolean;
  right?: React.ReactNode;
}) {
  const { cartCount, setCartOpen } = useStore();

  return (
    <header className="topbar">
      <div className="row gap-10" style={{ minWidth: 0 }}>
        {back ? (
          <Link to="/boutique" className="icon-btn" aria-label="Retour">
            <ChevronLeft size={20} />
          </Link>
        ) : (
          <Link to="/" className="row gap-10" aria-label="OlaShop">
            <img
              src="/icons/logo-160.png"
              alt="OlaShop"
              style={{
                width: 42,
                height: 42,
                borderRadius: 13,
                objectFit: 'cover',
                border: '1px solid rgba(216,176,92,.35)',
              }}
            />
            <div style={{ lineHeight: 1 }}>
              <div
                className="h-display grad-or-text"
                style={{ fontSize: 21, fontWeight: 600, letterSpacing: '0.02em' }}
              >
                OlaShop
              </div>
              <div
                style={{
                  fontSize: 11,
                  letterSpacing: '0.3em',
                  color: 'var(--gris-2)',
                  marginTop: 3,
                  fontWeight: 700,
                }}
              >
                LA MODE QUI COURONNE
              </div>
            </div>
          </Link>
        )}
        {title && <span className="small muted">{title}</span>}
      </div>
      <div className="row gap-10">
        {right}
        <button className="icon-btn" onClick={() => setCartOpen(true)} aria-label="Panier">
          <ShoppingBag size={19} />
          {cartCount > 0 && <span className="badge-dot">{cartCount}</span>}
        </button>
      </div>
    </header>
  );
}

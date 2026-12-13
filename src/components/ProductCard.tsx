import { Link } from 'react-router-dom';
import { Heart, Sparkles, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatPrice, type Product } from '../data/products';
import { useStore } from '../lib/store';

export function ProductCard({
  p,
  index = 0,
  width,
}: {
  p: Product;
  index?: number;
  width?: number;
}) {
  const { isWished, toggleWish, launchTryOn } = useStore();
  const wished = isWished(p.id);
  const remise = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.06, 0.4), duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
      style={{ width, flex: width ? '0 0 auto' : undefined }}
    >
      <div className="prod-card" style={{ borderRadius: 22 }}>
        <Link to={`/produit/${p.id}`}>
          <img src={p.image} alt={p.name} loading="lazy" />
          <div className="veil" />
        </Link>

        <div style={{ position: 'absolute', top: 10, left: 10, display: 'flex', gap: 6 }}>
          {p.badge && <span className="chip chip-gold">{p.badge}</span>}
          {remise > 0 && <span className="chip chip-rose">-{remise}%</span>}
        </div>

        <button
          onClick={() => toggleWish(p.id)}
          aria-label="Favori"
          className="icon-btn"
          style={{
            position: 'absolute',
            top: 8,
            right: 8,
            width: 34,
            height: 34,
            background: 'rgba(7,5,6,.55)',
          }}
        >
          <Heart
            size={16}
            fill={wished ? 'var(--rose)' : 'none'}
            color={wished ? 'var(--rose)' : '#fff'}
          />
        </button>

        <div style={{ position: 'absolute', left: 12, right: 12, bottom: 11 }}>
          <div
            className="h-display"
            style={{ fontSize: 18, lineHeight: 1.1, fontWeight: 600, color: '#fff' }}
          >
            {p.name}
          </div>
          <div className="row between" style={{ marginTop: 5 }}>
            <div className="row gap-6">
              <span style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--or-clair)' }}>
                {formatPrice(p.price)}
              </span>
              {p.oldPrice && (
                <span
                  style={{
                    fontSize: 10.5,
                    color: 'var(--gris-2)',
                    textDecoration: 'line-through',
                  }}
                >
                  {formatPrice(p.oldPrice)}
                </span>
              )}
            </div>
            <span className="row gap-6" style={{ fontSize: 10.5, color: 'var(--gris)' }}>
              <Star size={11} fill="var(--or)" color="var(--or)" /> {p.rating}
            </span>
          </div>
        </div>

        {p.tryOn && (
          <button
            onClick={() => launchTryOn(p)}
            className="chip chip-gold"
            style={{
              position: 'absolute',
              right: 8,
              bottom: 68,
              backdropFilter: 'blur(8px)',
              fontSize: 9.5,
            }}
          >
            <Sparkles size={11} /> Essayage IA
          </button>
        )}
      </div>
    </motion.div>
  );
}

import { Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import { TopBar } from '../components/Chrome';
import { ProductCard } from '../components/ProductCard';
import { PRODUCTS } from '../data/products';
import { useStore } from '../lib/store';

export default function Wishlist() {
  const { wishlist } = useStore();
  const items = PRODUCTS.filter((p) => wishlist.includes(p.id));

  return (
    <div className="page page-tabbar">
      <TopBar title="Favoris" />
      <div className="px">
        <div className="eyebrow">Votre sélection secrète</div>
        <h1 className="h-display" style={{ fontSize: 33, margin: '6px 0 0' }}>
          Mes <span className="grad-rose-text" style={{ fontStyle: 'italic' }}>favoris</span>
        </h1>
        <p className="small muted" style={{ marginTop: 6 }}>
          {items.length > 0
            ? `${items.length} pièce${items.length > 1 ? 's' : ''} qui n’attendent que vous.`
            : 'Touchez le cœur sur une pièce pour la garder ici.'}
        </p>
      </div>

      {items.length === 0 ? (
        <div className="center px" style={{ padding: '50px 0' }}>
          <div
            style={{
              width: 78,
              height: 78,
              borderRadius: '50%',
              margin: '0 auto 16px',
              background: 'rgba(232,96,143,.09)',
              border: '1px solid rgba(232,96,143,.25)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Heart size={30} color="var(--rose)" />
          </div>
          <div className="h-display" style={{ fontSize: 22 }}>
            Aucun favori pour l’instant
          </div>
          <Link to="/boutique" className="btn btn-gold mt-16">
            Explorer la boutique <ArrowRight size={14} />
          </Link>
        </div>
      ) : (
        <div className="px mt-24" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {items.map((p, i) => (
            <ProductCard key={p.id} p={p} index={i} />
          ))}
        </div>
      )}
      <div style={{ height: 20 }} />
    </div>
  );
}

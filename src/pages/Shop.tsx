import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SlidersHorizontal, Search, X } from 'lucide-react';
import { TopBar } from '../components/Chrome';
import { ProductCard } from '../components/ProductCard';
import { CATEGORIES, PRODUCTS, formatPrice, type Category } from '../data/products';

const SORTS = [
  { id: 'pop', label: 'Populaires' },
  { id: 'asc', label: 'Prix croissant' },
  { id: 'desc', label: 'Prix décroissant' },
  { id: 'new', label: 'Nouveautés' },
];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const cat = (params.get('c') as Category | null) ?? null;
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('pop');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [maxPrice, setMaxPrice] = useState(35000);
  const [onlyPromo, setOnlyPromo] = useState(false);

  const list = useMemo(() => {
    let l = PRODUCTS.filter((p) => (!cat || p.category === cat));
    if (q.trim()) {
      const s = q.toLowerCase();
      l = l.filter(
        (p) =>
          p.name.toLowerCase().includes(s) ||
          p.tagline.toLowerCase().includes(s) ||
          p.description.toLowerCase().includes(s),
      );
    }
    l = l.filter((p) => p.price <= maxPrice);
    if (onlyPromo) l = l.filter((p) => p.oldPrice);
    switch (sort) {
      case 'asc':
        l = [...l].sort((a, b) => a.price - b.price);
        break;
      case 'desc':
        l = [...l].sort((a, b) => b.price - a.price);
        break;
      case 'new':
        l = [...l].sort((a, b) => Number(!!b.badge) - Number(!!a.badge));
        break;
      default:
        l = [...l].sort((a, b) => b.rating - a.rating);
    }
    return l;
  }, [cat, q, sort, maxPrice, onlyPromo]);

  const setCat = (c: Category | null) =>
    setParams(c ? { c } : {}, { replace: true });

  return (
    <div className="page page-tabbar">
      <TopBar title="Boutique" />

      <div className="px">
        <div className="eyebrow">Collection 2026</div>
        <h1 className="h-display" style={{ fontSize: 34, margin: '6px 0 0' }}>
          La <span className="grad-or-text" style={{ fontStyle: 'italic' }}>boutique</span>
        </h1>

        {/* Recherche */}
        <div style={{ position: 'relative', marginTop: 16 }}>
          <Search
            size={17}
            color="var(--gris-2)"
            style={{ position: 'absolute', left: 15, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Robe, sac, escarpins…"
            style={{ paddingLeft: 42, paddingRight: q ? 42 : 16, borderRadius: 999 }}
          />
          {q && (
            <button
              onClick={() => setQ('')}
              style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)' }}
              aria-label="Effacer"
            >
              <X size={16} color="var(--gris-2)" />
            </button>
          )}
        </div>
      </div>

      {/* Catégories */}
      <div className="hscroll px" style={{ marginTop: 14, paddingBottom: 4 }}>
        <button
          onClick={() => setCat(null)}
          className={`chip ${!cat ? 'chip-gold' : 'chip-dark'}`}
          style={{ whiteSpace: 'nowrap' }}
        >
          ✦ Tout
        </button>
        {CATEGORIES.filter((c) => c.id !== 'tout').map((c) => (
          <button
            key={c.id}
            onClick={() => setCat(c.id as Category)}
            className={`chip ${cat === c.id ? 'chip-gold' : 'chip-dark'}`}
            style={{ whiteSpace: 'nowrap' }}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Tri */}
      <div className="row between px" style={{ marginTop: 16 }}>
        <span className="tiny muted">
          {list.length} pièce{list.length > 1 ? 's' : ''}
        </span>
        <button
          className="chip chip-dark"
          onClick={() => setFiltersOpen((v) => !v)}
        >
          <SlidersHorizontal size={12} /> Filtrer
        </button>
      </div>

      {filtersOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="px"
          style={{ overflow: 'hidden' }}
        >
          <div className="card mt-8" style={{ padding: 16, borderRadius: 18 }}>
            <div className="row between tiny">
              <span className="muted">Budget max</span>
              <b style={{ color: 'var(--or-clair)' }}>{formatPrice(maxPrice)}</b>
            </div>
            <input
              type="range"
              min={8000}
              max={35000}
              step={500}
              value={maxPrice}
              onChange={(e) => setMaxPrice(+e.target.value)}
              style={{
                width: '100%',
                marginTop: 10,
                accentColor: '#d8b05c',
                background: 'transparent',
                border: 'none',
                padding: 0,
              }}
            />
            <button
              onClick={() => setOnlyPromo((v) => !v)}
              className={`chip ${onlyPromo ? 'chip-rose' : 'chip-dark'}`}
              style={{ marginTop: 8 }}
            >
              {onlyPromo ? '✓ ' : ''}Uniquement les promos
            </button>
            <div className="row gap-10" style={{ marginTop: 14, flexWrap: 'wrap' }}>
              {SORTS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSort(s.id)}
                  className={`chip ${sort === s.id ? 'chip-gold' : 'chip-dark'}`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Grille */}
      <div className="px" style={{ marginTop: 16 }}>
        {list.length === 0 ? (
          <div className="center" style={{ padding: '50px 0' }}>
            <div className="h-display" style={{ fontSize: 22 }}>
              Aucune pièce trouvée
            </div>
            <p className="small muted">Essayez un autre mot-clé ou élargissez le budget.</p>
            <button
              className="btn btn-outline-gold btn-sm"
              onClick={() => {
                setQ('');
                setMaxPrice(35000);
                setOnlyPromo(false);
                setCat(null);
              }}
            >
              Réinitialiser
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {list.map((p, i) => (
              <ProductCard key={p.id} p={p} index={i} />
            ))}
          </div>
        )}
      </div>
      <div style={{ height: 12 }} />
    </div>
  );
}

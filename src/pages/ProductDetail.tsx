import { useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  Heart,
  Star,
  Sparkles,
  ShoppingBag,
  Truck,
  ShieldCheck,
  Ruler,
  Minus,
  Plus,
  Share2,
} from 'lucide-react';
import { TopBar } from '../components/Chrome';
import { PRODUCTS, findProduct, formatPrice, SHOP } from '../data/products';
import { useStore } from '../lib/store';
import { ProductCard } from '../components/ProductCard';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const product = findProduct(id);
  const { addToCart, notify, isWished, toggleWish, launchTryOn, setCartOpen } = useStore();

  const [size, setSize] = useState(product?.sizes[Math.min(1, (product?.sizes.length ?? 1) - 1)] ?? '');
  const [color, setColor] = useState(product?.colors[0].name ?? '');
  const [qty, setQty] = useState(1);
  const [open, setOpen] = useState<'desc' | 'avis' | null>('desc');

  const similaires = useMemo(
    () => PRODUCTS.filter((p) => p.id !== product?.id && p.category === product?.category).slice(0, 4),
    [product],
  );

  if (!product) {
    return (
      <>
        <TopBar back />
        <div className="px center" style={{ padding: '60px 0' }}>
          <div className="h-display" style={{ fontSize: 24 }}>
            Pièce introuvable
          </div>
          <Link to="/boutique" className="btn btn-outline-gold mt-16">
            Retour à la boutique
          </Link>
        </div>
      </>
    );
  }

  const wished = isWished(product.id);
  const remise = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;

  const add = () => {
    addToCart(product, size, color, qty);
    notify(`${product.name} ajouté ✦`);
    setCartOpen(true);
  };

  const orderWa = () => {
    const msg = `Bonjour OlaShop ✦%0AJe souhaite commander :%0A• ${product.name} (%0A  taille ${size} · ${color})%0A• Quantité : ${qty}%0A• Prix : ${formatPrice(product.price * qty)}`;
    window.open(`https://wa.me/${SHOP.whatsapp}?text=${msg}`, '_blank');
  };

  return (
    <div className="page page-tabbar">
      <TopBar back right={
        <button className="icon-btn" onClick={() => toggleWish(product.id)} aria-label="Favori">
          <Heart size={18} fill={wished ? 'var(--rose)' : 'none'} color={wished ? 'var(--rose)' : '#fff'} />
        </button>
      } />

      {/* Image */}
      <motion.div
        initial={{ opacity: 0, scale: 1.03 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7 }}
        className="px"
      >
        <div
          style={{
            position: 'relative',
            borderRadius: 28,
            overflow: 'hidden',
            border: '1px solid var(--line)',
            boxShadow: '0 30px 70px -34px #000',
          }}
        >
          <img src={product.image} alt={product.name} style={{ width: '100%', aspectRatio: '1', objectFit: 'cover' }} />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, transparent 60%, rgba(7,5,6,.6))',
            }}
          />
          <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: 6 }}>
            {product.badge && <span className="chip chip-gold">{product.badge}</span>}
            {remise > 0 && <span className="chip chip-rose">-{remise}%</span>}
          </div>
          {product.tryOn && (
            <button
              className="btn btn-rose btn-sm"
              style={{ position: 'absolute', bottom: 12, left: 12, right: 12 }}
              onClick={() => launchTryOn(product)}
            >
              <Sparkles size={15} /> Essayer sur ma photo
            </button>
          )}
        </div>
      </motion.div>

      {/* Infos */}
      <div className="px" style={{ marginTop: 18 }}>
        <div className="row between" style={{ alignItems: 'flex-start' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="eyebrow">{product.tagline}</div>
            <h1 className="h-display" style={{ fontSize: 33, margin: '6px 0 0', lineHeight: 1.05 }}>
              {product.name}
            </h1>
          </div>
          <button
            className="icon-btn"
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href);
              notify('Lien copié');
            }}
            aria-label="Partager"
          >
            <Share2 size={17} />
          </button>
        </div>

        <div className="row gap-10" style={{ marginTop: 10 }}>
          <span style={{ fontSize: 22, fontWeight: 800 }} className="grad-or-text">
            {formatPrice(product.price)}
          </span>
          {product.oldPrice && (
            <span className="small" style={{ color: 'var(--gris-2)', textDecoration: 'line-through' }}>
              {formatPrice(product.oldPrice)}
            </span>
          )}
          <span className="row gap-6 tiny" style={{ color: 'var(--gris)', marginLeft: 'auto' }}>
            <Star size={12} fill="var(--or)" color="var(--or)" /> {product.rating} · {product.reviews} avis
          </span>
        </div>

        {product.stock <= 8 && (
          <div className="tiny" style={{ color: 'var(--rose-clair)', marginTop: 8 }}>
            ⚡ Plus que {product.stock} en stock
          </div>
        )}

        <div className="hairline" style={{ margin: '18px 0' }} />

        {/* Couleur */}
        <div className="row between">
          <span className="eyebrow">Couleur</span>
          <span className="tiny muted">{color}</span>
        </div>
        <div className="row gap-10" style={{ marginTop: 10 }}>
          {product.colors.map((c) => (
            <button
              key={c.name}
              onClick={() => setColor(c.name)}
              aria-label={c.name}
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                background: c.hex,
                border: color === c.name ? '2px solid var(--or)' : '1px solid rgba(255,255,255,.15)',
                boxShadow: color === c.name ? '0 0 0 4px rgba(216,176,92,.16)' : 'none',
                transition: 'all .2s',
              }}
            />
          ))}
        </div>

        {/* Taille */}
        <div className="row between" style={{ marginTop: 20 }}>
          <span className="eyebrow">Taille</span>
          <button className="tiny row gap-6 muted" onClick={() => notify('Guide des tailles disponible en boutique')}>
            <Ruler size={11} /> Guide
          </button>
        </div>
        <div className="row gap-10" style={{ marginTop: 10, flexWrap: 'wrap' }}>
          {product.sizes.map((s) => (
            <button
              key={s}
              onClick={() => setSize(s)}
              className={`chip ${size === s ? 'chip-gold' : 'chip-dark'}`}
              style={{ minWidth: 46, justifyContent: 'center', padding: '10px 14px' }}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Quantité */}
        <div className="row between" style={{ marginTop: 22 }}>
          <span className="eyebrow">Quantité</span>
          <div
            className="row gap-10"
            style={{ border: '1px solid var(--line-soft)', borderRadius: 999, padding: '8px 14px' }}
          >
            <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Moins">
              <Minus size={14} />
            </button>
            <span style={{ fontSize: 13.5, fontWeight: 800, minWidth: 14, textAlign: 'center' }}>{qty}</span>
            <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))} aria-label="Plus">
              <Plus size={14} />
            </button>
          </div>
        </div>

        {/* CTA */}
        <div style={{ display: 'grid', gap: 10, marginTop: 22 }}>
          <button className="btn btn-gold btn-block" onClick={add}>
            <ShoppingBag size={16} /> Ajouter au panier — {formatPrice(product.price * qty)}
          </button>
          <button className="btn btn-ghost btn-block" onClick={orderWa}>
            Commander sur WhatsApp
          </button>
        </div>

        <div className="row gap-10" style={{ marginTop: 16 }}>
          <div className="card" style={{ flex: 1, padding: 11, borderRadius: 14 }}>
            <Truck size={15} color="var(--or)" />
            <div style={{ fontSize: 10.5, fontWeight: 800, marginTop: 5 }}>Livraison 24h</div>
            <div style={{ fontSize: 9, color: 'var(--gris-2)' }}>Cotonou & environs</div>
          </div>
          <div className="card" style={{ flex: 1, padding: 11, borderRadius: 14 }}>
            <ShieldCheck size={15} color="var(--or)" />
            <div style={{ fontSize: 10.5, fontWeight: 800, marginTop: 5 }}>Échange 7 jours</div>
            <div style={{ fontSize: 9, color: 'var(--gris-2)' }}>Si non porté</div>
          </div>
          <div className="card" style={{ flex: 1, padding: 11, borderRadius: 14 }}>
            <Sparkles size={15} color="var(--or)" />
            <div style={{ fontSize: 10.5, fontWeight: 800, marginTop: 5 }}>Essayage IA</div>
            <div style={{ fontSize: 9, color: 'var(--gris-2)' }}>Sans engagement</div>
          </div>
        </div>

        <div className="hairline" style={{ margin: '22px 0 0' }} />

        {/* Accordéons */}
        {[
          { k: 'desc' as const, t: 'Description' },
          { k: 'avis' as const, t: `Avis (${product.reviews})` },
        ].map(({ k, t }) => (
          <div key={k} style={{ borderBottom: '1px solid var(--line-soft)' }}>
            <button
              className="row between"
              style={{ width: '100%', padding: '16px 0', fontSize: 13.5, fontWeight: 800 }}
              onClick={() => setOpen(open === k ? null : k)}
            >
              {t}
              <Plus
                size={15}
                style={{
                  transform: open === k ? 'rotate(45deg)' : 'none',
                  transition: 'transform .25s',
                  color: 'var(--or)',
                }}
              />
            </button>
            {open === k && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                style={{ overflow: 'hidden' }}
              >
                {k === 'desc' ? (
                  <p className="small muted" style={{ lineHeight: 1.75, paddingBottom: 16, margin: 0 }}>
                    {product.description}
                  </p>
                ) : (
                  <div style={{ paddingBottom: 16, display: 'grid', gap: 12 }}>
                    {[
                      { n: 'Aïcha K.', t: 'Qualité au top, exactement comme sur la photo. Livrée en 24h !', r: 5 },
                      { n: 'Fatou B.', t: 'L’essayage virtuel m’a convaincue. La taille est parfaite.', r: 5 },
                      { n: 'Grâce M.', t: 'Superbe pièce, un vrai bijou dans ma garde-robe.', r: 4 },
                    ].map((av) => (
                      <div key={av.n}>
                        <div className="row gap-6">
                          <div
                            style={{
                              width: 26,
                              height: 26,
                              borderRadius: '50%',
                              background: 'var(--grad-rose)',
                              display: 'grid',
                              placeItems: 'center',
                              fontSize: 10.5,
                              fontWeight: 800,
                              color: '#fff',
                            }}
                          >
                            {av.n[0]}
                          </div>
                          <span style={{ fontSize: 12, fontWeight: 800 }}>{av.n}</span>
                          <span className="row gap-6" style={{ marginLeft: 'auto' }}>
                            {Array.from({ length: av.r }).map((_, i) => (
                              <Star key={i} size={9} fill="var(--or)" color="var(--or)" />
                            ))}
                          </span>
                        </div>
                        <p className="tiny muted" style={{ margin: '5px 0 0 32px', lineHeight: 1.6 }}>
                          {av.t}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </div>
        ))}
      </div>

      {/* Similaires */}
      {similaires.length > 0 && (
        <section style={{ marginTop: 26 }}>
          <div className="px">
            <div className="eyebrow">Complétez le look</div>
            <h2 className="sec-title" style={{ marginTop: 6 }}>
              Vous aimerez aussi
            </h2>
          </div>
          <div className="hscroll" style={{ marginTop: 14, paddingBottom: 6 }}>
            {similaires.map((p, i) => (
              <ProductCard key={p.id} p={p} index={i} width={180} />
            ))}
          </div>
        </section>
      )}
      <div style={{ height: 20 }} />
    </div>
  );
}

import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, X, ShoppingBag, Sparkles } from 'lucide-react';
import { useStore } from '../lib/store';
import { PRODUCTS, formatPrice, SHOP } from '../data/products';

export function CartSheet() {
  const { cartOpen, setCartOpen, cart, setQty, removeLine, subtotal, delivery, total } = useStore();

  const lines = cart
    .map((l) => ({ ...l, product: PRODUCTS.find((p) => p.id === l.productId) }))
    .filter((l) => l.product);

  const freeGap = SHOP.freeDeliveryFrom - subtotal;

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            className="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
          />
          <motion.aside
            className="sheet"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            <div className="grabber" />
            <div className="row between">
              <div>
                <div className="eyebrow">Votre sélection</div>
                <h2 className="sec-title mt-8">Panier</h2>
              </div>
              <button className="icon-btn" onClick={() => setCartOpen(false)} aria-label="Fermer">
                <X size={18} />
              </button>
            </div>

            {lines.length === 0 ? (
              <div className="center" style={{ padding: '44px 0 30px' }}>
                <div
                  style={{
                    width: 74,
                    height: 74,
                    borderRadius: '50%',
                    background: 'rgba(216,176,92,.08)',
                    border: '1px solid var(--line)',
                    display: 'grid',
                    placeItems: 'center',
                    margin: '0 auto 16px',
                  }}
                >
                  <ShoppingBag size={28} color="var(--or)" />
                </div>
                <div className="h-display" style={{ fontSize: 22 }}>
                  Votre panier est vide
                </div>
                <p className="small muted" style={{ marginTop: 6 }}>
                  Laissez-vous inspirer par la collection.
                </p>
                <Link
                  to="/boutique"
                  onClick={() => setCartOpen(false)}
                  className="btn btn-outline-gold mt-16"
                >
                  Découvrir la boutique
                </Link>
              </div>
            ) : (
              <>
                {freeGap > 0 ? (
                  <div
                    className="tiny"
                    style={{
                      marginTop: 14,
                      padding: '10px 12px',
                      borderRadius: 12,
                      background: 'rgba(232,96,143,.09)',
                      border: '1px solid rgba(232,96,143,.22)',
                      color: 'var(--rose-clair)',
                    }}
                  >
                    Plus que <b>{formatPrice(freeGap)}</b> pour la livraison offerte à Cotonou ✦
                  </div>
                ) : (
                  <div
                    className="tiny"
                    style={{
                      marginTop: 14,
                      padding: '10px 12px',
                      borderRadius: 12,
                      background: 'rgba(216,176,92,.09)',
                      border: '1px solid var(--line)',
                      color: 'var(--or-clair)',
                    }}
                  >
                    🎉 Livraison offerte débloquée
                  </div>
                )}

                <div className="mt-16" style={{ display: 'grid', gap: 12 }}>
                  {lines.map((l) => (
                    <div key={l.key} className="row gap-10" style={{ alignItems: 'flex-start' }}>
                      <img
                        src={l.product!.image}
                        alt={l.product!.name}
                        style={{
                          width: 66,
                          height: 80,
                          borderRadius: 12,
                          objectFit: 'cover',
                          border: '1px solid var(--line-soft)',
                        }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="row between">
                          <span style={{ fontSize: 13.5, fontWeight: 700 }}>
                            {l.product!.name}
                          </span>
                          <button onClick={() => removeLine(l.key)} aria-label="Retirer">
                            <Trash2 size={14} color="var(--gris-2)" />
                          </button>
                        </div>
                        <div className="tiny muted" style={{ marginTop: 2 }}>
                          Taille {l.size} · {l.color}
                        </div>
                        <div className="row between" style={{ marginTop: 8 }}>
                          <div
                            className="row gap-10"
                            style={{
                              border: '1px solid var(--line-soft)',
                              borderRadius: 999,
                              padding: '4px 8px',
                            }}
                          >
                            <button onClick={() => setQty(l.key, l.qty - 1)} aria-label="Moins">
                              <Minus size={13} />
                            </button>
                            <span style={{ fontSize: 12.5, fontWeight: 700, minWidth: 12 }}>
                              {l.qty}
                            </span>
                            <button onClick={() => setQty(l.key, l.qty + 1)} aria-label="Plus">
                              <Plus size={13} />
                            </button>
                          </div>
                          <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--or-clair)' }}>
                            {formatPrice(l.product!.price * l.qty)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="hairline" style={{ margin: '18px 0 14px' }} />
                <div className="row between small">
                  <span className="muted">Sous-total</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="row between small" style={{ marginTop: 6 }}>
                  <span className="muted">Livraison</span>
                  <span>{delivery === 0 ? 'Offerte' : formatPrice(delivery)}</span>
                </div>
                <div
                  className="row between"
                  style={{ marginTop: 12, fontSize: 17, fontWeight: 800 }}
                >
                  <span>Total</span>
                  <span className="grad-or-text">{formatPrice(total)}</span>
                </div>

                <Link
                  to="/commande"
                  onClick={() => setCartOpen(false)}
                  className="btn btn-gold btn-block mt-16"
                >
                  Passer commande
                </Link>
                <button
                  onClick={() => setCartOpen(false)}
                  className="btn btn-ghost btn-block"
                  style={{ marginTop: 8 }}
                >
                  <Sparkles size={14} /> Continuer mes essayages
                </button>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

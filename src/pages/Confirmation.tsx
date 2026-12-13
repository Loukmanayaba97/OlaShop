import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Truck, MessageCircle, MapPin, Home, Sparkles } from 'lucide-react';
import { useStore } from '../lib/store';
import { formatPrice, SHOP } from '../data/products';

export default function Confirmation() {
  const { id } = useParams();
  const { orders } = useStore();
  const order = orders.find((o) => o.id === id) ?? orders[0];
  const [confetti, setConfetti] = useState<{ x: number; d: number; c: string; s: number }[]>([]);

  useEffect(() => {
    setConfetti(
      Array.from({ length: 26 }).map(() => ({
        x: Math.random() * 100,
        d: Math.random() * 0.9,
        c: ['#d8b05c', '#f5dc9a', '#e8608f', '#f7a8c4'][Math.floor(Math.random() * 4)],
        s: 4 + Math.random() * 6,
      })),
    );
  }, []);

  if (!order) return null;

  return (
    <div className="app-shell" style={{ padding: '0 18px', position: 'relative', overflow: 'hidden' }}>
      {confetti.map((c, i) => (
        <motion.div
          key={i}
          initial={{ y: -40, opacity: 1, rotate: 0 }}
          animate={{ y: '105vh', opacity: 0, rotate: 360 }}
          transition={{ duration: 2.6 + c.d * 2, delay: c.d, ease: 'easeIn' }}
          style={{
            position: 'absolute',
            left: `${c.x}%`,
            top: 0,
            width: c.s,
            height: c.s * 0.6,
            borderRadius: 2,
            background: c.c,
            zIndex: 0,
            pointerEvents: 'none',
          }}
        />
      ))}

      <div style={{ position: 'relative', zIndex: 1, paddingTop: 'calc(env(safe-area-inset-top,0px) + 44px)' }}>
        <div className="center">
          <motion.div
            initial={{ scale: 0, rotate: -35 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', damping: 14, stiffness: 190 }}
            style={{
              width: 88,
              height: 88,
              borderRadius: '50%',
              margin: '0 auto',
              background: 'var(--grad-or)',
              display: 'grid',
              placeItems: 'center',
              boxShadow: '0 20px 50px -14px rgba(216,176,92,.7)',
            }}
          >
            <Check size={42} color="#241a05" strokeWidth={3} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <div className="eyebrow" style={{ marginTop: 24 }}>
              Commande {order.id}
            </div>
            <h1 className="h-display" style={{ fontSize: 34, margin: '8px 0 0', lineHeight: 1.05 }}>
              Merci, c’est
              <br />
              <span className="grad-or-text" style={{ fontStyle: 'italic' }}>
                confirmé ✦
              </span>
            </h1>
            <p className="small muted" style={{ marginTop: 10, maxWidth: 300, marginInline: 'auto' }}>
              Nous vous appelons au plus vite pour confirmer la livraison. Votre commande est déjà
              entre de bonnes mains.
            </p>
          </motion.div>
        </div>

        {/* Suivi */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card mt-24"
          style={{ padding: 18 }}
        >
          <div className="row between">
            <span className="eyebrow">Suivi</span>
            <span className="chip chip-gold">{order.status}</span>
          </div>

          <div style={{ marginTop: 18, position: 'relative' }}>
            <div
              style={{
                position: 'absolute',
                left: 11,
                top: 8,
                bottom: 14,
                width: 1.5,
                background: 'linear-gradient(180deg, var(--or), rgba(216,176,92,.1))',
              }}
            />
            {[
              { t: 'Commande reçue', d: 'Aujourd’hui', done: true, icon: Check },
              { t: 'En préparation', d: 'Sous 24h', done: true, icon: Sparkles },
              { t: 'En livraison', d: 'Cotonou · 24-48h', done: false, icon: Truck },
              { t: 'Livrée', d: 'À votre porte', done: false, icon: MapPin },
            ].map((s, i) => {
              const Icon = s.icon;
              return (
                <div key={s.t} className="row gap-10" style={{ marginBottom: 18, position: 'relative' }}>
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0,
                      background: s.done ? 'var(--grad-or)' : '#1a1317',
                      border: s.done ? 'none' : '1.5px solid rgba(255,255,255,.12)',
                      color: s.done ? '#241a05' : 'var(--gris-2)',
                    }}
                  >
                    <Icon size={12} strokeWidth={2.6} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 800, color: s.done ? 'var(--ivoire)' : 'var(--gris-2)' }}>
                      {s.t}
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--gris-2)' }}>{s.d}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="hairline" style={{ margin: '6px 0 14px' }} />

          {order.items.map((it, i) => (
            <div key={i} className="row gap-10" style={{ marginBottom: 10 }}>
              <img src={it.image} alt={it.name} style={{ width: 44, height: 54, borderRadius: 9, objectFit: 'cover' }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12.5, fontWeight: 700 }}>{it.name}</div>
                <div className="tiny" style={{ color: 'var(--gris-2)' }}>
                  {it.size} · ×{it.qty}
                </div>
              </div>
            </div>
          ))}
          <div className="row between" style={{ marginTop: 10, fontSize: 15, fontWeight: 800 }}>
            <span>Total</span>
            <span className="grad-or-text">{formatPrice(order.total)}</span>
          </div>
          <div className="tiny muted" style={{ marginTop: 4 }}>
            Paiement : {order.payment}
          </div>
        </motion.div>

        <div style={{ display: 'grid', gap: 10, marginTop: 20 }}>
          <a
            href={`https://wa.me/${SHOP.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-gold btn-block"
          >
            <MessageCircle size={16} /> Contacter la boutique
          </a>
          <Link to="/" className="btn btn-ghost btn-block">
            <Home size={15} /> Retour à l’accueil
          </Link>
        </div>

        <p className="tiny center" style={{ color: 'var(--gris-2)', marginTop: 22, lineHeight: 1.7 }}>
          Une question ? Écrivez-nous au {SHOP.phonePretty}
          <br />
          {SHOP.city}
        </p>
      </div>
      <div style={{ height: 30 }} />
    </div>
  );
}

import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Truck, ShieldCheck, Camera, Crown, Shirt, Layers, ShoppingBag, Footprints, Gem } from 'lucide-react';

const CAT_ICONS = { robes: Shirt, hauts: Layers, sacs: ShoppingBag, chaussures: Footprints, accessoires: Gem } as const;
import { TopBar } from '../components/Chrome';
import { ProductCard } from '../components/ProductCard';
import { CATEGORIES, PRODUCTS, formatPrice, SHOP } from '../data/products';
import { useStore } from '../lib/store';

const fade = (d = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { delay: d, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] as const },
});

export default function Home() {
  const { launchTryOn, user } = useStore();
  const nouveautes = PRODUCTS.slice(0, 6);
  const populaires = PRODUCTS.slice(6, 10);

  return (
    <>
      <TopBar />

      {/* ---------- HERO ---------- */}
      <section style={{ padding: '4px 18px 0' }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
          style={{
            position: 'relative',
            borderRadius: 30,
            overflow: 'hidden',
            border: '1px solid rgba(216,176,92,.22)',
            boxShadow: '0 30px 70px -30px #000, inset 0 1px 0 rgba(255,255,255,.06)',
          }}
        >
          <img
            src="/img/hero.jpg"
            alt="Collection OlaShop"
            style={{
              width: '100%',
              height: 'clamp(420px, 74vw, 520px)',
              objectFit: 'cover',
              objectPosition: 'center 22%',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(7,5,6,.35) 0%, transparent 28%, rgba(7,5,6,.42) 58%, rgba(7,5,6,.97) 100%)',
            }}
          />

          <div style={{ position: 'absolute', top: 14, left: 14 }}>
            <span className="chip chip-gold" style={{ backdropFilter: 'blur(10px)' }}>
              <Crown size={11} /> Collection 2026
            </span>
          </div>

          <div style={{ position: 'absolute', left: 20, right: 20, bottom: 18 }}>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.7 }}
            >
              <div className="eyebrow">Cotonou · Bénin</div>
              <h1
                className="h-display"
                style={{ fontSize: 'clamp(34px,10vw,44px)', margin: '8px 0 0', lineHeight: 1.0 }}
              >
                La mode qui
                <br />
                <span className="grad-or-text" style={{ fontStyle: 'italic' }}>
                  vous couronne.
                </span>
              </h1>
              <p className="small" style={{ color: 'rgba(246,239,228,.76)', margin: '10px 0 16px', maxWidth: 300 }}>
                Vêtements, sacs, chaussures et accessoires choisis un par un. Et essayez chaque pièce sur vous, grâce à l’IA.
              </p>
              <div className="row gap-10">
                <Link to="/boutique" className="btn btn-gold" style={{ flex: 1 }}>
                  Acheter maintenant <ArrowRight size={15} />
                </Link>
                <button
                  onClick={() => launchTryOn(null)}
                  className="btn btn-ghost"
                  style={{ flex: 1 }}
                  aria-label="Miroir magique"
                >
                  <Camera size={15} /> Miroir IA
                </button>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* ---------- Bandeau confiance ---------- */}
      <motion.div
        {...fade(0.1)}
        className="px"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginTop: 16 }}
      >
        {[
          { icon: Truck, t: 'Livraison Cotonou', s: 'Dès 1 500 F' },
          { icon: ShieldCheck, t: 'Paiement sûr', s: 'MoMo & cash' },
          { icon: Sparkles, t: 'Essayage IA', s: 'Sans risque' },
        ].map(({ icon: Icon, t, s }) => (
          <div
            key={t}
            className="card"
            style={{ padding: '11px 9px', textAlign: 'center', borderRadius: 16 }}
          >
            <Icon size={16} color="var(--or)" style={{ margin: '0 auto' }} />
            <div style={{ fontSize: 12, fontWeight: 800, marginTop: 6 }}>{t}</div>
            <div style={{ fontSize: 11, color: 'var(--gris-2)', marginTop: 1 }}>{s}</div>
          </div>
        ))}
      </motion.div>

      {/* ---------- Catégories ---------- */}
      <section style={{ marginTop: 28 }}>
        <div className="row between px">
          <h2 className="sec-title">Explorer</h2>
          <Link to="/boutique" className="tiny row gap-6" style={{ color: 'var(--or)' }}>
            Tout voir <ArrowRight size={12} />
          </Link>
        </div>
        <div className="hscroll" style={{ marginTop: 14, paddingTop: 4, paddingBottom: 8 }}>
          {CATEGORIES.filter((c) => c.id !== 'tout').map((c, i) => (
            <motion.div key={c.id} {...fade(i * 0.05)}>
              <Link
                to={`/boutique?c=${c.id}`}
                style={{
                  display: 'block',
                  width: 104,
                  padding: '16px 12px',
                  borderRadius: 20,
                  background:
                    i % 2 === 0
                      ? 'linear-gradient(165deg, rgba(216,176,92,.14), rgba(20,14,18,.9))'
                      : 'linear-gradient(165deg, rgba(232,96,143,.14), rgba(20,14,18,.9))',
                  border: '1px solid var(--line)',
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    fontSize: 24,
                    color: i % 2 === 0 ? 'var(--or)' : 'var(--rose)',
                    lineHeight: 1,
                    marginBottom: 8,
                  }}
                >
                  {(() => {
                    const Icon = CAT_ICONS[c.id as keyof typeof CAT_ICONS] ?? Sparkles;
                    return <Icon size={22} strokeWidth={1.6} />;
                  })()}
                </div>
                <div style={{ fontSize: 12.5, fontWeight: 800 }}>{c.label}</div>
                <div style={{ fontSize: 11, color: 'var(--gris-2)', marginTop: 2 }}>{c.sub}</div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ---------- Bandeau IA ---------- */}
      <section className="px" style={{ marginTop: 26 }}>
        <motion.div
          {...fade()}
          style={{
            position: 'relative',
            overflow: 'hidden',
            borderRadius: 26,
            padding: '22px 20px',
            background:
              'radial-gradient(120% 140% at 100% 0%, rgba(232,96,143,.28), transparent 55%), linear-gradient(150deg, #1c1116, #0b0809)',
            border: '1px solid rgba(232,96,143,.25)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              right: -34,
              top: -30,
              width: 150,
              height: 150,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(216,176,92,.35), transparent 68%)',
              filter: 'blur(6px)',
            }}
          />
          <span className="chip chip-rose">
            <Sparkles size={11} /> Nouveau
          </span>
          <h3
            className="h-display"
            style={{ fontSize: 26, margin: '12px 0 6px', position: 'relative' }}
          >
            Le Miroir Magique
          </h3>
          <p className="small" style={{ color: 'rgba(246,239,228,.72)', margin: 0, maxWidth: 250 }}>
            Prenez une photo. L’IA vous habille avec la pièce de votre choix, en une trentaine de secondes.
          </p>
          <button onClick={() => launchTryOn(null)} className="btn btn-rose btn-sm" style={{ marginTop: 16 }}>
            Essayer maintenant <ArrowRight size={13} />
          </button>
        </motion.div>
      </section>

      {/* ---------- Nouveautés ---------- */}
      <section style={{ marginTop: 28 }}>
        <div className="row between px">
          <div>
            <div className="eyebrow">Fraîchement arrivé</div>
            <h2 className="sec-title" style={{ marginTop: 6 }}>
              Nouveautés
            </h2>
          </div>
          <Link to="/boutique" className="icon-btn" aria-label="Voir tout">
            <ArrowRight size={16} />
          </Link>
        </div>
        <div className="hscroll" style={{ marginTop: 14, paddingTop: 4, paddingBottom: 8 }}>
          {nouveautes.map((p, i) => (
            <ProductCard key={p.id} p={p} index={i} width={194} />
          ))}
        </div>
      </section>

      {/* ---------- Best-sellers ---------- */}
      <section className="px" style={{ marginTop: 28 }}>
        <div className="row between">
          <div>
            <div className="eyebrow">À découvrir aussi</div>
            <h2 className="sec-title" style={{ marginTop: 6 }}>
              La sélection
            </h2>
          </div>
          <div className="row gap-6 tiny" style={{ color: 'var(--or)' }}>
            {PRODUCTS.length} pièces
          </div>
        </div>
        <div
          style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 14 }}
        >
          {populaires.map((p, i) => (
            <ProductCard key={p.id} p={p} index={i} />
          ))}
        </div>
      </section>

      {/* ---------- Styliste IA ---------- */}
      <section className="px" style={{ marginTop: 26 }}>
        <motion.div
          {...fade()}
          style={{
            position: 'relative',
            overflow: 'hidden',
            borderRadius: 26,
            padding: '22px 20px',
            background:
              'radial-gradient(120% 140% at 0% 0%, rgba(216,176,92,.3), transparent 55%), linear-gradient(150deg, #171113, #0a0808)',
            border: '1px solid var(--line)',
          }}
        >
          <span className="chip chip-gold">
            <Crown size={11} /> Service privé
          </span>
          <h3 className="h-display" style={{ fontSize: 26, margin: '12px 0 6px' }}>
            Styliste Ola, rien que pour vous
          </h3>
          <p className="small" style={{ color: 'rgba(246,239,228,.72)', margin: 0, maxWidth: 260 }}>
            Dites-nous l’occasion, votre budget et votre style : nous composons la tenue parfaite.
          </p>
          <Link to="/styliste" className="btn btn-outline-gold btn-sm" style={{ marginTop: 16 }}>
            Ouvrir le styliste <ArrowRight size={13} />
          </Link>
        </motion.div>
      </section>

      {/* ---------- Contact ---------- */}
      <section className="px" style={{ marginTop: 30, marginBottom: 8 }}>
        <div className="hairline" style={{ marginBottom: 20 }} />
        <div className="center">
          <div
            className="h-display grad-or-text"
            style={{ fontSize: 22, letterSpacing: '0.06em', fontWeight: 600 }}
          >
            OlaShop
          </div>
          <div className="tiny" style={{ color: 'var(--gris-2)', marginTop: 4, letterSpacing: '.16em' }}>
            {SHOP.phonePretty} · {SHOP.city}
          </div>
          <div className="row gap-10" style={{ justifyContent: 'center', marginTop: 14 }}>
            <a
              href={`https://wa.me/${SHOP.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-ghost btn-sm"
            >
              WhatsApp
            </a>
            <a href={`tel:+${SHOP.phone}`} className="btn btn-ghost btn-sm">
              Appeler
            </a>
          </div>
          <p className="tiny" style={{ color: 'var(--gris-2)', marginTop: 22, lineHeight: 1.7 }}>
            {user.name ? `Ravi de vous revoir, ${user.name}. ` : ''}
            Livraison offerte dès {formatPrice(SHOP.freeDeliveryFrom)} d’achat à Cotonou.
            <br />© 2026 OlaShop — Tous droits réservés.
          </p>
        </div>
      </section>
    </>
  );
}

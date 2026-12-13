import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, Sparkles, Send, Wand2, ShoppingBag, RotateCcw } from 'lucide-react';
import { formatPrice, type Product } from '../data/products';
import {
  OCCASIONS,
  QUICK_REPLIES,
  STYLES,
  composeOutfit,
  replySmart,
  type Occasion,
  type Style,
} from '../lib/stylist';
import { useStore } from '../lib/store';

type Msg = { id: number; from: 'ola' | 'me'; text: string; outfit?: Product[]; total?: number };

export default function Stylist() {
  const navigate = useNavigate();
  const { addToCart, notify } = useStore();
  const [occasion, setOccasion] = useState<Occasion | null>('mariage');
  const [budget, setBudget] = useState(45000);
  const [style, setStyle] = useState<Style | null>('glamour');
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      id: 1,
      from: 'ola',
      text: 'Bonsoir Je suis Ola, votre styliste personnelle. Choisissez l’occasion ci-dessus, et je vous compose une tenue sur mesure.',
    },
  ]);
  const [input, setInput] = useState('');
  const [composing, setComposing] = useState(false);

  const push = (m: Omit<Msg, 'id'>) => setMsgs((prev) => [...prev, { ...m, id: Date.now() + Math.random() }]);

  const send = (text: string) => {
    if (!text.trim()) return;
    push({ from: 'me', text });
    setInput('');
    setTimeout(async () => {
      const m = await replySmart(text, { occasion, budget, style });
      push({ from: 'ola', text: m });
    }, 650);
  };

  const compose = () => {
    if (composing) return;
    setComposing(true);
    const r = composeOutfit({ occasion, budget, style });
    setTimeout(() => {
      push({ from: 'ola', text: r.message, outfit: r.outfit, total: r.total });
      setComposing(false);
    }, 1100);
  };

  const addAll = (outfit: Product[]) => {
    outfit.forEach((p) => addToCart(p, p.sizes[Math.min(1, p.sizes.length - 1)], p.colors[0].name));
    notify(`Tenue complète ajoutée (${outfit.length} pièces)`);
  };

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <header className="topbar">
        <div className="row gap-10">
          <button className="icon-btn" onClick={() => navigate(-1)} aria-label="Retour">
            <ChevronLeft size={20} />
          </button>
          <div className="row gap-10">
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                background: 'var(--grad-rose)',
                display: 'grid',
                placeItems: 'center',
                border: '1.5px solid rgba(216,176,92,.5)',
                position: 'relative',
              }}
            >
              <span style={{ fontSize: 15, fontFamily: 'var(--serif, serif)' }}>O</span>
              <i
                style={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  width: 10,
                  height: 10,
                  borderRadius: 10,
                  background: '#4ade80',
                  border: '2px solid var(--noir)',
                }}
              />
            </div>
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 800 }}>Ola — Styliste</div>
              <div style={{ fontSize: 11, color: 'var(--or)', letterSpacing: '.1em', fontWeight: 700 }}>
                EN LIGNE
              </div>
            </div>
          </div>
        </div>
        <button className="icon-btn" onClick={() => setMsgs(msgs.slice(0, 1))} aria-label="Réinitialiser">
          <RotateCcw size={16} />
        </button>
      </header>

      {/* Contexte */}
      <div className="px" style={{ paddingTop: 6 }}>
        <div className="card" style={{ padding: 14, borderRadius: 20 }}>
          <div className="row between">
            <span className="eyebrow">Occasion</span>
            <span className="tiny muted">Budget {formatPrice(budget)}</span>
          </div>
          <div className="hscroll" style={{ marginTop: 10, paddingBottom: 2, margin: '10px -14px 0', paddingInline: 14 }}>
            {OCCASIONS.map((o) => (
              <button
                key={o.id}
                onClick={() => setOccasion(o.id)}
                className={`chip ${occasion === o.id ? 'chip-gold' : 'chip-dark'}`}
                style={{ whiteSpace: 'nowrap' }}
              >
                {o.label}
              </button>
            ))}
          </div>

          <input
            type="range"
            min={10000}
            max={70000}
            step={2500}
            value={budget}
            onChange={(e) => setBudget(+e.target.value)}
            style={{
              width: '100%',
              marginTop: 12,
              accentColor: '#d8b05c',
              background: 'transparent',
              border: 'none',
              padding: 0,
              height: 4,
            }}
          />
          <div className="row gap-6" style={{ marginTop: 10 }}>
            {STYLES.map((s) => (
              <button
                key={s.id}
                onClick={() => setStyle(s.id)}
                className={`chip ${style === s.id ? 'chip-rose' : 'chip-dark'}`}
                style={{ fontSize: 11, flex: 1, justifyContent: 'center' }}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Conversation */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '18px 18px 8px',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        {msgs.map((m) => (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ display: 'flex', justifyContent: m.from === 'me' ? 'flex-end' : 'flex-start' }}
          >
            <div style={{ maxWidth: m.outfit ? '100%' : '82%', width: m.outfit ? '100%' : undefined }}>
              <div
                style={{
                  padding: '12px 15px',
                  borderRadius: 18,
                  borderBottomRightRadius: m.from === 'me' ? 5 : 18,
                  borderBottomLeftRadius: m.from === 'me' ? 18 : 5,
                  fontSize: 13,
                  lineHeight: 1.55,
                  background:
                    m.from === 'me'
                      ? 'var(--grad-or)'
                      : 'linear-gradient(150deg, rgba(34,24,32,.95), rgba(14,10,12,.95))',
                  color: m.from === 'me' ? '#241a05' : 'var(--ivoire)',
                  fontWeight: m.from === 'me' ? 700 : 400,
                  border: m.from === 'me' ? 'none' : '1px solid var(--line)',
                }}
              >
                {m.text}
              </div>

              {m.outfit && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 }}
                  className="card"
                  style={{ marginTop: 10, padding: 12 }}
                >
                  <div className="row between">
                    <span className="eyebrow">La tenue Ola</span>
                    <span className="tiny" style={{ color: 'var(--or-clair)', fontWeight: 800 }}>
                      {formatPrice(m.total ?? 0)}
                    </span>
                  </div>
                  <div className="row gap-10" style={{ marginTop: 12, overflowX: 'auto', paddingBottom: 4 }}>
                    {m.outfit.map((p) => (
                      <Link key={p.id} to={`/produit/${p.id}`} style={{ width: 94, flexShrink: 0 }}>
                        <img
                          src={p.image}
                          alt={p.name}
                          style={{
                            width: '100%',
                            aspectRatio: 1,
                            objectFit: 'cover',
                            borderRadius: 12,
                            border: '1px solid var(--line)',
                          }}
                        />
                        <div
                          style={{
                            fontSize: 12,
                            fontWeight: 700,
                            marginTop: 5,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {p.name}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--or)' }}>{formatPrice(p.price)}</div>
                      </Link>
                    ))}
                  </div>
                  <button
                    className="btn btn-gold btn-block btn-sm"
                    style={{ marginTop: 12 }}
                    onClick={() => addAll(m.outfit!)}
                  >
                    <ShoppingBag size={13} /> Ajouter la tenue complète
                  </button>
                </motion.div>
              )}
            </div>
          </motion.div>
        ))}

        <AnimatePresence>
          {composing && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="row gap-6"
              style={{ padding: '6px 0' }}
            >
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
                  style={{ width: 7, height: 7, borderRadius: 7, background: 'var(--or)' }}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="hscroll" style={{ margin: '6px -18px 0', padding: '0 18px' }}>
          {QUICK_REPLIES.map((q) => (
            <button
              key={q}
              onClick={() => send(q)}
              className="chip chip-dark"
              style={{ whiteSpace: 'nowrap', fontSize: 12 }}
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Composer */}
      <div
        className="glass"
        style={{
          position: 'sticky',
          bottom: 0,
          padding: '12px 18px calc(12px + var(--tabbar) + var(--safe-b))',
          borderTop: '1px solid var(--line)',
        }}
      >
        <button className="btn btn-rose btn-block btn-sm" onClick={compose} style={{ marginBottom: 10 }}>
          <Wand2 size={14} /> {composing ? 'Composition…' : 'Composer ma tenue'}
        </button>
        <div className="row gap-10">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send(input)}
            placeholder="Écrivez à Ola…"
            style={{ borderRadius: 999, flex: 1 }}
          />
          <button
            onClick={() => send(input)}
            className="btn btn-gold"
            style={{ width: 46, height: 46, padding: 0, borderRadius: '50%', flexShrink: 0 }}
            aria-label="Envoyer"
          >
            <Send size={17} />
          </button>
        </div>
        <div className="tiny row gap-6" style={{ color: 'var(--gris-2)', marginTop: 8, justifyContent: 'center' }}>
          <Sparkles size={10} /> Styliste IA — démonstration
        </div>
      </div>
    </div>
  );
}

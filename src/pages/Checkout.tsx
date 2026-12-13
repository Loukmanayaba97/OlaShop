import { cloneElement, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  Smartphone,
  MessageCircle,
  Banknote,
  Check,
  MapPin,
  User,
  Phone,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import { useStore } from '../lib/store';
import { PRODUCTS, formatPrice, SHOP } from '../data/products';
import { IS_LAUNCH } from '../lib/config';
import { ORDERS_WEBHOOK_READY, logOrder } from '../lib/orders';

type Method = 'whatsapp' | 'momo' | 'cash';

const METHODS: { id: Method; label: string; sub: string; icon: typeof Smartphone }[] = [
  { id: 'whatsapp', label: 'WhatsApp', sub: 'Confirmation par message', icon: MessageCircle },
  { id: 'momo', label: 'Mobile Money', sub: 'MTN MoMo · Moov', icon: Smartphone },
  { id: 'cash', label: 'À la livraison', sub: 'Payez en espèces', icon: Banknote },
];

export default function Checkout() {
  const navigate = useNavigate();
  const { cart, subtotal, delivery, total, user, setUser, addOrder, clearCart, notify } = useStore();
  const [method, setMethod] = useState<Method>('whatsapp');
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [city, setCity] = useState(user.city || 'Cotonou');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [momo, setMomo] = useState('');
  const [loading, setLoading] = useState(false);

  const lines = cart
    .map((l) => ({ ...l, product: PRODUCTS.find((p) => p.id === l.productId)! }))
    .filter((l) => l.product);

  if (lines.length === 0) {
    return (
      <div className="page" style={{ padding: '0 18px' }}>
        <div className="row gap-10" style={{ paddingTop: 20 }}>
          <button className="icon-btn" onClick={() => navigate('/boutique')} aria-label="Retour">
            <ChevronLeft size={20} />
          </button>
        </div>
        <div className="center" style={{ padding: '70px 0' }}>
          <div className="h-display" style={{ fontSize: 25 }}>
            Panier vide
          </div>
          <p className="small muted">Ajoutez une pièce pour passer commande.</p>
          <button className="btn btn-gold mt-16" onClick={() => navigate('/boutique')}>
            Voir la boutique
          </button>
        </div>
      </div>
    );
  }

  const valid = name.trim().length > 1 && phone.trim().length >= 8 && city.trim().length > 1;

  const confirm = async () => {
    if (!valid) {
      notify('Complétez votre nom, téléphone et ville');
      return;
    }
    setLoading(true);
    setUser({ name, phone, city });
    await new Promise((r) => setTimeout(r, 1400));

    const order = addOrder({
      total,
      status: 'Confirmée',
      payment: method === 'whatsapp' ? 'WhatsApp' : method === 'momo' ? 'Mobile Money' : 'À la livraison',
      items: lines.map((l) => ({
        name: l.product.name,
        image: l.product.image,
        qty: l.qty,
        size: l.size,
      })),
    });

    const msg =
      `Bonjour OlaShop ✦%0AJe viens de passer la commande ${order.id}.%0A%0A` +
      `*Client* : ${name}%0A*Téléphone* : ${phone}%0A*Ville* : ${city}` +
      (address ? `%0A*Adresse* : ${address}` : '') +
      `%0A%0A*Articles* :%0A` +
      lines.map((l) => `• ${l.product.name} (${l.size}) × ${l.qty} — ${formatPrice(l.product.price * l.qty)}`).join('%0A') +
      `%0A%0A*Sous-total* : ${formatPrice(subtotal)}%0A*Livraison* : ${
        delivery === 0 ? 'Offerte' : formatPrice(delivery)
      }%0A*TOTAL* : ${formatPrice(total)}%0A%0A*Paiement* : ${
        method === 'momo' ? 'Mobile Money' : method === 'cash' ? 'À la livraison' : 'À confirmer'
      }` +
      (note ? `%0A*Note* : ${note}` : '');

    // Journalisation de la commande (gratuite : Google Sheets, si configuré)
    await logOrder({
      order: order.id,
      date: order.date,
      name,
      phone,
      city,
      address,
      note,
      payment: order.payment,
      total,
      items: lines.map((l) => `${l.product.name} (${l.size}) x${l.qty}`),
    });

    clearCart();
    setLoading(false);

    if (method === 'whatsapp' || method === 'cash') {
      window.open(`https://wa.me/${SHOP.whatsapp}?text=${msg}`, '_blank');
    }
    navigate(`/confirmation/${order.id}`);
  };

  return (
    <div className="page" style={{ paddingBottom: 'calc(96px + var(--safe-b))' }}>
      <header className="topbar">
        <button className="icon-btn" onClick={() => navigate(-1)} aria-label="Retour">
          <ChevronLeft size={20} />
        </button>
        <span className="eyebrow">Commande</span>
        <span style={{ width: 42 }} />
      </header>

      <div className="px">
        <h1 className="h-display" style={{ fontSize: 31, margin: '4px 0 0' }}>
          Finaliser votre <span className="grad-or-text" style={{ fontStyle: 'italic' }}>commande</span>
        </h1>

        {/* Récapitulatif */}
        <div className="card mt-24" style={{ padding: 16 }}>
          <div className="eyebrow" style={{ marginBottom: 12 }}>
            Votre sélection
          </div>
          {lines.map((l) => (
            <div key={l.key} className="row gap-10" style={{ marginBottom: 10 }}>
              <img
                src={l.product.image}
                alt={l.product.name}
                style={{ width: 48, height: 58, borderRadius: 10, objectFit: 'cover' }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12.5, fontWeight: 700 }}>{l.product.name}</div>
                <div className="tiny" style={{ color: 'var(--gris-2)' }}>
                  {l.size} · {l.color} · ×{l.qty}
                </div>
              </div>
              <span style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--or-clair)' }}>
                {formatPrice(l.product.price * l.qty)}
              </span>
            </div>
          ))}
        </div>

        {/* Coordonnées */}
        <div className="eyebrow mt-24" style={{ marginBottom: 10 }}>
          Livraison
        </div>
        <div style={{ display: 'grid', gap: 10 }}>
          <Field icon={<User size={15} />}>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nom complet" />
          </Field>
          <Field icon={<Phone size={15} />}>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Téléphone (ex. 97 00 00 00)"
              inputMode="tel"
            />
          </Field>
          <Field icon={<MapPin size={15} />}>
            <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Ville / quartier" />
          </Field>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Adresse précise (rue, repère)"
          />
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Note pour la livraison (optionnel)"
            rows={2}
            style={{ resize: 'none' }}
          />
        </div>

        {/* Paiement */}
        <div className="eyebrow mt-24" style={{ marginBottom: 10 }}>
          Paiement
        </div>
        <div style={{ display: 'grid', gap: 10 }}>
          {METHODS.map((m) => {
            const Icon = m.icon;
            const active = method === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setMethod(m.id)}
                className="row gap-10"
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  borderRadius: 18,
                  textAlign: 'left',
                  background: active
                    ? 'linear-gradient(135deg, rgba(216,176,92,.14), rgba(232,96,143,.08))'
                    : 'rgba(255,255,255,.03)',
                  border: active ? '1px solid rgba(216,176,92,.5)' : '1px solid var(--line-soft)',
                  transition: 'all .2s',
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 11,
                    display: 'grid',
                    placeItems: 'center',
                    background: active ? 'var(--grad-or)' : 'rgba(255,255,255,.05)',
                    color: active ? '#241a05' : 'var(--gris)',
                  }}
                >
                  <Icon size={17} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 800 }}>{m.label}</div>
                  <div className="tiny" style={{ color: 'var(--gris-2)' }}>
                    {m.sub}
                  </div>
                </div>
                <span
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    border: active ? '6px solid var(--or)' : '1.5px solid rgba(255,255,255,.2)',
                  }}
                />
              </button>
            );
          })}
        </div>

        <AnimatePresence>
          {method === 'momo' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{ overflow: 'hidden' }}
            >
              <div
                className="card mt-16"
                style={{
                  padding: 16,
                  background: 'linear-gradient(140deg, rgba(255,204,0,.1), rgba(20,14,18,.94))',
                  borderColor: 'rgba(255,204,0,.25)',
                }}
              >
                <div className="row gap-10">
                  <span
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: 8,
                      background: '#ffcc00',
                      color: '#000',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: 10,
                      fontWeight: 900,
                    }}
                  >
                    MoMo
                  </span>
                  <div className="tiny" style={{ lineHeight: 1.5 }}>
                    Après validation, vous recevrez une demande de paiement sur <b>{phone || 'votre numéro'}</b>.
                    <br />
                    <span style={{ color: 'var(--gris-2)' }}>Démo : aucun débit réel.</span>
                  </div>
                </div>
                <input
                  className="mt-16"
                  value={momo}
                  onChange={(e) => setMomo(e.target.value)}
                  placeholder="Numéro Mobile Money"
                  inputMode="tel"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Totaux */}
        <div className="card mt-24" style={{ padding: 16 }}>
          <div className="row between small">
            <span className="muted">Sous-total</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="row between small" style={{ marginTop: 6 }}>
            <span className="muted">Livraison</span>
            <span>{delivery === 0 ? 'Offerte' : formatPrice(delivery)}</span>
          </div>
          <div className="hairline" style={{ margin: '12px 0' }} />
          <div className="row between" style={{ fontSize: 17, fontWeight: 800 }}>
            <span>Total</span>
            <span className="grad-or-text">{formatPrice(total)}</span>
          </div>
        </div>

        <div className="row gap-6 tiny mt-16" style={{ color: 'var(--gris-2)' }}>
          <ShieldCheck size={13} /> Vos informations servent uniquement à la livraison.
        </div>
        {IS_LAUNCH && (
          <p className="tiny" style={{ color: 'var(--gris-2)', marginTop: 8, lineHeight: 1.6 }}>
            Commande transmise sur WhatsApp
            {ORDERS_WEBHOOK_READY ? ' et enregistrée dans le tableau de la boutique' : ''}. Aucun
            paiement en ligne n’est débité à cette étape.
          </p>
        )}
      </div>

      {/* Barre sticky */}
      <div
        className="glass"
        style={{
          position: 'fixed',
          bottom: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '100%',
          maxWidth: 520,
          padding: '12px 18px calc(12px + var(--safe-b))',
          borderTop: '1px solid var(--line)',
          borderRadius: '24px 24px 0 0',
          zIndex: 60,
        }}
      >
        <button
          className="btn btn-gold btn-block"
          onClick={confirm}
          disabled={loading || !valid}
          style={{ opacity: valid ? 1 : 0.45 }}
        >
          {loading ? (
            <>
              <Loader2 size={16} style={{ animation: 'spin .8s linear infinite' }} /> Traitement…
            </>
          ) : (
            <>
              <Check size={16} /> Confirmer — {formatPrice(total)}
            </>
          )}
        </button>
      </div>
    </div>
  );
}

function Field({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactElement<{ style?: React.CSSProperties }>;
}) {
  return (
    <div
      className="row"
      style={{
        border: '1px solid rgba(255,255,255,.07)',
        borderRadius: 14,
        paddingLeft: 14,
        background: 'rgba(255,255,255,.04)',
      }}
    >
      <span style={{ color: 'var(--gris-2)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
        {icon}
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        {cloneElement(children, {
          style: {
            border: 'none',
            background: 'transparent',
            padding: '14px 12px',
            borderRadius: 14,
          },
        })}
      </div>
    </div>
  );
}

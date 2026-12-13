import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Package,
  Heart,
  MapPin,
  Phone,
  ChevronRight,
  MessageCircle,
  Crown,
  Truck,
  ShieldCheck,
  HelpCircle,
  LogOut,
  Camera,
} from 'lucide-react';
import { TopBar } from '../components/Chrome';
import { formatPrice, SHOP } from '../data/products';
import { useStore } from '../lib/store';

export default function Profile() {
  const { user, setUser, orders, wishlist, notify } = useStore();
  const [editing, setEditing] = useState(!user.name);

  const totalSpent = orders.reduce((n, o) => n + o.total, 0);

  return (
    <div className="page page-tabbar">
      <TopBar title="Profil" />

      <div className="px">
        {/* Carte identité */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
          style={{
            padding: 20,
            borderRadius: 26,
            background:
              'radial-gradient(120% 130% at 100% 0%, rgba(216,176,92,.2), transparent 55%), linear-gradient(160deg,#1a1317,#0b0809)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              right: -30,
              top: -30,
              width: 120,
              height: 120,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(232,96,143,.28), transparent 70%)',
            }}
          />
          <div className="row gap-10" style={{ position: 'relative' }}>
            <div
              style={{
                width: 62,
                height: 62,
                borderRadius: '50%',
                background: 'var(--grad-or)',
                display: 'grid',
                placeItems: 'center',
                fontSize: 22,
                fontWeight: 800,
                color: '#241a05',
                border: '2px solid rgba(7,5,6,.6)',
                flexShrink: 0,
                overflow: 'hidden',
              }}
            >
              {user.tryOnPhoto ? (
                <img src={user.tryOnPhoto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                (user.name?.[0] ?? 'O').toUpperCase()
              )}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="row gap-6">
                <span className="h-display" style={{ fontSize: 23, fontWeight: 600 }}>
                  {user.name || 'Bienvenue ✦'}
                </span>
                {user.name && <Crown size={14} color="var(--or)" />}
              </div>
              <div className="tiny" style={{ color: 'var(--gris-2)', marginTop: 2 }}>
                {user.phone || 'Ajoutez votre numéro'}
              </div>
              <span className="chip chip-gold" style={{ marginTop: 8, fontSize: 9 }}>
                Membre Privilège
              </span>
            </div>
          </div>

          <div className="row between" style={{ marginTop: 18, position: 'relative' }}>
            {[
              { l: 'Commandes', v: orders.length },
              { l: 'Favoris', v: wishlist.length },
              { l: 'Total', v: formatPrice(totalSpent) },
            ].map((s) => (
              <div key={s.l} style={{ textAlign: 'center', flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--or-clair)' }}>{s.v}</div>
                <div style={{ fontSize: 9.5, color: 'var(--gris-2)', letterSpacing: '.08em' }}>{s.l}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Édition */}
        <div className="card mt-16" style={{ padding: 16 }}>
          <div className="row between">
            <span className="eyebrow">Mes informations</span>
            <button
              className="tiny"
              style={{ color: 'var(--or)' }}
              onClick={() => setEditing((v) => !v)}
            >
              {editing ? 'Enregistrer' : 'Modifier'}
            </button>
          </div>
          {editing ? (
            <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
              <input
                value={user.name}
                onChange={(e) => setUser({ name: e.target.value })}
                placeholder="Nom complet"
              />
              <input
                value={user.phone}
                onChange={(e) => setUser({ phone: e.target.value })}
                placeholder="Téléphone"
                inputMode="tel"
              />
              <input
                value={user.city}
                onChange={(e) => setUser({ city: e.target.value })}
                placeholder="Ville"
              />
              <button className="btn btn-gold btn-sm" onClick={() => { setEditing(false); notify('Profil enregistré ✦'); }}>
                Enregistrer
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
              <Row icon={<Phone size={14} />} label="Téléphone" value={user.phone || '—'} />
              <Row icon={<MapPin size={14} />} label="Ville" value={user.city || '—'} />
            </div>
          )}
        </div>

        {/* Accès rapides */}
        <div className="eyebrow mt-24" style={{ marginBottom: 10 }}>
          Mes services
        </div>
        <div style={{ display: 'grid', gap: 8 }}>
          <Link to="/essayage" className="card row between" style={{ padding: 15 }}>
            <div className="row gap-10">
              <IconBox><Camera size={16} /></IconBox>
              <div>
                <div style={{ fontSize: 13, fontWeight: 800 }}>Miroir Magique</div>
                <div style={{ fontSize: 10, color: 'var(--gris-2)' }}>Essayez vos pièces sur photo</div>
              </div>
            </div>
            <ChevronRight size={16} color="var(--gris-2)" />
          </Link>
          <Link to="/styliste" className="card row between" style={{ padding: 15 }}>
            <div className="row gap-10">
              <IconBox><Sparkles size={16} /></IconBox>
              <div>
                <div style={{ fontSize: 13, fontWeight: 800 }}>Styliste Ola</div>
                <div style={{ fontSize: 10, color: 'var(--gris-2)' }}>Une tenue composée pour vous</div>
              </div>
            </div>
            <ChevronRight size={16} color="var(--gris-2)" />
          </Link>
          <Link to="/favoris" className="card row between" style={{ padding: 15 }}>
            <div className="row gap-10">
              <IconBox><Heart size={16} /></IconBox>
              <div>
                <div style={{ fontSize: 13, fontWeight: 800 }}>Mes favoris</div>
                <div style={{ fontSize: 10, color: 'var(--gris-2)' }}>{wishlist.length} pièces en attente</div>
              </div>
            </div>
            <ChevronRight size={16} color="var(--gris-2)" />
          </Link>
        </div>

        {/* Commandes */}
        <div className="row between mt-24" style={{ marginBottom: 10 }}>
          <span className="eyebrow">Mes commandes</span>
          <span className="tiny muted">{orders.length}</span>
        </div>
        <div style={{ display: 'grid', gap: 10 }}>
          {orders.map((o) => (
            <div key={o.id} className="card" style={{ padding: 14 }}>
              <div className="row between">
                <div>
                  <div style={{ fontSize: 12, fontWeight: 800 }}>{o.id}</div>
                  <div className="tiny" style={{ color: 'var(--gris-2)' }}>
                    {new Date(o.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long' })} ·{' '}
                    {o.payment}
                  </div>
                </div>
                <span
                  className={`chip ${
                    o.status === 'Livrée' ? 'chip-dark' : o.status === 'En livraison' ? 'chip-rose' : 'chip-gold'
                  }`}
                  style={{ fontSize: 9 }}
                >
                  {o.status}
                </span>
              </div>
              <div className="row gap-10" style={{ marginTop: 12 }}>
                {o.items.map((it, i) => (
                  <img
                    key={i}
                    src={it.image}
                    alt={it.name}
                    style={{ width: 40, height: 48, borderRadius: 8, objectFit: 'cover' }}
                  />
                ))}
                <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--or-clair)' }}>
                    {formatPrice(o.total)}
                  </div>
                  <div style={{ fontSize: 9.5, color: 'var(--gris-2)' }}>
                    {o.items.reduce((n, i) => n + i.qty, 0)} article(s)
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Avantages */}
        <div className="eyebrow mt-24" style={{ marginBottom: 10 }}>
          Avantages membre
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {[
            { icon: Truck, t: 'Livraison offerte', s: `Dès ${formatPrice(SHOP.freeDeliveryFrom)}` },
            { icon: ShieldCheck, t: 'Échange 7 jours', s: 'Sans condition' },
            { icon: Crown, t: 'Ventes privées', s: 'Accès anticipé' },
            { icon: HelpCircle, t: 'Conseil dédié', s: 'Sur WhatsApp' },
          ].map(({ icon: Icon, t, s }) => (
            <div key={t} className="card" style={{ padding: 14 }}>
              <Icon size={16} color="var(--or)" />
              <div style={{ fontSize: 12, fontWeight: 800, marginTop: 8 }}>{t}</div>
              <div style={{ fontSize: 10, color: 'var(--gris-2)' }}>{s}</div>
            </div>
          ))}
        </div>

        {/* Contact */}
        <div className="card mt-24" style={{ padding: 16 }}>
          <div className="eyebrow" style={{ marginBottom: 12 }}>
            La boutique
          </div>
          <div style={{ display: 'grid', gap: 12 }}>
            <a href={`https://wa.me/${SHOP.whatsapp}`} target="_blank" rel="noreferrer" className="row between">
              <span className="row gap-10 small">
                <MessageCircle size={15} color="var(--or)" /> WhatsApp
              </span>
              <span className="tiny muted">{SHOP.phonePretty}</span>
            </a>
            <a href={`tel:+${SHOP.phone}`} className="row between">
              <span className="row gap-10 small">
                <Phone size={15} color="var(--or)" /> Téléphone
              </span>
              <span className="tiny muted">{SHOP.phonePretty}</span>
            </a>
            <div className="row between">
              <span className="row gap-10 small">
                <Camera size={15} color="var(--or)" /> Instagram
              </span>
              <span className="tiny muted">{SHOP.instagram}</span>
            </div>
            <div className="row between">
              <span className="row gap-10 small">
                <MapPin size={15} color="var(--or)" /> Boutique
              </span>
              <span className="tiny muted">{SHOP.city}</span>
            </div>
          </div>
        </div>

        <div className="center" style={{ marginTop: 26 }}>
          <img
            src="/logo.png"
            alt="OlaShop"
            style={{
              width: 84,
              height: 84,
              borderRadius: '50%',
              objectFit: 'cover',
              margin: '0 auto',
              border: '1px solid var(--line)',
              opacity: 0.9,
            }}
          />
          <div className="h-display grad-or-text" style={{ fontSize: 20, marginTop: 10, fontWeight: 600 }}>
            OlaShop
          </div>
          <p className="tiny" style={{ color: 'var(--gris-2)', marginTop: 4 }}>
            La mode qui vous couronne · Cotonou
          </p>
          <button
            className="tiny row gap-6"
            style={{ color: 'var(--gris-2)', margin: '14px auto 0' }}
            onClick={() => {
              localStorage.clear();
              location.reload();
            }}
          >
            <LogOut size={11} /> Réinitialiser la démo
          </button>
        </div>
      </div>
      <div style={{ height: 24 }} />
    </div>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="row between">
      <span className="row gap-10 small muted">
        <span style={{ color: 'var(--or)' }}>{icon}</span>
        {label}
      </span>
      <span className="small" style={{ fontWeight: 700 }}>
        {value}
      </span>
    </div>
  );
}

function IconBox({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
        width: 36,
        height: 36,
        borderRadius: 11,
        display: 'grid',
        placeItems: 'center',
        background: 'rgba(216,176,92,.1)',
        border: '1px solid var(--line)',
        color: 'var(--or)',
        flexShrink: 0,
      }}
    >
      {children}
    </span>
  );
}

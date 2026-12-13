import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Camera,
  Upload,
  Sparkles,
  Download,
  RotateCcw,
  Share2,
  Check,
  Sunrise,
  Contrast,
  ScanFace,
  Wand2,
  Info,
  Wifi,
} from 'lucide-react';
import { TopBar } from '../components/Chrome';
import { PRODUCTS, formatPrice, type Product } from '../data/products';
import { useStore } from '../lib/store';
import {
  DEFAULT_SETTINGS,
  TRYON_STEPS,
  drawAiResult,
  fileToDataUrl,
  generateAiTryOn,
  prepareAnchors,
  renderTryOn,
  type TryOnMode,
  type TryOnSettings,
} from '../lib/tryon';
import type { BodyAnchors } from '../lib/vision';
import { FEATURES } from '../lib/config';

const USE_AI = FEATURES.tryOn.provider !== 'local';
const AI_STEPS = [
  'Envoi de votre photo…',
  'Lecture de la pièce…',
  'Habillage en cours…',
  'Ajustement des plis et de la lumière…',
  'Derniers détails…',
];

export default function TryOn() {
  const { tryOnProduct, openTryOn, user, setUser, addToCart, notify } = useStore();
  const [photo, setPhoto] = useState<string | null>(user.tryOnPhoto ?? null);
  const [product, setProduct] = useState<Product | null>(
    tryOnProduct?.tryOn ? tryOnProduct : (PRODUCTS.find((p) => p.tryOn) ?? null),
  );
  const [settings, setSettings] = useState<TryOnSettings>(DEFAULT_SETTINGS);
  const [phase, setPhase] = useState<'setup' | 'working' | 'done'>('setup');
  const [step, setStep] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const camRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [anchors, setAnchors] = useState<BodyAnchors | null>(null);
  const [detecting, setDetecting] = useState(false);
  const [mode, setMode] = useState<TryOnMode>('corps');
  const [consent, setConsent] = useState(false);
  const [aiResult, setAiResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const steps = USE_AI ? AI_STEPS : TRYON_STEPS;

  useEffect(() => {
    if (tryOnProduct?.tryOn) setProduct(tryOnProduct);
  }, [tryOnProduct]);

  // Si une photo est déjà en mémoire (retour sur la page), on récupère les ancres
  useEffect(() => {
    if (USE_AI || !photo || anchors || detecting) return;
    let alive = true;
    setDetecting(true);
    prepareAnchors(photo)
      .then((a) => alive && setAnchors(a))
      .finally(() => alive && setDetecting(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photo]);

  // rendu live pendant l'ajustement
  useEffect(() => {
    if (!photo || phase !== 'done' || USE_AI) return;
    let cancelled = false;
    const draw = async () => {
      if (!canvasRef.current) return;
      await renderTryOn(canvasRef.current, photo, product, settings, { anchors });
      if (cancelled) return;
    };
    draw();
    return () => {
      cancelled = true;
    };
  }, [photo, product, settings, phase, anchors]);

  // résultat IA dessiné dans le canvas (affichage, téléchargement, partage)
  useEffect(() => {
    if (USE_AI && phase === 'done' && aiResult && canvasRef.current) drawAiResult(canvasRef.current, aiResult);
  }, [aiResult, phase]);

  const handleFile = async (f?: File) => {
    if (!f) return;
    if (f.size > 12 * 1024 * 1024) {
      notify('Photo trop lourde (max 12 Mo)');
      return;
    }
    const url = await fileToDataUrl(f);
    setPhoto(url);
    setUser({ tryOnPhoto: url });
    setAiResult(null);
    setError(null);
    setPhase('setup');
    setSettings(DEFAULT_SETTINGS);
    if (USE_AI) return;
    // détection de silhouette locale (aperçu hors ligne)
    setDetecting(true);
    try {
      const a = await prepareAnchors(url);
      setAnchors(a);
    } finally {
      setDetecting(false);
    }
  };

  const generate = async () => {
    if (!photo) {
      notify('Ajoutez d’abord une photo');
      return;
    }
    if (USE_AI) {
      if (!product) return;
      if (!consent) {
        notify('Cochez l’accord d’envoi de la photo');
        return;
      }
      setError(null);
      setPhase('working');
      setStep(0);
      // les étapes avancent pendant l'attente réelle (20 à 60 s)
      let i = 0;
      const timer = setInterval(() => {
        i = Math.min(i + 1, AI_STEPS.length - 1);
        setStep(i);
      }, 6000);
      try {
        setAiResult(await generateAiTryOn(photo, product.id, mode));
        setPhase('done');
      } catch (e) {
        setError(e instanceof Error ? e.message : 'La génération a échoué.');
        setPhase('setup');
      } finally {
        clearInterval(timer);
      }
      return;
    }
    setPhase('working');
    setStep(0);
    for (let i = 0; i < TRYON_STEPS.length; i++) {
      setStep(i);
      await new Promise((r) => setTimeout(r, 520));
    }
    setPhase('done');
  };

  const download = async () => {
    if (!canvasRef.current) return;
    setBusy(true);
    const a = document.createElement('a');
    a.href = canvasRef.current.toDataURL('image/jpeg', 0.92);
    a.download = `olashop-essayage-${product?.id ?? 'look'}.jpg`;
    a.click();
    setBusy(false);
    notify('Look enregistré');
  };

  const share = async () => {
    if (!canvasRef.current) return;
    try {
      const blob: Blob | null = await new Promise((res) =>
        canvasRef.current!.toBlob((b) => res(b), 'image/jpeg', 0.9),
      );
      if (!blob) return;
      const file = new File([blob], 'olashop-look.jpg', { type: 'image/jpeg' });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'Mon look OlaShop',
          text: `J’ai essayé « ${product?.name} » sur OlaShop`,
        });
      } else {
        notify('Partage non disponible sur cet appareil');
      }
    } catch {
      /* annulé */
    }
  };

  const addLook = () => {
    if (!product) return;
    addToCart(product, product.sizes[0], product.colors[0].name);
    notify(`${product.name} ajouté au panier`);
  };

  return (
    <>
      <TopBar title="Miroir Magique" right={<span className="chip chip-rose" style={{ fontSize: 11 }}>IA</span>} />

      <div className="px">
        <div className="row between" style={{ alignItems: 'flex-start' }}>
          <div>
            <div className="eyebrow">Essayage virtuel</div>
            <h1 className="h-display" style={{ fontSize: 32, margin: '6px 0 0', lineHeight: 1.05 }}>
              Le <span className="grad-rose-text" style={{ fontStyle: 'italic' }}>Miroir</span>
              <br />
              Magique
            </h1>
          </div>
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 18,
              background: 'linear-gradient(150deg,rgba(232,96,143,.22),rgba(216,176,92,.12))',
              border: '1px solid rgba(232,96,143,.3)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Wand2 size={22} color="var(--rose-clair)" />
          </div>
        </div>
        <p className="small muted" style={{ marginTop: 8 }}>
          Choisissez une pièce, ajoutez votre photo, et voyez le résultat en quelques secondes.
        </p>
      </div>

      {/* ---------- Étape 1 : la pièce ---------- */}
      <section style={{ marginTop: 20 }}>
        <div className="row between px">
          <span className="eyebrow">1 · La pièce</span>
          {product && (
            <span className="tiny" style={{ color: 'var(--or-clair)', fontWeight: 800 }}>
              {formatPrice(product.price)}
            </span>
          )}
        </div>
        <div className="hscroll" style={{ marginTop: 10, paddingBottom: 6 }}>
          {PRODUCTS.filter((p) => p.tryOn).map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setProduct(p);
                openTryOn(p);
                setAiResult(null);
                setError(null);
                setPhase('setup');
              }}
              style={{
                width: 92,
                borderRadius: 16,
                overflow: 'hidden',
                position: 'relative',
                border:
                  product?.id === p.id
                    ? '2px solid var(--or)'
                    : '1px solid rgba(255,255,255,.08)',
                boxShadow: product?.id === p.id ? '0 0 0 4px rgba(216,176,92,.14)' : 'none',
                transition: 'all .22s',
              }}
            >
              <img
                src={p.image}
                alt={p.name}
                style={{ width: '100%', aspectRatio: '1', objectFit: 'cover' }}
              />
              {product?.id === p.id && (
                <span
                  style={{
                    position: 'absolute',
                    top: 5,
                    right: 5,
                    width: 18,
                    height: 18,
                    borderRadius: '50%',
                    background: 'var(--grad-or)',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <Check size={11} color="#241a05" strokeWidth={3} />
                </span>
              )}
              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  padding: '12px 5px 5px',
                  fontSize: 11,
                  fontWeight: 700,
                  textAlign: 'center',
                  background: 'linear-gradient(180deg,transparent,rgba(7,5,6,.95))',
                  color: '#fff',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {p.name}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* ---------- Étape 2 : photo ---------- */}
      <section className="px" style={{ marginTop: 22 }}>
        <span className="eyebrow">2 · Votre photo</span>

        {USE_AI && (
          <div className="row gap-6" style={{ marginTop: 10 }} role="radiogroup" aria-label="Type de photo">
            {([
              { v: 'corps', l: 'Photo en pied' },
              { v: 'visage', l: 'Selfie (visage)' },
            ] as const).map((m) => (
              <button
                key={m.v}
                role="radio"
                aria-checked={mode === m.v}
                className={`chip ${mode === m.v ? 'chip-gold' : 'chip-dark'}`}
                style={{ flex: 1, justifyContent: 'center', padding: '11px 12px', fontSize: 12 }}
                onClick={() => {
                  setMode(m.v);
                  setAiResult(null);
                  setError(null);
                  setPhase('setup');
                }}
              >
                {m.l}
              </button>
            ))}
          </div>
        )}

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        <input
          ref={camRef}
          type="file"
          accept="image/*"
          capture="user"
          hidden
          onChange={(e) => handleFile(e.target.files?.[0])}
        />

        {!photo ? (
          <div
            className="card"
            style={{
              marginTop: 10,
              padding: '26px 18px',
              textAlign: 'center',
              borderStyle: 'dashed',
              borderColor: 'rgba(216,176,92,.3)',
            }}
          >
            <div
              style={{
                width: 58,
                height: 58,
                borderRadius: '50%',
                margin: '0 auto 12px',
                background: 'rgba(216,176,92,.1)',
                border: '1px solid var(--line)',
                display: 'grid',
                placeItems: 'center',
                animation: 'floaty 4s ease-in-out infinite',
              }}
            >
              <ScanFace size={26} color="var(--or)" />
            </div>
            <div style={{ fontSize: 14.5, fontWeight: 800 }}>Ajoutez votre portrait</div>
            <p className="tiny muted" style={{ marginTop: 4, lineHeight: 1.6 }}>
              {USE_AI && mode === 'visage'
                ? 'Visage de face, bien éclairé, sans lunettes de soleil.'
                : 'Debout, de face, des épaules aux genoux au moins, sur fond uni si possible.'}
              <br />
              {USE_AI
                ? 'Votre photo sert uniquement à créer votre essayage.'
                : 'Vos photos restent sur votre téléphone.'}
            </p>
            <div className="row gap-10" style={{ marginTop: 16 }}>
              <button className="btn btn-gold btn-sm" style={{ flex: 1 }} onClick={() => camRef.current?.click()}>
                <Camera size={15} /> Prendre
              </button>
              <button className="btn btn-ghost btn-sm" style={{ flex: 1 }} onClick={() => fileRef.current?.click()}>
                <Upload size={15} /> Galerie
              </button>
            </div>
          </div>
        ) : (
          <div className="row gap-10" style={{ marginTop: 10 }}>
            <img
              src={photo}
              alt="Votre photo"
              style={{
                width: 78,
                height: 98,
                objectFit: 'cover',
                borderRadius: 14,
                border: '1px solid var(--line)',
              }}
            />
            <div style={{ flex: 1 }}>
              <div className="row gap-6" style={{ fontSize: 13, fontWeight: 800 }}>
                <Check size={14} color="var(--or)" /> Photo prête
              </div>
              <div className="tiny muted" style={{ marginTop: 3 }}>
                {detecting
                  ? 'Analyse de la silhouette…'
                  : anchors?.source === 'pose'
                    ? 'Silhouette détectée · épaules & hanches ✓'
                    : anchors
                      ? 'Silhouette estimée ✓'
                      : 'Traitée localement sur votre appareil'}
              </div>
              <div className="row gap-6" style={{ marginTop: 8 }}>
                <button className="chip chip-dark" onClick={() => camRef.current?.click()}>
                  <Camera size={11} /> Reprendre
                </button>
                <button className="chip chip-dark" onClick={() => fileRef.current?.click()}>
                  <Upload size={11} /> Changer
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ---------- Le miroir ---------- */}
      <section className="px" style={{ marginTop: 20 }}>
        <div
          style={{
            position: 'relative',
            borderRadius: 26,
            padding: 8,
            background:
              'linear-gradient(150deg, rgba(248,231,176,.5), rgba(216,176,92,.14) 40%, rgba(232,96,143,.3))',
            boxShadow: '0 24px 60px -28px #000',
          }}
        >
          <div
            style={{
              position: 'relative',
              borderRadius: 20,
              overflow: 'hidden',
              background: '#0b0809',
              aspectRatio: USE_AI ? '3 / 4' : '1',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <canvas
              ref={canvasRef}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: phase === 'done' ? 'block' : 'none',
              }}
            />

            {phase !== 'done' && (
              <div className="center" style={{ padding: 24 }}>
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: '50%',
                    margin: '0 auto 14px',
                    display: 'grid',
                    placeItems: 'center',
                    background: 'radial-gradient(circle at 30% 25%, rgba(248,231,176,.3), rgba(232,96,143,.2))',
                    border: '1px solid rgba(216,176,92,.35)',
                    animation: phase === 'setup' ? 'floaty 4s ease-in-out infinite' : 'pulseGold 1.8s infinite',
                  }}
                >
                  {phase === 'working' ? (
                    <div
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: '50%',
                        border: '2px solid rgba(248,231,176,.25)',
                        borderTopColor: 'var(--or-clair)',
                        animation: 'spin 0.8s linear infinite',
                      }}
                    />
                  ) : (
                    <Sparkles size={26} color="var(--or-clair)" />
                  )}
                </div>

                {phase === 'setup' ? (
                  <>
                    <div className="h-display" style={{ fontSize: 21 }}>
                      Prêt pour le grand frisson ?
                    </div>
                    <p className="tiny muted" style={{ marginTop: 4 }}>
                      {photo ? 'Lancez la magie.' : 'Ajoutez votre photo pour commencer.'}
                    </p>
                  </>
                ) : (
                  <>
                    <div className="h-display" style={{ fontSize: 19 }}>
                      {steps[step]}
                    </div>
                    {USE_AI && (
                      <p className="tiny muted" style={{ marginTop: 6 }}>
                        Environ 30 secondes
                      </p>
                    )}
                    <div
                      style={{
                        height: 3,
                        borderRadius: 3,
                        background: 'rgba(255,255,255,.1)',
                        marginTop: 14,
                        overflow: 'hidden',
                        width: 170,
                        marginInline: 'auto',
                      }}
                    >
                      <motion.div
                        animate={{ width: `${((step + 1) / steps.length) * 100}%` }}
                        transition={{ duration: 0.45 }}
                        style={{ height: '100%', background: 'var(--grad-or)' }}
                      />
                    </div>
                  </>
                )}
              </div>
            )}

            {phase === 'done' && (
              <div
                style={{
                  position: 'absolute',
                  top: 10,
                  left: 10,
                  display: 'flex',
                  gap: 6,
                }}
              >
                <span className="chip chip-gold" style={{ backdropFilter: 'blur(10px)' }}>
                  <Sparkles size={10} /> {USE_AI ? 'Image générée par IA' : 'Aperçu'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        {error && (
          <p role="alert" className="small" style={{ marginTop: 14, color: 'var(--rose-clair)', fontWeight: 700 }}>
            {error}
          </p>
        )}

        {USE_AI && phase !== 'done' && (
          <label className="row gap-10 small" style={{ marginTop: 14, alignItems: 'flex-start', lineHeight: 1.5 }}>
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              style={{ width: 20, height: 20, padding: 0, flexShrink: 0, accentColor: '#d8b05c' }}
            />
            <span className="muted">
              J’accepte que ma photo soit envoyée à notre prestataire d’IA pour créer l’essayage. OlaShop ne la
              conserve pas.
            </span>
          </label>
        )}

        {phase !== 'done' ? (
          <button
            className="btn btn-gold btn-block mt-16"
            onClick={generate}
            disabled={!photo || phase === 'working' || (USE_AI && !consent)}
            style={{ opacity: !photo || (USE_AI && !consent) ? 0.45 : 1 }}
          >
            <Sparkles size={16} /> {phase === 'working' ? 'Génération…' : 'Générer mon look'}
          </button>
        ) : (
          <div className="mt-16" style={{ display: 'grid', gap: 10 }}>
            <div className="row gap-10">
              <button className="btn btn-gold" style={{ flex: 1.4 }} onClick={addLook}>
                <Check size={15} /> Ajouter — {product && formatPrice(product.price)}
              </button>
              <button className="btn btn-ghost" onClick={download} disabled={busy} aria-label="Télécharger">
                <Download size={16} />
              </button>
              <button className="btn btn-ghost" onClick={share} aria-label="Partager">
                <Share2 size={16} />
              </button>
            </div>

            {USE_AI && (
              <button className="btn btn-outline-gold btn-block btn-sm" onClick={generate}>
                <Sparkles size={14} /> Générer une autre version
              </button>
            )}

            {/* Ajustements (aperçu hors ligne uniquement) */}
            {!USE_AI && (
            <div className="card" style={{ padding: 16, borderRadius: 20, marginTop: 4 }}>
              <div className="row between">
                <span className="eyebrow">Ajuster le rendu</span>
                <button
                  className="tiny row gap-6"
                  style={{ color: 'var(--gris)' }}
                  onClick={() => setSettings(DEFAULT_SETTINGS)}
                >
                  <RotateCcw size={11} /> Réinitialiser
                </button>
              </div>

              <Slider
                icon={<Contrast size={13} />}
                label="Taille de la pièce"
                value={settings.scale}
                min={0.5}
                max={1.7}
                step={0.01}
                onChange={(v) => setSettings((s) => ({ ...s, scale: v }))}
              />
              <Slider
                icon={<ScanFace size={13} />}
                label="Position verticale"
                value={settings.y}
                min={-0.35}
                max={0.35}
                step={0.005}
                onChange={(v) => setSettings((s) => ({ ...s, y: v }))}
              />
              <Slider
                icon={<RotateCcw size={13} />}
                label="Inclinaison"
                value={settings.rotate}
                min={-20}
                max={20}
                step={1}
                onChange={(v) => setSettings((s) => ({ ...s, rotate: v }))}
                fmt={(v) => `${v.toFixed(0)}°`}
              />
              <Slider
                icon={<Sunrise size={13} />}
                label="Lumière dorée"
                value={settings.light}
                min={0}
                max={1}
                step={0.01}
                onChange={(v) => setSettings((s) => ({ ...s, light: v }))}
              />
              <Slider
                icon={<Sparkles size={13} />}
                label="Intensité de fusion"
                value={settings.opacity}
                min={0.4}
                max={1}
                step={0.01}
                onChange={(v) => setSettings((s) => ({ ...s, opacity: v }))}
              />

              <div className="row between" style={{ marginTop: 12 }}>
                <span className="tiny muted">Mode de fusion</span>
                <div className="row gap-6">
                  {[
                    { v: 'multiply', l: 'Naturel' },
                    { v: 'overlay', l: 'Contraste' },
                    { v: 'screen', l: 'Lumineux' },
                  ].map((m) => (
                    <button
                      key={m.v}
                      className={`chip ${settings.blend === m.v ? 'chip-gold' : 'chip-dark'}`}
                      style={{ fontSize: 11 }}
                      onClick={() =>
                        setSettings((s) => ({ ...s, blend: m.v as GlobalCompositeOperation }))
                      }
                    >
                      {m.l}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            )}

            <button
              className="btn btn-ghost btn-block btn-sm"
              onClick={() => {
                setPhase('setup');
              }}
            >
              <Camera size={14} /> Recommencer avec une autre pièce
            </button>
          </div>
        )}

        <div
          className="row gap-6 tiny"
          style={{ marginTop: 14, color: 'var(--gris-2)', alignItems: 'flex-start', lineHeight: 1.55 }}
        >
          <Info size={13} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>
            {USE_AI
              ? 'L’image est créée par IA à partir de votre photo et de celle de la pièce : c’est une simulation, le rendu réel peut varier.'
              : 'Aperçu simplifié calculé sur votre téléphone : aucune photo n’est envoyée.'}
          </span>
        </div>
      </section>
      <div style={{ height: 20 }} />
    </>
  );
}

function Slider({
  icon,
  label,
  value,
  min,
  max,
  step,
  onChange,
  fmt,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  fmt?: (v: number) => string;
}) {
  return (
    <div style={{ marginTop: 14 }}>
      <div className="row between tiny" style={{ marginBottom: 6 }}>
        <span className="row gap-6 muted">
          {icon} {label}
        </span>
        <span style={{ fontWeight: 700, color: 'var(--or-clair)' }}>
          {fmt ? fmt(value) : Math.round((value - min) / (max - min) * 100) + '%'}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
        style={{
          width: '100%',
          accentColor: '#d8b05c',
          background: 'transparent',
          border: 'none',
          padding: 0,
          height: 4,
        }}
      />
    </div>
  );
}

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";

/* =========================================================================
   INSTITUT 100% BEAUTÉ — Bourgoin-Jallieu
   Refonte complète : plateforme multipage React + Tailwind
   Résout : tarifs en PDF -> tarifs interactifs / réservation Planity (commission)
   -> réservation native / boutique sur sous-domaine séparé -> boutique intégrée
   ========================================================================= */

/* -------------------------------- DONNÉES -------------------------------- */

const BRAND = {
  name: "Institut 100% Beauté",
  city: "Bourgoin-Jallieu",
  tagline: "Le soin, sans compromis.",
  phone: "04 74 XX XX XX",
  email: "contact@institut-beaute-spa.com",
  addressShort: "Bourgoin-Jallieu · Isère (38300)",
  hours: [
    { day: "Lundi", hours: "Fermé", closed: true },
    { day: "Mardi", hours: "9h30 – 19h00", closed: false },
    { day: "Mercredi", hours: "9h30 – 19h00", closed: false },
    { day: "Jeudi", hours: "9h30 – 19h00", closed: false },
    { day: "Vendredi", hours: "9h30 – 19h00", closed: false },
    { day: "Samedi", hours: "9h00 – 17h00", closed: false },
    { day: "Dimanche", hours: "Fermé", closed: true },
  ],
};

const CATEGORIES = [
  { id: "visage", label: "Soins du visage", icon: "bi-droplet", blurb: "Hydratation, éclat et anti-âge sur-mesure." },
  { id: "corps", label: "Soins du corps", icon: "bi-flower1", blurb: "Modelages et rituels enveloppants." },
  { id: "silhouette", label: "Silhouette & minceur", icon: "bi-lightning-charge", blurb: "LPG, drainage, palper-rouler." },
  { id: "epilation", label: "Épilation", icon: "bi-scissors", blurb: "Cire et lumière pulsée, toutes zones." },
  { id: "mains-pieds", label: "Mains & pieds", icon: "bi-gem", blurb: "Manucure, semi-permanent, pédicure spa." },
  { id: "regard", label: "Regard", icon: "bi-stars", blurb: "Cils, sourcils, rehaussement." },
];

const SERVICES = [
  { id: "v1", cat: "visage", name: "Soin hydratant signature", desc: "Hydratation profonde, tous types de peau.", duration: 60, price: 62 },
  { id: "v2", cat: "visage", name: "Soin anti-âge global", desc: "Fermeté, éclat, relissage des traits.", duration: 75, price: 85 },
  { id: "v3", cat: "visage", name: "Soin purifiant peau mixte à grasse", desc: "Nettoyage en profondeur, pores resserrés.", duration: 50, price: 55 },
  { id: "v4", cat: "visage", name: "Éclat express", desc: "Coup de peps avant un événement.", duration: 30, price: 38 },
  { id: "c1", cat: "corps", name: "Modelage relaxant aux huiles chaudes", desc: "Détente profonde, tout le corps.", duration: 60, price: 68 },
  { id: "c2", cat: "corps", name: "Modelage aux pierres chaudes", desc: "Chaleur enveloppante, tensions dénouées.", duration: 75, price: 82 },
  { id: "c3", cat: "corps", name: "Gommage corps sensoriel", desc: "Peau douce, grains fins, parfum au choix.", duration: 45, price: 48 },
  { id: "c4", cat: "corps", name: "Enveloppement détox", desc: "Argile ou algue, effet drainant.", duration: 50, price: 58 },
  { id: "s1", cat: "silhouette", name: "Séance LPG ventre plat", desc: "Technologie endermologie ciblée.", duration: 35, price: 45 },
  { id: "s2", cat: "silhouette", name: "Palper-rouler cuisses / hanches", desc: "Action anti-capitons manuelle.", duration: 45, price: 52 },
  { id: "s3", cat: "silhouette", name: "Drainage lymphatique manuel", desc: "Jambes légères, circulation relancée.", duration: 50, price: 60 },
  { id: "s4", cat: "silhouette", name: "Forfait minceur — 5 séances LPG", desc: "Cure complète, zone au choix.", duration: 175, price: 195, forfait: true },
  { id: "e1", cat: "epilation", name: "Demi-jambes", desc: "Cire tiède, peau nette.", duration: 25, price: 22 },
  { id: "e2", cat: "epilation", name: "Jambes complètes", desc: "Cire tiède, jusqu'en haut de cuisse.", duration: 40, price: 34 },
  { id: "e3", cat: "epilation", name: "Maillot classique", desc: "Précision et douceur.", duration: 15, price: 18 },
  { id: "e4", cat: "epilation", name: "Forfait lumière pulsée — 6 séances", desc: "Zone au choix, résultat longue durée.", duration: 30, price: 210, forfait: true },
  { id: "m1", cat: "mains-pieds", name: "Manucure classique", desc: "Limage, cuticules, pose de vernis.", duration: 40, price: 32 },
  { id: "m2", cat: "mains-pieds", name: "Pose vernis semi-permanent", desc: "Tenue jusqu'à 3 semaines.", duration: 50, price: 40 },
  { id: "m3", cat: "mains-pieds", name: "Pédicure spa complète", desc: "Bain, gommage, soin, pose.", duration: 55, price: 45 },
  { id: "m4", cat: "mains-pieds", name: "Beauté des mains express", desc: "Entretien rapide entre deux rendez-vous.", duration: 25, price: 24 },
  { id: "r1", cat: "regard", name: "Teinture cils", desc: "Regard intensifié, sans mascara.", duration: 20, price: 20 },
  { id: "r2", cat: "regard", name: "Teinture + restructuration sourcils", desc: "Regard redessiné.", duration: 25, price: 24 },
  { id: "r3", cat: "regard", name: "Rehaussement de cils", desc: "Effet naturel, tenue 6 à 8 semaines.", duration: 60, price: 55 },
  { id: "r4", cat: "regard", name: "Pack regard complet", desc: "Cils + sourcils + restructuration.", duration: 40, price: 38 },
];

const PRODUCTS = [
  { id: "p1", cat: "Soin visage", name: "Sérum Éclat Vitamine C", desc: "Teint lumineux, taches atténuées.", price: 42, icon: "bi-droplet-fill" },
  { id: "p2", cat: "Soin visage", name: "Crème Hydratante Jour", desc: "Confort longue durée, texture légère.", price: 38, icon: "bi-droplet-half" },
  { id: "p3", cat: "Soin visage", name: "Baume Nuit Réparateur", desc: "Régénération pendant le sommeil.", price: 45, icon: "bi-moon-stars-fill" },
  { id: "p4", cat: "Soin corps", name: "Huile Sèche Fleur d'Oranger", desc: "Nourrit sans laisser de film gras.", price: 28, icon: "bi-flower2" },
  { id: "p5", cat: "Soin corps", name: "Gommage Sucre & Karité", desc: "Peau douce dès la première utilisation.", price: 24, icon: "bi-stars" },
  { id: "p6", cat: "Compléments", name: "Complexe Minceur Draine & Tonifie", desc: "Complément au forfait LPG.", price: 32, icon: "bi-lightning-charge-fill" },
  { id: "p7", cat: "Coffrets", name: "Coffret Rituel Détente", desc: "3 produits phares, à offrir ou s'offrir.", price: 68, icon: "bi-gift-fill" },
  { id: "p8", cat: "Onglerie", name: "Vernis Semi-Permanent — Nude", desc: "Teinte signature de l'institut.", price: 16, icon: "bi-gem" },
];

const TESTIMONIALS = [
  { name: "Camille R.", text: "Réservé en 2 minutes un mardi soir, sans avoir à appeler. Le rituel visage était exactement ce qu'il me fallait.", rating: 5 },
  { name: "Sophie D.", text: "Enfin un institut où je vois le prix de chaque soin sans télécharger un PDF introuvable sur mon téléphone.", rating: 5 },
  { name: "Nadia L.", text: "La boutique en ligne connectée à mes rendez-vous, c'est le détail qui change tout. Je recommande à toutes mes collègues.", rating: 5 },
];

const TEAM = [
  { role: "Responsable soins visage & corps", initials: "SV", note: "Diplômée CAP + BP esthétique, spécialisation soins anti-âge." },
  { role: "Spécialiste minceur & LPG", initials: "SM", note: "Certifiée sur les protocoles d'endermologie." },
  { role: "Prothésiste ongulaire", initials: "PO", note: "Manucure, pédicure et poses longue tenue." },
  { role: "Esthéticienne polyvalente", initials: "EP", note: "Épilation, regard et soins express." },
];

const ICON_BADGES = {
  commission: "bi-patch-check-fill",
  securite: "bi-shield-check",
  note: "bi-star-fill",
};

/* ------------------------------- UTILITAIRES ------------------------------ */

const euro = (n) => `${n} €`;

function formatDuration(min) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h}h${String(m).padStart(2, "0")}` : `${h}h`;
}

const WEEKDAYS = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
const MONTHS = ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];

function buildUpcomingDays(count = 14) {
  const days = [];
  const today = new Date();
  for (let i = 1; days.length < count && i < 40; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const dow = d.getDay();
    const closed = dow === 0 || dow === 1; // Dimanche + Lundi
    days.push({
      date: d,
      key: d.toISOString().slice(0, 10),
      label: WEEKDAYS[dow],
      num: d.getDate(),
      month: MONTHS[d.getMonth()],
      closed,
    });
  }
  return days;
}

const TIME_SLOTS = ["09:30", "10:15", "11:00", "11:45", "13:30", "14:15", "15:00", "15:45", "16:30", "17:15", "18:00"];

function isSlotTaken(dayKey, slotIndex) {
  let hash = 0;
  const str = dayKey + slotIndex;
  for (let i = 0; i < str.length; i++) hash = (hash * 31 + str.charCodeAt(i)) % 97;
  return hash % 5 === 0;
}

function useMonthEndCountdown() {
  const [left, setLeft] = useState(() => computeLeft());
  function computeLeft() {
    const now = new Date();
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0);
    const diff = Math.max(0, end.getTime() - now.getTime());
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    return { days, hours, mins };
  }
  useEffect(() => {
    const t = setInterval(() => setLeft(computeLeft()), 60000);
    return () => clearInterval(t);
  }, []);
  return left;
}

/* --------------------------- SCROLL REVEAL WRAPPER ------------------------- */

function Reveal({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={`reveal ${visible ? "reveal-visible" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* --------------------------------- COMPTEUR -------------------------------- */

function StatCounter({ to, suffix = "", label, decimals = 0 }) {
  const ref = useRef(null);
  const [value, setValue] = useState(0);
  const started = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !started.current) {
            started.current = true;
            const duration = 1400;
            const startTime = performance.now();
            function tick(now) {
              const progress = Math.min(1, (now - startTime) / duration);
              const eased = 1 - Math.pow(1 - progress, 3);
              setValue(to * eased);
              if (progress < 1) requestAnimationFrame(tick);
              else setValue(to);
            }
            requestAnimationFrame(tick);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [to]);
  return (
    <div ref={ref} className="text-center">
      <div className="font-display text-4xl md:text-5xl font-semibold ib-text-gold">
        {value.toFixed(decimals)}
        {suffix}
      </div>
      <div className="mt-2 text-sm ib-text-cream-70">{label}</div>
    </div>
  );
}

/* ----------------------------------- ICONS --------------------------------- */

function Icon({ name, className = "" }) {
  return <i className={`bi ${name} ${className}`} aria-hidden="true"></i>;
}

/* ==================================== APP =================================== */

export default function App() {
  const [page, setPage] = useState("accueil");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [cart, setCart] = useState([]); // {id, qty}
  const [cartOpen, setCartOpen] = useState(false);
  const [ritual, setRitual] = useState([]); // service ids

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const goTo = useCallback((p) => {
    setPage(p);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const addToCart = useCallback((id) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === id);
      if (existing) return prev.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { id, qty: 1 }];
    });
    setCartOpen(true);
  }, []);

  const changeQty = useCallback((id, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  }, []);

  const removeFromCart = useCallback((id) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cart.reduce((s, i) => {
    const p = PRODUCTS.find((p) => p.id === i.id);
    return s + (p ? p.price * i.qty : 0);
  }, 0);

  const toggleRitual = useCallback((id) => {
    setRitual((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const ritualServices = SERVICES.filter((s) => ritual.includes(s.id));
  const ritualTotalPrice = ritualServices.reduce((s, i) => s + i.price, 0);
  const ritualTotalDuration = ritualServices.reduce((s, i) => s + i.duration, 0);

  const navLinks = [
    { id: "accueil", label: "Accueil" },
    { id: "tarifs", label: "Soins & tarifs" },
    { id: "reservation", label: "Réservation" },
    { id: "boutique", label: "Boutique" },
    { id: "institut", label: "L'institut" },
    { id: "contact", label: "Contact" },
  ];

  return (
    <div className="ib-root min-h-screen font-body ib-bg-cream" style={{ ["--dummy"]: 0 }}>
      <GlobalStyle />

      {/* ----------------------------- HEADER ----------------------------- */}
      <header className={`sticky top-0 z-40 ib-header ${scrolled ? "ib-header-scrolled" : ""}`}>
        <div className="max-w-7xl mx-auto px-5 md:px-8 flex items-center justify-between h-20">
          <button onClick={() => goTo("accueil")} className="flex items-center gap-3 group" aria-label="Retour à l'accueil">
            <span className="ib-logo-badge">
              <Icon name="bi-gem" />
            </span>
            <span className="flex flex-col items-start leading-tight">
              <span className="font-display text-xl md:text-2xl font-semibold ib-text-plum">{BRAND.name}</span>
              <span className="hidden md:block text-xs tracking-widest uppercase ib-text-rose">{BRAND.city}</span>
            </span>
          </button>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Navigation principale">
            {navLinks.map((l) => (
              <button
                key={l.id}
                onClick={() => goTo(l.id)}
                className={`nav-link ${page === l.id ? "nav-link-active" : ""}`}
              >
                {l.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 md:gap-3">
            <button
              onClick={() => goTo("panier")}
              className="relative w-11 h-11 rounded-full flex items-center justify-center ib-icon-btn"
              aria-label={`Ouvrir le panier (${cartCount} article${cartCount > 1 ? "s" : ""})`}
            >
              <Icon name="bi-cart3" className="text-lg" />
              {cartCount > 0 && <span className="ib-cart-badge">{cartCount}</span>}
            </button>
            <button onClick={() => goTo("reservation")} className="btn-primary hidden sm:inline-flex">
              Réserver
              <Icon name="bi-arrow-right" className="ml-2" />
            </button>
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden w-11 h-11 rounded-full flex items-center justify-center ib-icon-btn"
              aria-label="Ouvrir le menu"
              aria-expanded={mobileMenuOpen}
            >
              <Icon name={mobileMenuOpen ? "bi-x-lg" : "bi-list"} className="text-xl" />
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden ib-mobile-menu">
            <div className="max-w-7xl mx-auto px-5 py-4 flex flex-col gap-1">
              {navLinks.map((l) => (
                <button
                  key={l.id}
                  onClick={() => goTo(l.id)}
                  className={`text-left px-4 py-3 rounded-xl font-medium ${page === l.id ? "ib-bg-rose-light ib-text-rose-dark" : "ib-text-plum"}`}
                >
                  {l.label}
                </button>
              ))}
              <button onClick={() => goTo("reservation")} className="btn-primary mt-2 justify-center">
                Réserver un soin
                <Icon name="bi-arrow-right" className="ml-2" />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* ----------------------------- PAGES ----------------------------- */}
      <main>
        {page === "accueil" && (
          <PageAccueil goTo={goTo} ritual={ritual} toggleRitual={toggleRitual} ritualTotalPrice={ritualTotalPrice} ritualTotalDuration={ritualTotalDuration} addToCart={addToCart} />
        )}
        {page === "tarifs" && (
          <PageTarifs goTo={goTo} ritual={ritual} toggleRitual={toggleRitual} ritualServices={ritualServices} ritualTotalPrice={ritualTotalPrice} ritualTotalDuration={ritualTotalDuration} setRitual={setRitual} />
        )}
        {page === "reservation" && (
          <PageReservation ritualServices={ritualServices} ritual={ritual} toggleRitual={toggleRitual} ritualTotalDuration={ritualTotalDuration} ritualTotalPrice={ritualTotalPrice} goTo={goTo} setRitual={setRitual} />
        )}
        {page === "panier" && <PagePanier goTo={goTo} cart={cart} changeQty={changeQty} removeFromCart={removeFromCart} cartTotal={cartTotal} />}
        {page === "boutique" && <PageBoutique addToCart={addToCart} cart={cart} />}
        {page === "institut" && <PageInstitut goTo={goTo} />}
        {page === "contact" && <PageContact />}
      </main>

      {/* ----------------------------- FOOTER ----------------------------- */}
      <Footer goTo={goTo} />

      {/* --------------------------- CART DRAWER --------------------------- */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        changeQty={changeQty}
        removeFromCart={removeFromCart}
        cartTotal={cartTotal}
        goTo={goTo}
      />
    </div>
  );
}

/* ================================ HEADER PARTS =============================== */

function Footer({ goTo }) {
  return (
    <footer className="ib-bg-plum-dark ib-text-cream mt-24">
      <div className="max-w-7xl mx-auto px-5 md:px-8 py-16 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <span className="ib-logo-badge">
              <Icon name="bi-gem" />
            </span>
            <span className="font-display text-xl font-semibold">{BRAND.name}</span>
          </div>
          <p className="text-sm ib-text-cream-70 leading-relaxed max-w-xs">
            Institut de beauté à {BRAND.city}. Soins du visage, du corps, silhouette, épilation, mains et regard — pensés pour durer.
          </p>
          <div className="flex gap-3 mt-5">
            <a href="#" className="social-icon" aria-label="Instagram"><Icon name="bi-instagram" /></a>
            <a href="#" className="social-icon" aria-label="Facebook"><Icon name="bi-facebook" /></a>
            <a href="#" className="social-icon" aria-label="WhatsApp"><Icon name="bi-whatsapp" /></a>
          </div>
        </div>

        <div>
          <h4 className="font-display text-sm uppercase tracking-widest ib-text-gold mb-4">Navigation</h4>
          <ul className="space-y-2 text-sm">
            {[
              ["accueil", "Accueil"],
              ["tarifs", "Soins & tarifs"],
              ["reservation", "Réservation"],
              ["boutique", "Boutique"],
              ["institut", "L'institut"],
              ["contact", "Contact"],
            ].map(([id, label]) => (
              <li key={id}>
                <button onClick={() => goTo(id)} className="footer-link">{label}</button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm uppercase tracking-widest ib-text-gold mb-4">Horaires</h4>
          <ul className="space-y-1.5 text-sm ib-text-cream-70">
            {BRAND.hours.map((h) => (
              <li key={h.day} className="flex justify-between gap-4">
                <span>{h.day}</span>
                <span className={h.closed ? "opacity-60" : ""}>{h.hours}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm uppercase tracking-widest ib-text-gold mb-4">Contact</h4>
          <ul className="space-y-2.5 text-sm ib-text-cream-70">
            <li className="flex items-center gap-2"><Icon name="bi-geo-alt" /> {BRAND.addressShort}</li>
            <li className="flex items-center gap-2"><Icon name="bi-telephone" /> {BRAND.phone}</li>
            <li className="flex items-center gap-2"><Icon name="bi-envelope" /> {BRAND.email}</li>
          </ul>
          <button onClick={() => goTo("reservation")} className="btn-outline-cream mt-5">
            Prendre rendez-vous
          </button>
        </div>
      </div>
      <div className="border-t ib-border-cream-15">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-5 flex flex-col items-center justify-center text-center gap-2 text-xs ib-text-cream-50">
          <span>© {new Date().getFullYear()} {BRAND.name} — Tous droits réservés.</span>
        </div>
      </div>
    </footer>
  );
}

function CartDrawer({ open, onClose, cart, changeQty, removeFromCart, cartTotal, goTo }) {
  return (
    <>
      <div className={`ib-overlay ${open ? "ib-overlay-visible" : ""}`} onClick={onClose} />
      <aside className={`ib-drawer ${open ? "ib-drawer-open" : ""}`} aria-hidden={!open}>
        <div className="flex items-center justify-between px-6 py-5 border-b ib-border-rose-15">
          <h3 className="font-display text-lg font-semibold ib-text-plum">Votre panier</h3>
          <button onClick={onClose} className="w-9 h-9 rounded-full ib-icon-btn flex items-center justify-center" aria-label="Fermer le panier">
            <Icon name="bi-x-lg" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="text-center py-16">
              <Icon name="bi-cart3" className="text-4xl ib-text-rose block mb-3" />
              <p className="text-sm ib-text-plum-70">Votre panier est vide pour le moment.</p>
            </div>
          ) : (
            <ul className="space-y-5">
              {cart.map((item) => {
                const p = PRODUCTS.find((p) => p.id === item.id);
                if (!p) return null;
                return (
                  <li key={item.id} className="flex gap-4 items-center">
                    <div className="ib-product-thumb-sm">
                      <Icon name={p.icon} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold ib-text-plum truncate">{p.name}</p>
                      <p className="text-xs ib-text-plum-50">{euro(p.price)}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <button onClick={() => changeQty(item.id, -1)} className="qty-btn" aria-label="Diminuer la quantité"><Icon name="bi-dash-lg" /></button>
                        <span className="text-sm w-5 text-center">{item.qty}</span>
                        <button onClick={() => changeQty(item.id, 1)} className="qty-btn" aria-label="Augmenter la quantité"><Icon name="bi-plus-lg" /></button>
                        <button onClick={() => removeFromCart(item.id)} className="ml-auto text-xs ib-text-rose hover:underline" aria-label="Retirer l'article">
                          <Icon name="bi-trash3" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        {cart.length > 0 && (
          <div className="px-6 py-5 border-t ib-border-rose-15">
            <div className="flex justify-between text-sm mb-1">
              <span className="ib-text-plum-70">Sous-total</span>
              <span className="font-semibold ib-text-plum">{euro(cartTotal)}</span>
            </div>
            <p className="text-xs ib-text-plum-50 mb-4">Livraison ou retrait en institut calculé à l'étape suivante.</p>
            <button onClick={() => { onClose(); goTo("boutique"); }} className="btn-primary w-full justify-center">
              Voir le panier & commander
            </button>
          </div>
        )}
      </aside>
    </>
  );
}

/* ================================ PAGE ACCUEIL ================================ */

function PageAccueil({ goTo, ritual, toggleRitual, ritualTotalPrice, ritualTotalDuration, addToCart }) {
  const countdown = useMonthEndCountdown();
  const featured = SERVICES.filter((s) => ["v1", "c1", "s1", "m2"].includes(s.id));

  return (
    <div>
      {/* Bandeau offre */}
      <div className="ib-promo-bar">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs md:text-sm">
          <Icon name="bi-hourglass-split" />
          <span className="font-medium">Offre du mois : −15 % sur le forfait LPG</span>
          <span className="ib-text-gold font-semibold">
            se termine dans {countdown.days}j {countdown.hours}h {countdown.mins}min
          </span>
        </div>
      </div>

      {/* HERO */}
      <section className="max-w-7xl mx-auto px-5 md:px-8 pt-14 md:pt-20 pb-16 grid lg:grid-cols-2 gap-14 items-center">
        <Reveal>
          <p className="eyebrow">Institut de beauté — {BRAND.city}</p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold ib-text-plum leading-[1.05] mt-4">
            Le soin, <span className="ib-text-rose italic">sans compromis.</span>
          </h1>
          <p className="mt-6 text-lg ib-text-plum-70 max-w-lg leading-relaxed">
            Visage, corps, silhouette, épilation, mains et regard : réservez en ligne en temps réel,
            sans commission cachée et sans jongler entre trois sites différents.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <button onClick={() => goTo("reservation")} className="btn-primary">
              Réserver un soin <Icon name="bi-arrow-right" className="ml-2" />
            </button>
            <button onClick={() => goTo("tarifs")} className="btn-outline">
              Découvrir les tarifs
            </button>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm ib-text-plum-70">
            <span className="flex items-center gap-2"><Icon name={ICON_BADGES.commission} className="ib-text-rose" /> Réservation sans commission</span>
            <span className="flex items-center gap-2"><Icon name={ICON_BADGES.securite} className="ib-text-rose" /> Paiement sécurisé</span>
            <span className="flex items-center gap-2"><Icon name={ICON_BADGES.note} className="ib-text-rose" /> 4.8/5 avis clientes</span>
          </div>
        </Reveal>

        <Reveal delay={150}>
          <div className="ib-hero-card">
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-display text-xl font-semibold ib-text-plum">Composez votre rituel</h3>
              <Icon name="bi-magic" className="ib-text-gold text-xl" />
            </div>
            <p className="text-sm ib-text-plum-50 mb-5">Sélectionnez, le prix se met à jour instantanément.</p>
            <div className="space-y-2.5">
              {featured.map((s) => {
                const active = ritual.includes(s.id);
                return (
                  <button
                    key={s.id}
                    onClick={() => toggleRitual(s.id)}
                    className={`ritual-chip ${active ? "ritual-chip-active" : ""}`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="ritual-chip-check">
                        {active && <Icon name="bi-check2" />}
                      </span>
                      <span className="text-left">
                        <span className="block text-sm font-medium">{s.name}</span>
                        <span className="block text-xs opacity-70">{formatDuration(s.duration)}</span>
                      </span>
                    </span>
                    <span className="font-semibold text-sm">{euro(s.price)}</span>
                  </button>
                );
              })}
            </div>
            <div className="ib-hero-total">
              <div>
                <p className="text-xs uppercase tracking-wide opacity-70">Total estimé</p>
                <p className="font-display text-2xl font-semibold">{euro(ritualTotalPrice)}</p>
              </div>
              <div className="text-right">
                <p className="text-xs uppercase tracking-wide opacity-70">Durée</p>
                <p className="font-semibold">{ritualTotalDuration ? formatDuration(ritualTotalDuration) : "—"}</p>
              </div>
            </div>
            <button onClick={() => goTo("tarifs")} className="btn-outline-rose w-full justify-center mt-4">
              Voir tous les soins <Icon name="bi-chevron-right" className="ml-1" />
            </button>
          </div>
        </Reveal>
      </section>

      {/* STATS */}
      <section className="ib-bg-plum py-16">
        <div className="max-w-6xl mx-auto px-5 grid grid-cols-2 md:grid-cols-4 gap-8">
          <StatCounter to={10} suffix="+" label="ans d'expertise" />
          <StatCounter to={3200} suffix="+" label="clientes accompagnées" />
          <StatCounter to={24} label="soins réservables en ligne" />
          <StatCounter to={4.8} decimals={1} label="note moyenne / 5" />
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="max-w-7xl mx-auto px-5 md:px-8 py-20">
        <Reveal>
          <p className="eyebrow text-center">Nos univers de soin</p>
          <h2 className="font-display text-3xl md:text-4xl font-semibold ib-text-plum text-center mt-3">
            Six façons de prendre soin de vous
          </h2>
        </Reveal>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
          {CATEGORIES.map((c, i) => {
            const cheapest = Math.min(...SERVICES.filter((s) => s.cat === c.id).map((s) => s.price));
            return (
              <Reveal key={c.id} delay={i * 70}>
                <button onClick={() => goTo("tarifs")} className="category-card group w-full text-left">
                  <span className="ib-icon-badge-lg">
                    <Icon name={c.icon} />
                  </span>
                  <h3 className="font-display text-lg font-semibold ib-text-plum mt-4">{c.label}</h3>
                  <p className="text-sm ib-text-plum-60 mt-1.5 leading-relaxed">{c.blurb}</p>
                  <p className="text-sm font-semibold ib-text-rose mt-4">à partir de {euro(cheapest)}</p>
                  <span className="category-card-arrow">
                    <Icon name="bi-arrow-right" />
                  </span>
                </button>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* POURQUOI */}
      <section className="ib-bg-rose-light py-20">
        <div className="max-w-6xl mx-auto px-5">
          <Reveal>
            <p className="eyebrow text-center">La différence 100% Beauté</p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold ib-text-plum text-center mt-3">
              Pourquoi réserver directement ici
            </h2>
          </Reveal>
          <div className="grid md:grid-cols-3 gap-8 mt-12">
            {[
              { icon: "bi-cash-coin", title: "Zéro commission", text: "Contrairement aux plateformes tierces, chaque réservation reste 100 % chez nous — nos tarifs restent justes." },
              { icon: "bi-calendar-check", title: "Créneaux en temps réel", text: "L'agenda affiché est celui de l'institut, minute par minute, pas une estimation." },
              { icon: "bi-bell", title: "Rappel automatique", text: "Un rappel avant votre venue, pour ne plus jamais manquer un rendez-vous." },
            ].map((f, i) => (
              <Reveal key={f.title} delay={i * 100}>
                <div className="feature-card">
                  <span className="ib-icon-badge-lg ib-icon-badge-white">
                    <Icon name={f.icon} />
                  </span>
                  <h3 className="font-display text-lg font-semibold ib-text-plum mt-4">{f.title}</h3>
                  <p className="text-sm ib-text-plum-60 mt-2 leading-relaxed">{f.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-5 md:px-8 py-20">
        <Reveal>
          <p className="eyebrow text-center">Elles témoignent</p>
          <h2 className="font-display text-3xl md:text-4xl font-semibold ib-text-plum text-center mt-3">Ce qu'en disent nos clientes</h2>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-6 mt-12">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.name} delay={i * 100}>
              <div className="testimonial-card">
                <Icon name="bi-chat-quote-fill" className="ib-text-rose text-2xl" />
                <p className="text-sm ib-text-plum-70 leading-relaxed mt-3">{t.text}</p>
                <div className="flex items-center justify-between mt-5">
                  <span className="text-sm font-semibold ib-text-plum">{t.name}</span>
                  <span className="flex gap-0.5 ib-text-gold text-xs">
                    {Array.from({ length: t.rating }).map((_, j) => <Icon key={j} name="bi-star-fill" />)}
                  </span>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* BOUTIQUE TEASER */}
      <section className="ib-bg-plum-dark py-20">
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="eyebrow-light">La boutique</p>
                <h2 className="font-display text-3xl md:text-4xl font-semibold text-white mt-3">
                  Prolongez vos soins à la maison
                </h2>
              </div>
              <button onClick={() => goTo("boutique")} className="btn-outline-cream self-start md:self-auto">
                Découvrir la boutique <Icon name="bi-arrow-right" className="ml-2" />
              </button>
            </div>
          </Reveal>
          <div className="grid sm:grid-cols-3 gap-6 mt-10">
            {PRODUCTS.slice(0, 3).map((p, i) => (
              <Reveal key={p.id} delay={i * 90}>
                <div className="product-card-dark">
                  <div className="ib-product-thumb">
                    <Icon name={p.icon} />
                  </div>
                  <h3 className="font-display text-base font-semibold text-white mt-4">{p.name}</h3>
                  <p className="text-xs text-white/60 mt-1">{p.desc}</p>
                  <div className="flex items-center justify-between mt-4">
                    <span className="font-semibold text-white">{euro(p.price)}</span>
                    <button onClick={() => addToCart(p.id)} className="btn-mini-gold" aria-label={`Ajouter ${p.name} au panier`}>
                      <Icon name="bi-cart-plus" />
                    </button>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="cta-band py-20">
        <div className="max-w-4xl mx-auto px-5 text-center">
          <Reveal>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-white">
              Prête à vous offrir ce moment ?
            </h2>
            <p className="text-white/80 mt-4 max-w-xl mx-auto">
              Choisissez votre soin, votre créneau, en moins de deux minutes — sans appel, sans attente.
            </p>
            <button onClick={() => goTo("reservation")} className="btn-gold mt-8">
              Réserver maintenant <Icon name="bi-arrow-right" className="ml-2" />
            </button>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

/* ================================ PAGE TARIFS ================================ */

function PageTarifs({ goTo, ritual, toggleRitual, ritualServices, ritualTotalPrice, ritualTotalDuration, setRitual }) {
  const [activeCat, setActiveCat] = useState(CATEGORIES[0].id);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);

  return (
    <div className="max-w-7xl mx-auto px-5 md:px-8 py-14 md:py-20">
      <Reveal>
        <p className="eyebrow">Soins & tarifs</p>
        <h1 className="font-display text-3xl md:text-5xl font-semibold ib-text-plum mt-3 max-w-2xl">
          Tous nos tarifs, en un coup d'œil.
        </h1>
        <p className="text-lg ib-text-plum-70 mt-4 max-w-2xl">
          Plus besoin de télécharger un PDF pour comparer nos prix. Cochez les soins qui vous intéressent :
          le total se calcule tout seul, et vous réservez en un clic.
        </p>
      </Reveal>

      <div className="grid lg:grid-cols-[1fr_340px] gap-10 mt-12">
        <div>
          {/* Onglets catégories */}
          <div className="flex flex-wrap gap-2 mb-8">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveCat(c.id)}
                className={`tab-btn ${activeCat === c.id ? "tab-btn-active" : ""}`}
              >
                <Icon name={c.icon} className="mr-2" />
                {c.label}
              </button>
            ))}
          </div>

          {CATEGORIES.filter((c) => c.id === activeCat).map((c) => (
            <div key={c.id}>
              <h2 className="font-display text-2xl font-semibold ib-text-plum mb-1">{c.label}</h2>
              <p className="text-sm ib-text-plum-50 mb-6">{c.blurb}</p>
              <div className="space-y-3">
                {SERVICES.filter((s) => s.cat === c.id).map((s) => {
                  const active = ritual.includes(s.id);
                  return (
                    <div key={s.id} className={`service-row ${active ? "service-row-active" : ""}`}>
                      <div className="flex items-start gap-4 min-w-0">
                        <button
                          onClick={() => toggleRitual(s.id)}
                          className={`service-check ${active ? "service-check-active" : ""}`}
                          aria-pressed={active}
                          aria-label={active ? `Retirer ${s.name} du rituel` : `Ajouter ${s.name} au rituel`}
                        >
                          {active && <Icon name="bi-check2" />}
                        </button>
                        <div className="min-w-0">
                          <p className="font-semibold ib-text-plum">
                            {s.name} {s.forfait && <span className="badge-gold">Forfait</span>}
                          </p>
                          <p className="text-sm ib-text-plum-50 mt-0.5">{s.desc}</p>
                          <p className="text-xs ib-text-plum-40 mt-1 flex items-center gap-1">
                            <Icon name="bi-clock" /> {formatDuration(s.duration)}
                          </p>
                        </div>
                      </div>
                      <span className="font-display text-lg font-semibold ib-text-plum shrink-0 ml-4">{euro(s.price)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Résumé sticky desktop */}
        <aside className="hidden lg:block">
          <div className="sticky top-28">
            <RitualSummary ritualServices={ritualServices} ritualTotalPrice={ritualTotalPrice} ritualTotalDuration={ritualTotalDuration} setRitual={setRitual} goTo={goTo} />
          </div>
        </aside>
      </div>

      {/* Résumé mobile */}
      {ritualServices.length > 0 && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 px-4 pb-4">
          <div className="ib-mobile-summary">
            <button onClick={() => setMobileSummaryOpen((v) => !v)} className="w-full flex items-center justify-between px-5 py-3">
              <span className="text-sm font-semibold ib-text-plum">
                {ritualServices.length} soin{ritualServices.length > 1 ? "s" : ""} · {euro(ritualTotalPrice)}
              </span>
              <Icon name={mobileSummaryOpen ? "bi-chevron-down" : "bi-chevron-up"} className="ib-text-rose" />
            </button>
            {mobileSummaryOpen && (
              <div className="px-5 pb-5">
                <RitualSummary ritualServices={ritualServices} ritualTotalPrice={ritualTotalPrice} ritualTotalDuration={ritualTotalDuration} setRitual={setRitual} goTo={goTo} compact />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function RitualSummary({ ritualServices, ritualTotalPrice, ritualTotalDuration, setRitual, goTo, compact }) {
  return (
    <div className={compact ? "" : "ib-summary-card"}>
      {!compact && <h3 className="font-display text-lg font-semibold ib-text-plum mb-4">Mon rituel</h3>}
      {ritualServices.length === 0 ? (
        <p className="text-sm ib-text-plum-50">Sélectionnez un ou plusieurs soins pour composer votre rituel.</p>
      ) : (
        <ul className="space-y-3 max-h-56 overflow-y-auto pr-1">
          {ritualServices.map((s) => (
            <li key={s.id} className="flex justify-between items-center text-sm">
              <span className="ib-text-plum-70 truncate pr-2">{s.name}</span>
              <span className="font-semibold ib-text-plum shrink-0">{euro(s.price)}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="border-t ib-border-rose-15 mt-4 pt-4 flex justify-between items-center">
        <div>
          <p className="text-xs ib-text-plum-50">Durée totale</p>
          <p className="font-semibold ib-text-plum">{ritualTotalDuration ? formatDuration(ritualTotalDuration) : "—"}</p>
        </div>
        <div className="text-right">
          <p className="text-xs ib-text-plum-50">Total</p>
          <p className="font-display text-2xl font-semibold ib-text-rose">{euro(ritualTotalPrice)}</p>
        </div>
      </div>
      <div className="flex gap-2 mt-5">
        {ritualServices.length > 0 && (
          <button onClick={() => setRitual([])} className="btn-outline flex-1 justify-center text-sm py-2.5">
            Vider
          </button>
        )}
        <button
          onClick={() => goTo("reservation")}
          disabled={ritualServices.length === 0}
          className="btn-primary flex-1 justify-center text-sm py-2.5 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Réserver
        </button>
      </div>
    </div>
  );
}

/* ============================== PAGE RESERVATION ============================== */

function PageReservation({ ritualServices, ritual, toggleRitual, ritualTotalDuration, ritualTotalPrice, goTo, setRitual }) {
  const [step, setStep] = useState(1);
  const [pickerOpen, setPickerOpen] = useState(ritualServices.length === 0);
  const [days] = useState(() => buildUpcomingDays(14));
  const [selectedDayKey, setSelectedDayKey] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [holdSeconds, setHoldSeconds] = useState(0);
  const [form, setForm] = useState({ prenom: "", nom: "", tel: "", email: "", notes: "", consent: false });
  const [confirmed, setConfirmed] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (selectedSlot) {
      setHoldSeconds(300);
      timerRef.current = setInterval(() => {
        setHoldSeconds((s) => {
          if (s <= 1) {
            clearInterval(timerRef.current);
            setSelectedSlot(null);
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [selectedSlot]);

  const mm = String(Math.floor(holdSeconds / 60)).padStart(2, "0");
  const ss = String(holdSeconds % 60).padStart(2, "0");

  const steps = [
    { n: 1, label: "Soins" },
    { n: 2, label: "Créneau" },
    { n: 3, label: "Coordonnées" },
    { n: 4, label: "Confirmation" },
  ];

  function canNext() {
    if (step === 1) return ritualServices.length > 0;
    if (step === 2) return !!selectedSlot && holdSeconds > 0;
    if (step === 3) return form.prenom && form.nom && form.tel && form.email && form.consent;
    return true;
  }

  if (confirmed) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-24 text-center">
        <Reveal>
          <span className="ib-icon-badge-lg ib-icon-badge-rose mx-auto animate-[pulseSoft_2s_ease-in-out_infinite]">
            <Icon name="bi-check2" />
          </span>
          <h1 className="font-display text-3xl md:text-4xl font-semibold ib-text-plum mt-6">Rendez-vous confirmé !</h1>
          <p className="text-lg ib-text-plum-70 mt-3">
            Un e-mail de confirmation a été envoyé à {form.email}. À très vite, {form.prenom} !
          </p>
          <div className="ib-summary-card text-left mt-8">
            <ul className="space-y-2 text-sm">
              {ritualServices.map((s) => (
                <li key={s.id} className="flex justify-between">
                  <span className="ib-text-plum-70">{s.name}</span>
                  <span className="font-semibold ib-text-plum">{euro(s.price)}</span>
                </li>
              ))}
            </ul>
            <div className="border-t ib-border-rose-15 mt-4 pt-4 flex justify-between text-sm">
              <span className="ib-text-plum-70">
                {days.find((d) => d.key === selectedDayKey)?.label}. {days.find((d) => d.key === selectedDayKey)?.num} {days.find((d) => d.key === selectedDayKey)?.month} à {selectedSlot}
              </span>
              <span className="font-display text-xl font-semibold ib-text-rose">{euro(ritualTotalPrice)}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 justify-center mt-8">
            <button className="btn-outline"><Icon name="bi-calendar-plus" className="mr-2" />Ajouter à mon calendrier</button>
            <button onClick={() => goTo("accueil")} className="btn-primary">Retour à l'accueil</button>
          </div>
        </Reveal>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-5 md:px-8 py-14 md:py-20">
      <Reveal>
        <p className="eyebrow">Réservation</p>
        <h1 className="font-display text-3xl md:text-5xl font-semibold ib-text-plum mt-3">Réservez en direct</h1>
        <p className="text-lg ib-text-plum-70 mt-3 max-w-xl">
          Réservation directe — 0 % de commission, contrairement aux plateformes tierces.
        </p>
      </Reveal>

      {/* Stepper */}
      <div className="flex items-center gap-2 md:gap-4 mt-10 mb-12 overflow-x-auto pb-2">
        {steps.map((s, i) => (
          <React.Fragment key={s.n}>
            <div className="flex items-center gap-2 shrink-0">
              <span className={`stepper-dot ${step === s.n ? "stepper-dot-active" : step > s.n ? "stepper-dot-done" : ""}`}>
                {step > s.n ? <Icon name="bi-check2" /> : s.n}
              </span>
              <span className={`text-sm font-medium ${step === s.n ? "ib-text-plum" : "ib-text-plum-40"}`}>{s.label}</span>
            </div>
            {i < steps.length - 1 && <span className="stepper-line" />}
          </React.Fragment>
        ))}
      </div>

      {/* STEP 1 */}
      {step === 1 && (
        <Reveal>
          <div className="ib-panel">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-xl font-semibold ib-text-plum">Vos soins sélectionnés</h2>
              <button onClick={() => setPickerOpen((v) => !v)} className="text-sm font-semibold ib-text-rose hover:underline">
                {pickerOpen ? "Masquer le catalogue" : "Modifier ma sélection"}
              </button>
            </div>
            {ritualServices.length === 0 ? (
              <p className="text-sm ib-text-plum-50 mb-5">Aucun soin sélectionné pour l'instant — choisissez ci-dessous.</p>
            ) : (
              <ul className="space-y-2.5 mb-6">
                {ritualServices.map((s) => (
                  <li key={s.id} className="service-row service-row-active">
                    <span className="text-sm font-semibold ib-text-plum">{s.name}</span>
                    <span className="flex items-center gap-3">
                      <span className="text-sm font-semibold ib-text-plum">{euro(s.price)}</span>
                      <button onClick={() => toggleRitual(s.id)} className="text-xs ib-text-rose" aria-label={`Retirer ${s.name}`}>
                        <Icon name="bi-x-lg" />
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {pickerOpen && (
              <div className="grid sm:grid-cols-2 gap-2.5 border-t ib-border-rose-15 pt-5">
                {SERVICES.map((s) => {
                  const active = ritual.includes(s.id);
                  return (
                    <button key={s.id} onClick={() => toggleRitual(s.id)} className={`ritual-chip ${active ? "ritual-chip-active" : ""}`}>
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="ritual-chip-check">{active && <Icon name="bi-check2" />}</span>
                        <span className="text-left text-sm truncate">{s.name}</span>
                      </span>
                      <span className="text-sm font-semibold shrink-0">{euro(s.price)}</span>
                    </button>
                  );
                })}
              </div>
            )}
            {ritualServices.length > 0 && (
              <div className="flex justify-between items-center border-t ib-border-rose-15 mt-6 pt-5">
                <span className="text-sm ib-text-plum-70">{formatDuration(ritualTotalDuration)} au total</span>
                <span className="font-display text-2xl font-semibold ib-text-rose">{euro(ritualTotalPrice)}</span>
              </div>
            )}
          </div>
        </Reveal>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <Reveal>
          <div className="ib-panel">
            <h2 className="font-display text-xl font-semibold ib-text-plum mb-1">Choisissez votre créneau</h2>
            <p className="text-sm ib-text-plum-50 mb-6">Durée estimée : {formatDuration(ritualTotalDuration)}</p>

            <div className="flex gap-2.5 overflow-x-auto pb-2 mb-6">
              {days.map((d) => (
                <button
                  key={d.key}
                  disabled={d.closed}
                  onClick={() => { setSelectedDayKey(d.key); setSelectedSlot(null); }}
                  className={`day-card ${selectedDayKey === d.key ? "day-card-active" : ""} ${d.closed ? "day-card-closed" : ""}`}
                >
                  <span className="text-xs uppercase opacity-70">{d.label}</span>
                  <span className="font-display text-lg font-semibold">{d.num}</span>
                  {d.closed && <span className="text-[10px]">Fermé</span>}
                </button>
              ))}
            </div>

            {selectedDayKey && (
              <div>
                <p className="text-sm font-semibold ib-text-plum mb-3">Créneaux disponibles</p>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                  {TIME_SLOTS.map((slot, i) => {
                    const taken = isSlotTaken(selectedDayKey, i);
                    const active = selectedSlot === slot;
                    return (
                      <button
                        key={slot}
                        disabled={taken}
                        onClick={() => setSelectedSlot(slot)}
                        className={`slot-btn ${active ? "slot-btn-active" : ""} ${taken ? "slot-btn-taken" : ""}`}
                      >
                        {taken ? "Complet" : slot}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {selectedSlot && (
              <div className="hold-banner mt-6">
                <Icon name="bi-hourglass-split" className="text-lg" />
                <span className="text-sm">
                  Nous gardons ce créneau <strong>{mm}:{ss}</strong> le temps que vous finalisiez votre réservation.
                </span>
              </div>
            )}
          </div>
        </Reveal>
      )}

      {/* STEP 3 */}
      {step === 3 && (
        <Reveal>
          <div className="ib-panel">
            <h2 className="font-display text-xl font-semibold ib-text-plum mb-6">Vos coordonnées</h2>
            <div className="grid sm:grid-cols-2 gap-5">
              <Field label="Prénom" required>
                <input className="input-field" value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} />
              </Field>
              <Field label="Nom" required>
                <input className="input-field" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} />
              </Field>
              <Field label="Téléphone" required>
                <input className="input-field" type="tel" value={form.tel} onChange={(e) => setForm({ ...form, tel: e.target.value })} />
              </Field>
              <Field label="E-mail" required>
                <input className="input-field" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </Field>
              <Field label="Note pour l'institut (optionnel)" full>
                <textarea className="input-field" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </Field>
            </div>
            <label className="flex items-start gap-3 mt-6 text-sm ib-text-plum-70 cursor-pointer">
              <input type="checkbox" className="checkbox-field mt-0.5" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} />
              J'accepte d'être contactée par téléphone ou e-mail pour la confirmation de mon rendez-vous.
            </label>
          </div>
        </Reveal>
      )}

      {/* STEP 4 */}
      {step === 4 && (
        <Reveal>
          <div className="ib-panel">
            <h2 className="font-display text-xl font-semibold ib-text-plum mb-6">Récapitulatif</h2>
            <ul className="space-y-2.5">
              {ritualServices.map((s) => (
                <li key={s.id} className="flex justify-between text-sm">
                  <span className="ib-text-plum-70">{s.name}</span>
                  <span className="font-semibold ib-text-plum">{euro(s.price)}</span>
                </li>
              ))}
            </ul>
            <div className="border-t ib-border-rose-15 mt-4 pt-4 space-y-2 text-sm ib-text-plum-70">
              <p className="flex items-center gap-2"><Icon name="bi-calendar-check" /> {days.find((d) => d.key === selectedDayKey)?.label}. {days.find((d) => d.key === selectedDayKey)?.num} {days.find((d) => d.key === selectedDayKey)?.month} à {selectedSlot}</p>
              <p className="flex items-center gap-2"><Icon name="bi-person" /> {form.prenom} {form.nom} · {form.tel}</p>
            </div>
            <div className="flex justify-between items-center border-t ib-border-rose-15 mt-4 pt-4">
              <span className="text-sm ib-text-plum-70">Total à régler sur place</span>
              <span className="font-display text-2xl font-semibold ib-text-rose">{euro(ritualTotalPrice)}</span>
            </div>
            <div className="grid sm:grid-cols-3 gap-3 mt-6 text-xs ib-text-plum-60">
              <span className="flex items-center gap-2"><Icon name="bi-shield-check" className="ib-text-rose" /> Paiement sécurisé sur place</span>
              <span className="flex items-center gap-2"><Icon name="bi-arrow-counterclockwise" className="ib-text-rose" /> Annulation gratuite —24h</span>
              <span className="flex items-center gap-2"><Icon name="bi-bell" className="ib-text-rose" /> Rappel SMS automatique</span>
            </div>
          </div>
        </Reveal>
      )}

      {/* NAV */}
      <div className="flex justify-between mt-8">
        <button
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          className={`btn-outline ${step === 1 ? "invisible" : ""}`}
        >
          <Icon name="bi-arrow-left" className="mr-2" /> Retour
        </button>
        {step < 4 ? (
          <button disabled={!canNext()} onClick={() => setStep((s) => s + 1)} className="btn-primary disabled:opacity-40 disabled:cursor-not-allowed">
            Continuer <Icon name="bi-arrow-right" className="ml-2" />
          </button>
        ) : (
          <button onClick={() => setConfirmed(true)} className="btn-primary">
            Confirmer ma réservation <Icon name="bi-check2" className="ml-2" />
          </button>
        )}
      </div>
    </div>
  );
}

function Field({ label, children, required, full }) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <label className="block text-sm font-medium ib-text-plum mb-1.5">
        {label} {required && <span className="ib-text-rose">*</span>}
      </label>
      {children}
    </div>
  );
}

/* ================================ PAGE BOUTIQUE ================================ */

function PagePanier({ goTo, cart, changeQty, removeFromCart, cartTotal }) {
  const items = cart
    .map((item) => ({ ...item, product: PRODUCTS.find((p) => p.id === item.id) }))
    .filter((item) => item.product);

  return (
    <div className="max-w-7xl mx-auto px-5 md:px-8 py-14 md:py-20">
      <Reveal>
        <p className="eyebrow">Panier</p>
        <h1 className="font-display text-3xl md:text-5xl font-semibold ib-text-plum mt-3">Votre panier, prêt à être finalisé.</h1>
        <p className="text-lg ib-text-plum-70 mt-4 max-w-2xl">
          Retrouvez ici vos produits sélectionnés, ajustez les quantités et passez ensuite à la réservation ou au retrait en institut.
        </p>
      </Reveal>

      {items.length === 0 ? (
        <div className="ib-panel mt-10 text-center py-14">
          <span className="ib-icon-badge-lg ib-icon-badge-rose mx-auto">
            <Icon name="bi-bag-heart" />
          </span>
          <h2 className="font-display text-2xl font-semibold ib-text-plum mt-5">Votre panier est vide</h2>
          <p className="text-base ib-text-plum-60 mt-3 max-w-xl mx-auto">
            Ajoutez quelques produits de la boutique pour préparer votre prochaine visite ou votre rituel maison.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            <button onClick={() => goTo("boutique")} className="btn-primary">Explorer la boutique</button>
            <button onClick={() => goTo("reservation")} className="btn-outline">Réserver un soin</button>
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-8 mt-10">
          <div className="ib-panel">
            <div className="space-y-5">
              {items.map((item) => (
                <div key={item.id} className="flex flex-col sm:flex-row gap-4 border-b ib-border-rose-15 pb-5 last:border-b-0 last:pb-0">
                  <div className="ib-product-thumb-lg w-24 h-24 shrink-0">
                    <Icon name={item.product.icon} />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <p className="text-sm uppercase tracking-[0.2em] ib-text-rose font-semibold">{item.product.cat}</p>
                        <h3 className="font-display text-xl font-semibold ib-text-plum mt-1">{item.product.name}</h3>
                        <p className="text-sm ib-text-plum-50 mt-1.5 leading-relaxed">{item.product.desc}</p>
                      </div>
                      <span className="font-display text-xl font-semibold ib-text-plum shrink-0">
                        {euro(item.product.price * item.qty)}
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => changeQty(item.id, -1)} className="qty-btn" aria-label="Diminuer la quantité">
                          <Icon name="bi-dash-lg" />
                        </button>
                        <span className="text-base font-semibold ib-text-plum w-6 text-center">{item.qty}</span>
                        <button onClick={() => changeQty(item.id, 1)} className="qty-btn" aria-label="Augmenter la quantité">
                          <Icon name="bi-plus-lg" />
                        </button>
                      </div>
                      <button onClick={() => removeFromCart(item.id)} className="text-sm font-semibold ib-text-rose hover:underline self-start sm:self-auto">
                        Retirer
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="ib-summary-card">
              <h2 className="font-display text-xl font-semibold ib-text-plum">Résumé</h2>
              <div className="space-y-3 mt-5 text-base">
                <div className="flex justify-between gap-3">
                  <span className="ib-text-plum-70">Sous-total</span>
                  <span className="font-semibold ib-text-plum">{euro(cartTotal)}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="ib-text-plum-70">Livraison / retrait</span>
                  <span className="font-semibold ib-text-plum">Gratuit en institut</span>
                </div>
              </div>
              <div className="border-t ib-border-rose-15 mt-5 pt-5">
                <div className="flex justify-between gap-3 items-center">
                  <span className="font-semibold ib-text-plum">Total</span>
                  <span className="font-display text-2xl font-semibold ib-text-rose">{euro(cartTotal)}</span>
                </div>
                <button onClick={() => goTo("reservation")} className="btn-primary w-full justify-center mt-6">
                  Continuer vers la réservation
                </button>
                <button onClick={() => goTo("boutique")} className="btn-outline w-full justify-center mt-3">
                  Continuer mes achats
                </button>
              </div>
            </div>

            <div className="ib-panel">
              <h3 className="font-display text-lg font-semibold ib-text-plum">Informations pratiques</h3>
              <ul className="space-y-2.5 mt-4 text-sm ib-text-plum-70">
                <li className="flex items-start gap-2"><Icon name="bi-truck" className="ib-text-rose mt-0.5" /> Retrait gratuit en institut dès votre réservation.</li>
                <li className="flex items-start gap-2"><Icon name="bi-shield-check" className="ib-text-rose mt-0.5" /> Paiement sécurisé et confidentialité garantie.</li>
                <li className="flex items-start gap-2"><Icon name="bi-gift" className="ib-text-rose mt-0.5" /> Coffrets et produits de soin à offrir ou s'offrir.</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PageBoutique({ addToCart, cart }) {
  const cats = ["Tous", ...Array.from(new Set(PRODUCTS.map((p) => p.cat)))];
  const [activeCat, setActiveCat] = useState("Tous");
  const filtered = activeCat === "Tous" ? PRODUCTS : PRODUCTS.filter((p) => p.cat === activeCat);

  return (
    <div className="max-w-7xl mx-auto px-5 md:px-8 py-14 md:py-20">
      <Reveal>
        <p className="eyebrow">Boutique</p>
        <h1 className="font-display text-3xl md:text-5xl font-semibold ib-text-plum mt-3 max-w-2xl">
          Une seule boutique, un seul panier.
        </h1>
        <p className="text-lg ib-text-plum-70 mt-4 max-w-2xl">
          Vos produits et vos rendez-vous au même endroit — plus besoin de repasser par un site séparé pour commander.
        </p>
      </Reveal>

      <div className="flex flex-wrap gap-2 mt-10 mb-8">
        {cats.map((c) => (
          <button key={c} onClick={() => setActiveCat(c)} className={`tab-btn ${activeCat === c ? "tab-btn-active" : ""}`}>
            {c}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filtered.map((p, i) => (
          <Reveal key={p.id} delay={(i % 4) * 70}>
            <ProductCard p={p} addToCart={addToCart} inCart={cart.some((c) => c.id === p.id)} />
          </Reveal>
        ))}
      </div>

      <div className="ib-panel mt-16 flex flex-col md:flex-row items-center gap-6 justify-between">
        <div className="flex items-center gap-4">
          <span className="ib-icon-badge-lg">
            <Icon name="bi-truck" />
          </span>
          <div>
            <p className="font-display text-lg font-semibold ib-text-plum">Retrait gratuit en institut</p>
            <p className="text-sm ib-text-plum-50">Ou livraison à domicile dès 45 € d'achat.</p>
          </div>
        </div>
        <span className="flex items-center gap-2 text-sm ib-text-plum-60">
          <Icon name="bi-lock-fill" className="ib-text-rose" /> Paiement sécurisé — vos données ne sont jamais partagées
        </span>
      </div>
    </div>
  );
}

function ProductCard({ p, addToCart, inCart }) {
  const [added, setAdded] = useState(false);
  return (
    <div className="product-card">
      <div className="ib-product-thumb-lg">
        <Icon name={p.icon} />
      </div>
      <p className="text-xs uppercase tracking-wide ib-text-rose font-semibold mt-4">{p.cat}</p>
      <h3 className="font-display text-lg font-semibold ib-text-plum mt-1">{p.name}</h3>
      <p className="text-sm ib-text-plum-50 mt-1.5 leading-relaxed">{p.desc}</p>
      <div className="flex items-center justify-between mt-5">
        <span className="font-display text-xl font-semibold ib-text-plum">{euro(p.price)}</span>
        <button
          onClick={() => { addToCart(p.id); setAdded(true); setTimeout(() => setAdded(false), 1500); }}
          className="btn-mini"
        >
          <Icon name={added ? "bi-check2" : "bi-cart-plus"} className="mr-1.5" />
          {added ? "Ajouté" : "Ajouter"}
        </button>
      </div>
    </div>
  );
}

/* ================================ PAGE INSTITUT ================================ */

function PageInstitut({ goTo }) {
  return (
    <div>
      <section className="max-w-5xl mx-auto px-5 md:px-8 pt-14 md:pt-20 pb-16 text-center">
        <Reveal>
          <p className="eyebrow text-center">L'institut</p>
          <h1 className="font-display text-3xl md:text-5xl font-semibold ib-text-plum mt-3">
            Installé au cœur de {BRAND.city}
          </h1>
          <p className="text-lg ib-text-plum-70 mt-5 max-w-2xl mx-auto leading-relaxed">
            {BRAND.name} accompagne ses clientes avec des soins pensés pour durer : des protocoles
            précis, des produits professionnels sélectionnés avec exigence, et une équipe formée en continu
            aux dernières techniques d'esthétique et de bien-être.
          </p>
        </Reveal>
      </section>

      <section className="max-w-6xl mx-auto px-5 md:px-8 pb-20">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: "bi-mortarboard", title: "Formation continue", text: "Chaque technicienne suit des formations régulières sur les nouveaux protocoles." },
            { icon: "bi-award", title: "Marques professionnelles", text: "Des gammes reconnues, sélectionnées pour leur efficacité et leur tolérance cutanée." },
            { icon: "bi-heart", title: "Écoute & sur-mesure", text: "Chaque rituel est ajusté à votre peau, votre emploi du temps et vos envies du moment." },
          ].map((v, i) => (
            <Reveal key={v.title} delay={i * 90}>
              <div className="feature-card">
                <span className="ib-icon-badge-lg ib-icon-badge-white">
                  <Icon name={v.icon} />
                </span>
                <h3 className="font-display text-lg font-semibold ib-text-plum mt-4">{v.title}</h3>
                <p className="text-sm ib-text-plum-60 mt-2 leading-relaxed">{v.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="ib-bg-rose-light py-20">
        <div className="max-w-6xl mx-auto px-5">
          <Reveal>
            <p className="eyebrow text-center">L'équipe</p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold ib-text-plum text-center mt-3">
              Des mains expertes, une équipe à taille humaine
            </h2>
            <p className="text-center text-sm ib-text-plum-50 mt-3 italic">Trombinoscope à personnaliser avec l'équipe réelle de l'institut.</p>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">
            {TEAM.map((t, i) => (
              <Reveal key={t.role} delay={i * 80}>
                <div className="team-card">
                  <span className="team-avatar">{t.initials}</span>
                  <p className="font-display font-semibold ib-text-plum mt-4">{t.role}</p>
                  <p className="text-xs ib-text-plum-50 mt-1.5 leading-relaxed">{t.note}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 md:px-8 py-20">
        <div className="grid lg:grid-cols-2 gap-10 items-start">
          <Reveal>
            <div className="ib-map-frame">
              <iframe
                title="Localisation de l'institut"
                className="w-full h-full rounded-2xl"
                src="https://www.openstreetmap.org/export/embed.html?bbox=5.2547%2C45.5766%2C5.2947%2C45.5966&layer=mapnik&marker=45.5866%2C5.2747"
                loading="lazy"
              />
            </div>
          </Reveal>
          <Reveal delay={100}>
            <h2 className="font-display text-2xl font-semibold ib-text-plum mb-5">Nous trouver</h2>
            <ul className="space-y-3 text-sm ib-text-plum-70 mb-8">
              <li className="flex items-center gap-3"><Icon name="bi-geo-alt-fill" className="ib-text-rose text-lg" /> {BRAND.addressShort} <span className="italic ib-text-plum-40">(adresse précise à insérer)</span></li>
              <li className="flex items-center gap-3"><Icon name="bi-telephone-fill" className="ib-text-rose text-lg" /> {BRAND.phone}</li>
              <li className="flex items-center gap-3"><Icon name="bi-envelope-fill" className="ib-text-rose text-lg" /> {BRAND.email}</li>
            </ul>
            <table className="w-full text-sm mb-8">
              <tbody>
                {BRAND.hours.map((h) => (
                  <tr key={h.day} className="border-b ib-border-rose-15">
                    <td className="py-2 ib-text-plum font-medium">{h.day}</td>
                    <td className={`py-2 text-right ${h.closed ? "ib-text-plum-40" : "ib-text-plum-70"}`}>{h.hours}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button onClick={() => goTo("reservation")} className="btn-primary">
              Prendre rendez-vous <Icon name="bi-arrow-right" className="ml-2" />
            </button>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

/* ================================ PAGE CONTACT ================================ */

function PageContact() {
  const [form, setForm] = useState({ nom: "", email: "", tel: "", sujet: "Réservation", message: "" });
  const [sent, setSent] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <div className="max-w-6xl mx-auto px-5 md:px-8 py-14 md:py-20">
      <Reveal>
        <p className="eyebrow">Contact</p>
        <h1 className="font-display text-3xl md:text-5xl font-semibold ib-text-plum mt-3">Une question ? Écrivez-nous.</h1>
        <p className="text-lg ib-text-plum-70 mt-4 max-w-xl">
          Nous répondons sous 24h ouvrées. Pour une réservation, préférez notre page dédiée — c'est plus rapide.
        </p>
      </Reveal>

      <div className="grid lg:grid-cols-[1fr_380px] gap-10 mt-12">
        <Reveal>
          <div className="ib-panel">
            {sent ? (
              <div className="text-center py-12">
                <span className="ib-icon-badge-lg ib-icon-badge-rose mx-auto">
                  <Icon name="bi-check2" />
                </span>
                <h3 className="font-display text-xl font-semibold ib-text-plum mt-5">Message envoyé</h3>
                <p className="text-sm ib-text-plum-60 mt-2">Merci {form.nom}, nous revenons vers vous très vite.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-5">
                <Field label="Nom" required>
                  <input required className="input-field" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} />
                </Field>
                <Field label="E-mail" required>
                  <input required type="email" className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </Field>
                <Field label="Téléphone">
                  <input type="tel" className="input-field" value={form.tel} onChange={(e) => setForm({ ...form, tel: e.target.value })} />
                </Field>
                <Field label="Sujet">
                  <select className="input-field" value={form.sujet} onChange={(e) => setForm({ ...form, sujet: e.target.value })}>
                    <option>Réservation</option>
                    <option>Boutique & commande</option>
                    <option>Partenariat</option>
                    <option>Autre</option>
                  </select>
                </Field>
                <Field label="Message" required full>
                  <textarea required rows={5} className="input-field" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
                </Field>
                <div className="sm:col-span-2">
                  <button type="submit" className="btn-primary w-full sm:w-auto justify-center">
                    Envoyer le message <Icon name="bi-send-fill" className="ml-2" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </Reveal>

        <Reveal delay={100}>
          <div className="ib-summary-card">
            <h3 className="font-display text-lg font-semibold ib-text-plum mb-5">Coordonnées</h3>
            <ul className="space-y-3 text-sm ib-text-plum-70 mb-6">
              <li className="flex items-center gap-3"><Icon name="bi-geo-alt-fill" className="ib-text-rose" /> {BRAND.addressShort}</li>
              <li className="flex items-center gap-3"><Icon name="bi-telephone-fill" className="ib-text-rose" /> {BRAND.phone}</li>
              <li className="flex items-center gap-3"><Icon name="bi-envelope-fill" className="ib-text-rose" /> {BRAND.email}</li>
            </ul>
            <div className="ib-map-frame-sm mb-6">
              <iframe
                title="Localisation"
                className="w-full h-full rounded-xl"
                src="https://www.openstreetmap.org/export/embed.html?bbox=5.2547%2C45.5766%2C5.2947%2C45.5966&layer=mapnik&marker=45.5866%2C5.2747"
                loading="lazy"
              />
            </div>
            <div className="flex gap-3">
              <a href="#" className="social-icon" aria-label="Instagram"><Icon name="bi-instagram" /></a>
              <a href="#" className="social-icon" aria-label="Facebook"><Icon name="bi-facebook" /></a>
              <a href="#" className="social-icon" aria-label="WhatsApp"><Icon name="bi-whatsapp" /></a>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}

/* ================================= STYLE GLOBAL ================================= */

function GlobalStyle() {
  return (
    <style>{`
      :root {
        --c-cream: #FBF6F2;
        --c-plum-dark: #2E1F2E;
        --c-plum: #4A2E4A;
        --c-rose: #B15D6C;
        --c-rose-dark: #8F4552;
        --c-rose-light: #F3DEDD;
        --c-gold: #B98B3E;
      }
      .font-display { font-family: "Fraunces", ui-serif, Georgia, serif; }
      .font-body { font-family: "Manrope", ui-sans-serif, system-ui, sans-serif; }

      html { font-size: 17px; }
      * { scroll-behavior: smooth; }
      body { line-height: 1.7; }
      .ib-root { color: var(--c-plum-dark); font-size: 1rem; line-height: 1.7; }
      .text-sm { font-size: 0.95rem !important; }
      .text-xs { font-size: 0.82rem !important; }
      .text-lg { font-size: 1.08rem !important; }
      .text-xl { font-size: 1.16rem !important; }
      .text-2xl { font-size: 1.42rem !important; }
      .text-3xl { font-size: 1.75rem !important; }
      .text-4xl { font-size: 2.15rem !important; }
      .text-5xl { font-size: 2.6rem !important; }
      .text-6xl { font-size: 3.1rem !important; }
      p, li, span, button, a, input, textarea, select { line-height: 1.7; }

      .ib-bg-cream { background-color: var(--c-cream); }
      .ib-bg-plum { background-color: var(--c-plum); }
      .ib-bg-plum-dark { background-color: var(--c-plum-dark); }
      .ib-bg-rose-light { background-color: var(--c-rose-light); }
      .ib-text-plum { color: var(--c-plum-dark); }
      .ib-text-plum-70 { color: rgba(46,31,46,0.72); }
      .ib-text-plum-60 { color: rgba(46,31,46,0.62); }
      .ib-text-plum-50 { color: rgba(46,31,46,0.52); }
      .ib-text-plum-40 { color: rgba(46,31,46,0.4); }
      .ib-text-rose { color: var(--c-rose); }
      .ib-text-rose-dark { color: var(--c-rose-dark); }
      .ib-text-gold { color: var(--c-gold); }
      .ib-text-cream { color: var(--c-cream); }
      .ib-text-cream-70 { color: rgba(251,246,242,0.72); }
      .ib-text-cream-50 { color: rgba(251,246,242,0.5); }
      .ib-border-rose-15 { border-color: rgba(177,93,108,0.18); }
      .ib-border-cream-15 { border-color: rgba(251,246,242,0.12); }

      .eyebrow {
        font-size: 0.75rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase;
        color: var(--c-rose);
      }
      .eyebrow-light { font-size: 0.75rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--c-gold); }

      /* HEADER */
      .ib-header { background: rgba(251,246,242,0.9); backdrop-filter: blur(10px); border-bottom: 1px solid rgba(177,93,108,0.12); transition: box-shadow .3s ease; }
      .ib-header-scrolled { box-shadow: 0 8px 24px rgba(46,31,46,0.08); }
      .ib-logo-badge {
        width: 42px; height: 42px; border-radius: 999px; display:flex; align-items:center; justify-content:center;
        background: var(--c-plum-dark); color: var(--c-gold); font-size: 1.1rem; flex-shrink:0;
        transition: transform .35s ease;
      }
      .group:hover .ib-logo-badge { transform: rotate(-8deg) scale(1.05); }

      .nav-link { padding: 0.6rem 1rem; font-size: 0.92rem; font-weight: 600; color: rgba(46,31,46,0.65); border-radius: 999px; transition: color .25s ease, background .25s ease; position: relative; }
      .nav-link:hover { color: var(--c-plum-dark); background: rgba(177,93,108,0.08); }
      .nav-link-active { color: var(--c-rose-dark); background: var(--c-rose-light); }

      .ib-icon-btn { border: 1.5px solid rgba(177,93,108,0.25); color: var(--c-plum-dark); transition: all .25s ease; }
      .ib-icon-btn:hover { background: var(--c-rose); border-color: var(--c-rose); color: white; transform: translateY(-2px); }
      .ib-cart-badge { position:absolute; top:-4px; right:-4px; background: var(--c-rose); color:white; font-size:0.65rem; font-weight:700; width:18px; height:18px; border-radius:999px; display:flex; align-items:center; justify-content:center; border: 2px solid var(--c-cream); }

      .ib-mobile-menu { background: var(--c-cream); border-bottom: 1px solid rgba(177,93,108,0.15); animation: slideDown .25s ease; }
      @keyframes slideDown { from { opacity:0; transform: translateY(-8px);} to {opacity:1; transform: translateY(0);} }

      /* BUTTONS */
      .btn-primary {
        display:inline-flex; align-items:center; padding: 0.85rem 1.6rem; border-radius: 999px;
        background: var(--c-rose); color: white; font-weight: 700; font-size: 0.92rem;
        border: 2px solid var(--c-rose); transition: all .28s cubic-bezier(.2,.8,.2,1); box-shadow: 0 6px 18px rgba(177,93,108,0.28);
      }
      .btn-primary:hover { background: var(--c-rose-dark); border-color: var(--c-rose-dark); transform: translateY(-3px); box-shadow: 0 12px 26px rgba(177,93,108,0.38); }
      .btn-primary:active { transform: translateY(0); }

      .btn-outline {
        display:inline-flex; align-items:center; padding: 0.85rem 1.6rem; border-radius: 999px;
        background: transparent; color: var(--c-plum-dark); font-weight: 700; font-size: 0.92rem;
        border: 2px solid rgba(46,31,46,0.25); transition: all .28s ease;
      }
      .btn-outline:hover { border-color: var(--c-plum-dark); background: rgba(46,31,46,0.05); transform: translateY(-3px); }

      .btn-outline-rose {
        display:inline-flex; align-items:center; padding: 0.7rem 1.4rem; border-radius: 999px;
        background: transparent; color: var(--c-rose-dark); font-weight: 700; font-size: 0.85rem;
        border: 2px solid var(--c-rose); transition: all .28s ease;
      }
      .btn-outline-rose:hover { background: var(--c-rose); color: white; transform: translateY(-2px); }

      .btn-outline-cream {
        display:inline-flex; align-items:center; padding: 0.8rem 1.5rem; border-radius: 999px;
        background: transparent; color: var(--c-cream); font-weight: 700; font-size: 0.88rem;
        border: 2px solid rgba(251,246,242,0.4); transition: all .28s ease;
      }
      .btn-outline-cream:hover { background: var(--c-cream); color: var(--c-plum-dark); border-color: var(--c-cream); transform: translateY(-3px); }

      .btn-gold {
        display:inline-flex; align-items:center; padding: 1rem 2rem; border-radius: 999px;
        background: var(--c-gold); color: var(--c-plum-dark); font-weight: 800; font-size: 1rem;
        border: 2px solid var(--c-gold); transition: all .28s ease; box-shadow: 0 10px 30px rgba(185,139,62,0.35);
      }
      .btn-gold:hover { background: #cf9f4f; transform: translateY(-3px) scale(1.02); }

      .btn-mini { display:inline-flex; align-items:center; padding: 0.55rem 1rem; border-radius: 999px; background: var(--c-plum-dark); color: white; font-weight:700; font-size: 0.8rem; transition: all .25s ease; border: 2px solid var(--c-plum-dark); }
      .btn-mini:hover { background: var(--c-rose); border-color: var(--c-rose); transform: translateY(-2px); }
      .btn-mini-gold { width: 34px; height:34px; border-radius:999px; background: var(--c-gold); color: var(--c-plum-dark); display:flex; align-items:center; justify-content:center; transition: all .25s ease; }
      .btn-mini-gold:hover { transform: scale(1.12) rotate(8deg); }

      .qty-btn { width: 26px; height: 26px; border-radius: 999px; border: 1.5px solid rgba(177,93,108,0.3); display:flex; align-items:center; justify-content:center; font-size: 0.75rem; transition: all .2s ease; }
      .qty-btn:hover { background: var(--c-rose); color:white; border-color: var(--c-rose); }

      /* CARDS */
      .ib-hero-card { background: white; border: 2px solid rgba(177,93,108,0.18); border-radius: 28px; padding: 2rem; box-shadow: 0 30px 60px -20px rgba(46,31,46,0.18); }
      .ritual-chip { width:100%; display:flex; align-items:center; justify-content:space-between; padding: 0.85rem 1rem; border-radius: 16px; border: 2px solid rgba(177,93,108,0.15); background: var(--c-cream); color: var(--c-plum-dark); transition: all .22s ease; }
      .ritual-chip:hover { border-color: var(--c-rose); }
      .ritual-chip-active { background: var(--c-rose-light); border-color: var(--c-rose); }
      .ritual-chip-check { width: 22px; height:22px; border-radius:999px; border: 2px solid var(--c-rose); display:flex; align-items:center; justify-content:center; font-size:0.7rem; color: var(--c-rose); flex-shrink:0; }
      .ib-hero-total { display:flex; justify-content:space-between; align-items:center; background: var(--c-plum-dark); color: var(--c-cream); border-radius: 18px; padding: 1.1rem 1.3rem; margin-top: 1.3rem; }

      .category-card { position:relative; background: white; border: 2px solid rgba(177,93,108,0.14); border-radius: 24px; padding: 1.8rem; transition: all .3s ease; overflow:hidden; }
      .category-card:hover { border-color: var(--c-rose); transform: translateY(-6px); box-shadow: 0 20px 40px -16px rgba(46,31,46,0.2); }
      .category-card-arrow { position:absolute; top:1.6rem; right:1.6rem; opacity:0; transform: translateX(-6px); transition: all .3s ease; color: var(--c-rose); }
      .category-card:hover .category-card-arrow { opacity:1; transform: translateX(0); }

      .feature-card { background: white; border: 2px solid rgba(177,93,108,0.14); border-radius: 24px; padding: 2rem; transition: all .3s ease; }
      .feature-card:hover { transform: translateY(-4px); box-shadow: 0 20px 40px -18px rgba(46,31,46,0.16); }

      .testimonial-card { background: white; border: 2px solid rgba(177,93,108,0.14); border-radius: 24px; padding: 1.8rem; height:100%; transition: all .3s ease; }
      .testimonial-card:hover { border-color: var(--c-rose); transform: translateY(-4px); }

      .product-card { background: white; border: 2px solid rgba(177,93,108,0.14); border-radius: 24px; padding: 1.6rem; transition: all .3s ease; }
      .product-card:hover { border-color: var(--c-rose); transform: translateY(-5px); box-shadow: 0 20px 40px -18px rgba(46,31,46,0.18); }
      .product-card-dark { background: rgba(251,246,242,0.06); border: 2px solid rgba(251,246,242,0.15); border-radius: 22px; padding: 1.6rem; transition: all .3s ease; }
      .product-card-dark:hover { border-color: var(--c-gold); transform: translateY(-4px); }

      .ib-product-thumb-lg { width: 100%; height: 130px; border-radius: 18px; background: linear-gradient(135deg, var(--c-rose-light), #fff); display:flex; align-items:center; justify-content:center; font-size: 2.2rem; color: var(--c-rose); }
      .ib-product-thumb { width: 56px; height: 56px; border-radius: 14px; background: rgba(185,139,62,0.15); display:flex; align-items:center; justify-content:center; font-size: 1.4rem; color: var(--c-gold); }
      .ib-product-thumb-sm { width: 44px; height: 44px; border-radius: 12px; background: var(--c-rose-light); display:flex; align-items:center; justify-content:center; font-size: 1.1rem; color: var(--c-rose); flex-shrink:0; }

      .ib-icon-badge-lg { width: 56px; height:56px; border-radius: 18px; background: var(--c-plum-dark); color: var(--c-gold); display:flex; align-items:center; justify-content:center; font-size:1.5rem; }
      .ib-icon-badge-white { background: var(--c-rose-light); color: var(--c-rose-dark); }
      .ib-icon-badge-rose { background: var(--c-rose); color: white; }

      .team-card { background: white; border: 2px solid rgba(177,93,108,0.14); border-radius: 22px; padding: 1.8rem; text-align:center; transition: all .3s ease; }
      .team-card:hover { transform: translateY(-4px); border-color: var(--c-rose); }
      .team-avatar { width: 64px; height: 64px; border-radius: 999px; background: var(--c-plum-dark); color: var(--c-gold); font-family: "Fraunces", serif; font-weight:700; font-size:1.1rem; display:flex; align-items:center; justify-content:center; margin: 0 auto; }

      /* TABS / SERVICES */
      .tab-btn { display:inline-flex; align-items:center; padding: 0.6rem 1.1rem; border-radius: 999px; border: 2px solid rgba(177,93,108,0.2); font-size: 0.85rem; font-weight:600; color: var(--c-plum-dark); transition: all .25s ease; }
      .tab-btn:hover { border-color: var(--c-rose); }
      .tab-btn-active { background: var(--c-plum-dark); border-color: var(--c-plum-dark); color: white; }

      .service-row { display:flex; align-items:center; justify-content:space-between; background: white; border: 2px solid rgba(177,93,108,0.14); border-radius: 18px; padding: 1.1rem 1.3rem; transition: all .25s ease; }
      .service-row:hover { border-color: var(--c-rose); }
      .service-row-active { background: var(--c-rose-light); border-color: var(--c-rose); }
      .service-check { width: 26px; height:26px; border-radius: 999px; border: 2px solid rgba(177,93,108,0.35); display:flex; align-items:center; justify-content:center; font-size:0.7rem; flex-shrink:0; margin-top: 2px; transition: all .2s ease; color: var(--c-rose); }
      .service-check:hover { border-color: var(--c-rose); }
      .service-check-active { background: var(--c-rose); border-color: var(--c-rose); color:white; }
      .badge-gold { display:inline-block; background: rgba(185,139,62,0.15); color: var(--c-gold); font-size:0.65rem; font-weight:800; padding: 0.15rem 0.5rem; border-radius:999px; margin-left:0.5rem; vertical-align:middle; text-transform:uppercase; letter-spacing:0.04em; }

      .ib-summary-card { background: white; border: 2px solid rgba(177,93,108,0.16); border-radius: 24px; padding: 1.8rem; box-shadow: 0 20px 50px -24px rgba(46,31,46,0.2); }
      .ib-mobile-summary { background: white; border: 2px solid var(--c-rose); border-radius: 20px; box-shadow: 0 -10px 30px rgba(46,31,46,0.14); }
      .ib-panel { background: white; border: 2px solid rgba(177,93,108,0.14); border-radius: 24px; padding: 1.8rem 2rem; }

      /* RESERVATION */
      .stepper-dot { width: 32px; height:32px; border-radius:999px; border: 2px solid rgba(46,31,46,0.2); display:flex; align-items:center; justify-content:center; font-size:0.8rem; font-weight:700; color: rgba(46,31,46,0.4); transition: all .25s ease; }
      .stepper-dot-active { background: var(--c-rose); border-color: var(--c-rose); color:white; }
      .stepper-dot-done { background: var(--c-plum-dark); border-color: var(--c-plum-dark); color: var(--c-gold); }
      .stepper-line { width: 24px; height: 2px; background: rgba(46,31,46,0.15); flex-shrink:0; }

      .day-card { min-width: 64px; display:flex; flex-direction:column; align-items:center; gap:2px; padding: 0.7rem 0.5rem; border-radius: 16px; border: 2px solid rgba(177,93,108,0.16); transition: all .22s ease; }
      .day-card:hover:not(.day-card-closed) { border-color: var(--c-rose); }
      .day-card-active { background: var(--c-rose); border-color: var(--c-rose); color: white; }
      .day-card-closed { opacity: 0.35; cursor: not-allowed; }

      .slot-btn { padding: 0.65rem 0.5rem; border-radius: 12px; border: 2px solid rgba(177,93,108,0.16); font-size: 0.85rem; font-weight:600; transition: all .2s ease; }
      .slot-btn:hover:not(:disabled) { border-color: var(--c-rose); }
      .slot-btn-active { background: var(--c-rose); border-color: var(--c-rose); color: white; }
      .slot-btn-taken { opacity: 0.35; text-decoration: line-through; cursor: not-allowed; }

      .hold-banner { display:flex; align-items:center; gap: 0.6rem; background: rgba(185,139,62,0.14); color: #8a6524; border: 2px solid rgba(185,139,62,0.35); border-radius: 14px; padding: 0.8rem 1.1rem; }

      .input-field { width:100%; padding: 0.75rem 1rem; border-radius: 12px; border: 2px solid rgba(177,93,108,0.22); background: var(--c-cream); font-size: 0.92rem; color: var(--c-plum-dark); transition: all .22s ease; }
      .input-field:focus { outline:none; border-color: var(--c-rose); background: white; box-shadow: 0 0 0 4px rgba(177,93,108,0.14); }
      .checkbox-field { width: 18px; height:18px; accent-color: var(--c-rose); }

      /* MISC */
      .ib-promo-bar { background: var(--c-plum-dark); color: var(--c-cream); }
      .cta-band { background: linear-gradient(120deg, var(--c-rose-dark), var(--c-plum-dark)); }
      .ib-map-frame { width:100%; height: 340px; border-radius: 24px; overflow:hidden; border: 2px solid rgba(177,93,108,0.18); }
      .ib-map-frame-sm { width:100%; height: 160px; border-radius: 16px; overflow:hidden; border: 2px solid rgba(177,93,108,0.18); }

      .social-icon { width: 38px; height:38px; border-radius:999px; border: 1.5px solid rgba(251,246,242,0.3); display:flex; align-items:center; justify-content:center; color: var(--c-cream); transition: all .25s ease; }
      .social-icon:hover { transform: translateY(-2px); }
      .social-icon[aria-label="Instagram"] { background: linear-gradient(45deg, #f9ce34, #ee2a7b, #6228d7); color: white; border-color: transparent; }
      .social-icon[aria-label="Facebook"] { background: #1877f2; color: white; border-color: transparent; }
      .social-icon[aria-label="WhatsApp"] { background: #25d366; color: white; border-color: transparent; }
      .footer-link { color: rgba(251,246,242,0.72); transition: color .2s ease; }
      .footer-link:hover { color: var(--c-gold); }

      .ib-overlay { position:fixed; inset:0; background: rgba(46,31,46,0.4); opacity:0; pointer-events:none; transition: opacity .3s ease; z-index: 45; }
      .ib-overlay-visible { opacity:1; pointer-events:auto; }
      .ib-drawer { position:fixed; top:0; right:0; height:100vh; width: min(420px, 92vw); background: var(--c-cream); z-index: 50; transform: translateX(100%); transition: transform .35s cubic-bezier(.2,.8,.2,1); display:flex; flex-direction:column; box-shadow: -20px 0 50px rgba(46,31,46,0.2); }
      .ib-drawer-open { transform: translateX(0); }

      .reveal { opacity: 0; transform: translateY(24px); transition: opacity .6s ease, transform .6s ease; }
      .reveal-visible { opacity: 1; transform: translateY(0); }

      @keyframes pulseSoft { 0%, 100% { box-shadow: 0 0 0 0 rgba(177,93,108,0.4); } 50% { box-shadow: 0 0 0 14px rgba(177,93,108,0); } }

      button, a, input, textarea, select { font-family: inherit; }
      button:focus-visible, a:focus-visible, input:focus-visible, textarea:focus-visible, select:focus-visible {
        outline: 3px solid var(--c-gold); outline-offset: 2px;
      }

      @media (prefers-reduced-motion: reduce) {
        * { animation-duration: 0.001ms !important; animation-iteration-count: 1 !important; transition-duration: 0.001ms !important; scroll-behavior: auto !important; }
      }

      @media (max-width: 1024px) {
        .ib-drawer { width: 100vw; }
      }
    `}</style>
  );
}

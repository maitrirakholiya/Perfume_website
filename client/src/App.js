
import React, { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { BrowserRouter, Routes, Route, Link, Outlet, useOutletContext } from 'react-router-dom';
import AdminLayout from './AdminLayout';
import AdminCategories from './AdminCategories';
import AdminProducts from './AdminProducts';
import AdminOrders from './AdminOrders';
import UserOrders from './UserOrders';
import SearchBar from './components/SearchBar';
import ProductModal from './components/ProductModal';
import AdminDashboard from './components/AdminDashboard';
import UserProfile from './components/UserProfile';
import AdminUsers from './AdminUsers';
import './App.css';

// Demo data moved to top for ESLint and no-undef compliance
const PERFUMES = [
  {
    id: 'p1', name: 'Rose Élégante', family: 'Floral', ml: '50 ml', notes: 'Damask Rose · Peony · White Musk', price: 4199, rating: 4.8, reviews: 1284,
    image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80', bg: '#fce4ec', isNewProduct: false
  },
  {
    id: 'p2', name: 'Midnight Oud', family: 'Oriental', ml: '100 ml', notes: 'Oud · Amber · Vanilla', price: 6799, rating: 4.9, reviews: 2107,
    image: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=80', bg: '#f8bbd0', isNewProduct: false
  },
  {
    id: 'p3', name: 'Pink Blossom', family: 'Floral', ml: '75 ml', notes: 'Cherry Blossom · Magnolia · Cashmere', price: 3799, rating: 4.7, reviews: 876,
    image: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80', bg: '#fce4ec', isNewProduct: true
  },
  {
    id: 'p4', name: 'Mystic Aura', family: 'Woody', ml: '50 ml', notes: 'Sandalwood · Iris · Cedar', price: 5099, rating: 4.6, reviews: 654,
    image: 'https://images.unsplash.com/photo-1587017539504-67cfbddac569?auto=format&fit=crop&w=800&q=80', bg: '#f3e5f5', isNewProduct: false
  },
  {
    id: 'p5', name: 'Citrus Aura', family: 'Fresh', ml: '100 ml', notes: 'Bergamot · Lemon · White Cedar', price: 3399, rating: 4.5, reviews: 1023,
    image: 'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?auto=format&fit=crop&w=800&q=80', bg: '#fff8e1', isNewProduct: false
  },
  {
    id: 'p6', name: 'Santal Bloom', family: 'Woody', ml: '75 ml', notes: 'Sandalwood · Tonka · Jasmine', price: 5499, rating: 4.8, reviews: 789,
    image: 'https://images.unsplash.com/photo-1608528577891-eb055944f2e7?auto=format&fit=crop&w=800&q=80', bg: '#fce4ec', isNewProduct: true
  },
  {
    id: 'p7', name: 'Aqua Breeze', family: 'Aquatic', ml: '50 ml', notes: 'Sea Salt · Driftwood · Coconut', price: 2999, rating: 4.4, reviews: 544,
    image: 'https://images.unsplash.com/photo-1619994403073-2cec844b8e63?auto=format&fit=crop&w=800&q=80', bg: '#e3f2fd', isNewProduct: false
  },
  {
    id: 'p8', name: 'Jasmine Royale', family: 'Floral', ml: '100 ml', notes: 'Grand Jasmine · Ylang · Precious Wood', price: 7599, rating: 4.9, reviews: 2398,
    image: 'https://images.unsplash.com/photo-1590736704728-f4730bb30770?auto=format&fit=crop&w=800&q=80', bg: '#fce4ec', isNewProduct: false
  },
];

const MARQUEE_ITEMS = [
  '🌸 Free Gift Wrapping', '✦ 100% Authentic Fragrances', '🚚 Free Delivery on ₹2,999+',
  '🎁 Luxury Gift Packaging', '↩️ 30-Day Easy Returns', '💎 Members Exclusive Deals',
  '🌹 Crafted in Grasse France', '⭐ 4.9 / 5 Customer Rating',
];

const REVIEWS = [
  { name: 'Priya S.', city: 'Mumbai', q: 5, text: 'Jasmine Royale is my signature — I get compliments everywhere I go. Absolute luxury!' },
  { name: 'Meena R.', city: 'Delhi', q: 5, text: 'Midnight Oud arrived in the most beautiful box. The scent lasts all day. Perfection.' },
  { name: 'Divya K.', city: 'Pune', q: 5, text: 'Pink Blossom is dreamy. Gift wrapping was exquisite — gave it as a birthday gift!' },
  { name: 'Anjali T.', city: 'Bangalore', q: 5, text: 'Rose Élégante is pure romance in a bottle. Best fragrance I have ever bought online.' },
];

/* ════════════════════════════════════════════════════════
   HELPERS
   ════════════════════════════════════════════════════════ */
function stars(r) {
  const f = Math.floor(r);
  return '★'.repeat(f) + (r - f >= 0.4 ? '½' : '') + '☆'.repeat(5 - f - (r - f >= 0.4 ? 1 : 0));
}
function inr(n) { return `₹${n.toLocaleString('en-IN')}`; }
function mrp(p) { return Math.round(p * 1.28); }
function off(p) { const m = mrp(p); return Math.round(((m - p) / m) * 100); }

/* ════════════════════════════════════════════════════════
   SCROLL REVEAL HOOK
   ════════════════════════════════════════════════════════ */
function useReveal() {
  useEffect(() => {
    const targets = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
    const io = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } }),
      { threshold: 0.12 }
    );
    targets.forEach(t => io.observe(t));
    return () => io.disconnect();
  }, []);
}

/* ════════════════════════════════════════════════════════
   FLOATING PETALS
   ════════════════════════════════════════════════════════ */
function Petals() {
  const petals = ['🌸', '🌺', '🌷', '💮', '🏵️'];
  return (
    <>
      {petals.map((p, i) => (
        <span
          key={i}
          className="petal"
          style={{
            left: `${10 + i * 18}%`,
            animationDelay: `${i * 1.6}s`,
            animationDuration: `${7 + i}s`,
          }}
        >{p}</span>
      ))}
    </>
  );
}

/* ════════════════════════════════════════════════════════
   NAVBAR
   ════════════════════════════════════════════════════════ */
function Navbar({ cartCount, onCartOpen, onAuthOpen, user, onLogout, products, onProductClick, wishlistCount }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  const close = () => setMenuOpen(false);

  return (
    <>
      <nav className={`navbar${scrolled ? ' scrolled' : ''}`}>
        {/* Logo */}
        <a href="#home" className="nav-logo" onClick={close}>
          <span className="logo-icon">🌸</span>
          <div>
            <span className="logo-name">Lumière</span>
            <span className="logo-sub">PARIS</span>
          </div>
        </a>

        {/* Center links */}
        {!showSearch && (
          <div className="nav-center">
            <a href="#home">Home</a>
            <a href="#collection">Collection</a>
            <a href="#bestsellers">Bestsellers</a>
            <a href="#story">Our Story</a>
            <a href="#gifts">Gifts</a>
            <a href="#contact">Contact</a>
          </div>
        )}

        {/* Search bar */}
        {showSearch && (
          <div style={{ flex: 1, margin: '0 20px' }}>
            <SearchBar products={products || []} onProductClick={p => { onProductClick(p); setShowSearch(false); }} />
          </div>
        )}

        {/* Right actions */}
        <div className="nav-right">
          <button className="nav-icon-btn" onClick={() => setShowSearch(s => !s)} title="Search">
            {showSearch ? '✕' : '🔍'}
          </button>
          {user ? (
            <>
              <Link to="/profile" className="nav-user-chip" title="Profile" style={{ textDecoration: 'none' }}>👤 {(user.name || user.email || '').split(' ')[0]}</Link>
              <Link to="/orders" className="nav-login-btn" style={{ marginRight: '8px', textDecoration: 'none' }}>My Orders</Link>
              {user.isAdmin && <a href="/admin" className="nav-login-btn" style={{ marginRight: '8px', textDecoration: 'none' }}>Admin</a>}
              <button className="nav-login-btn" onClick={onLogout}>Logout</button>
            </>
          ) : (
            <button className="nav-login-btn" onClick={onAuthOpen}>Login / Register</button>
          )}
          <button className="nav-cart-btn" onClick={onCartOpen}>
            🛍️ Bag
            <span className="cart-num">{cartCount}</span>
          </button>
          {wishlistCount > 0 && (
            <button className="nav-cart-btn" style={{ background: '#ffebee', color: '#c62828' }} onClick={() => document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' })}>
              ❤️ <span className="cart-num" style={{ background: '#c62828' }}>{wishlistCount}</span>
            </button>
          )}
          <button className="hamburger" onClick={() => setMenuOpen(m => !m)}>
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <div className={`mobile-nav${menuOpen ? ' open' : ''}`}>
        {['#home', '#collection', '#bestsellers', '#story', '#gifts', '#contact'].map((h, i) => (
          <a key={h} href={h} onClick={close}>{['Home', 'Collection', 'Bestsellers', 'Our Story', 'Gifts', 'Contact'][i]}</a>
        ))}
        {user ? (
          <button className="btn-out" style={{ fontSize: '0.86rem' }} onClick={() => { onLogout(); close(); }}>Logout</button>
        ) : (
          <button className="btn-pk" style={{ fontSize: '0.86rem' }} onClick={() => { onAuthOpen(); close(); }}>Login / Register</button>
        )}
      </div>
    </>
  );
}

/* ════════════════════════════════════════════════════════
   HERO
   ════════════════════════════════════════════════════════ */
function Hero({ products, onShop }) {
  const [active, setActive] = useState(0);
  const heroRef = useRef(null);

  // Auto-advance
  useEffect(() => {
    if (products.length === 0) return;
    const t = setInterval(() => setActive(a => (a + 1) % Math.min(products.length, 4)), 3800);
    return () => clearInterval(t);
  }, [products]);

  const p = products[active] || products[0];
  if (!p) return null;

  return (
    <section id="home" className="hero" ref={heroRef}>
      <Petals />

      {/* ── Left ─────────────────────────────────── */}
      <div className="hero-left">
        <div className="hero-eyebrow">
          <span>✦ New Arrival · Spring 2026</span>
        </div>

        <h1 className="hero-headline">
          Wear Your<br />
          <em>Story.</em>
        </h1>

        <p className="hero-tagline">
          Each fragrance in our Lumière collection is a poem — composed by
          master perfumers in Grasse, bottled in Paris, delivered to you.
        </p>

        <div className="hero-actions">
          <a href="#collection" className="btn-pk" onClick={onShop}>Discover Scents</a>
          <a href="#bestsellers" className="btn-out">View Bestsellers</a>
        </div>

        <div className="hero-scroll-hint">
          <div className="scroll-line" />
          <span>Scroll to explore</span>
        </div>

        <div className="hero-dots">
          {PERFUMES.slice(0, 4).map((_, i) => (
            <button key={i} className={`hdot${active === i ? ' on' : ''}`} onClick={() => setActive(i)} aria-label={`Slide ${i + 1}`} />
          ))}
        </div>
      </div>

      {/* ── Right ────────────────────────────────── */}
      <div className="hero-right">
        <div className="showcase-wrap" key={p._id || p.id} style={{ background: p.bg }}>
          <img src={p.image} alt={p.name} className="showcase-img" crossOrigin="anonymous" />
          {p.isNewProduct && <span className="showcase-badge">✦ NEW</span>}
          <div className="showcase-label">
            <span className="sl-family">{p.family}</span>
            <span className="sl-name">{p.name}</span>
            <span className="sl-price">{inr(p.price)}</span>
          </div>
        </div>

        <div className="thumbs-row">
          {products.slice(0, 4).map((q, i) => (
            <button key={q._id || q.id} className={`thumb-btn${active === i ? ' on' : ''}`} onClick={() => setActive(i)}>
              <img src={q.image} alt={q.name} style={{ background: q.bg }} crossOrigin="anonymous" />
            </button>
          ))}
        </div>
      </div>

      {/* ── Stats ────────────────────────────────── */}
      <div className="hero-stats">
        {[['200+', 'Fragrances'], ['50k+', 'Happy Customers'], ['15', 'Countries'], ['100%', 'Authentic']].map(([n, l]) => (
          <div className="stat-cell" key={l}>
            <span className="stat-n">{n}</span>
            <span className="stat-l">{l}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════
   MARQUEE
   ════════════════════════════════════════════════════════ */
function Marquee() {
  const items = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  return (
    <div className="marquee-bar" aria-hidden>
      <div className="marquee-inner">
        {items.map((t, i) => <span key={i}>{t}</span>)}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   PRODUCT CARD
   ════════════════════════════════════════════════════════ */
function ProductCard({ p, onAdd, delay = 0 }) {
  const [liked, setLiked] = useState(false);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    onAdd(p);
    setAdded(true);
    setTimeout(() => setAdded(false), 900);
  };

  const m = mrp(p.price);
  const o = off(p.price);

  return (
    <article className="pcard" style={{ animationDelay: `${delay}ms` }}>
      <div className="pc-img" style={{ background: p.bg }}>
        <img src={p.image} alt={p.name} loading="lazy" />

        {p.isNewProduct
          ? <span className="pc-new-tag">✦ NEW</span>
          : <span className="pc-off-tag">{o}% off</span>
        }

        <button className={`pc-wish${liked ? ' on' : ''}`} onClick={() => setLiked(l => !l)} title="Wishlist">
          {liked ? '❤️' : '🤍'}
        </button>

        <div className="pc-hover-cta">
          <button className="pc-add-btn" onClick={handleAdd}>
            {added ? '✓ Added to Bag!' : '+ Add to Bag'}
          </button>
        </div>
      </div>

      <div className="pc-body">
        <div className="pc-row">
          <span className="pc-family">{p.family}</span>
          <span className="pc-ml">{p.ml}</span>
        </div>
        <h3 className="pc-name">{p.name}</h3>
        <p className="pc-notes">{p.notes}</p>
        <div className="pc-stars">
          <span className="stars">{stars(p.rating || 0)}</span>
          <span className="stval">{(p.rating || 0).toFixed(1)}</span>
          <span className="stcnt">({(p.reviews || 0).toLocaleString()})</span>
        </div>
        <div className="pc-price">
          <span className="pc-sale">{inr(p.price)}</span>
          <span className="pc-mrp">{inr(m)}</span>
        </div>
      </div>
    </article>
  );
}

/* ════════════════════════════════════════════════════════
   COLLECTION
   ════════════════════════════════════════════════════════ */
function Collection({ products, onAdd }) {
  const [filter, setFilter] = useState('All');
  const families = ['All', ...new Set(products.map(p => p.family))];
  const list = filter === 'All' ? products : products.filter(p => p.family === filter);

  return (
    <section id="collection" className="collection">
      <div className="sec-head center reveal">
        <span className="sec-label">✦ Our Collection ✦</span>
        <h2 className="sec-title">Signature Fragrances</h2>
        <p className="sec-sub">Crafted by the world's finest perfumers — each bottle holds a universe of emotion.</p>
      </div>

      <div className="filters reveal">
        {families.map(f => (
          <button key={f} className={`filter-pill${filter === f ? ' on' : ''}`} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>

      <div className="prod-grid">
        {list.map((p, i) => (
          <ProductCard key={p.id} p={p} onAdd={onAdd} delay={i * 55} />
        ))}
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════
   BESTSELLERS
   ════════════════════════════════════════════════════════ */
function Bestsellers({ products, onAdd }) {
  const top = [...products].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews).slice(0, 3);

  return (
    <section id="bestsellers" className="bestsellers">
      <div className="sec-head center reveal">
        <span className="sec-label">✦ Fan Favourites ✦</span>
        <h2 className="sec-title">Bestsellers</h2>
        <p className="sec-sub">The scents our customers can't stop talking about.</p>
      </div>

      <div className="bs-grid">
        {top.map((p, i) => (
          <div className="bs-card reveal" key={p._id || p.id} style={{ transitionDelay: `${i * 120}ms` }}>
            <div className="bs-img-wrap" style={{ background: p.bg }}>
              <img src={p.image} alt={p.name} crossOrigin="anonymous" />
              <span className="bs-rank-badge">#{i + 1}</span>
            </div>
            <div className="bs-body">
              <p className="bs-fam">{p.family} · {p.ml}</p>
              <h3 className="bs-name">{p.name}</h3>
              <p className="bs-notes">{p.notes}</p>
              <div className="pc-stars" style={{ marginBottom: '12px' }}>
                <span className="stars">{stars(p.rating || 0)}</span>
                <span className="stval">{(p.rating || 0).toFixed(1)}</span>
                <span className="stcnt">({(p.reviews || 0).toLocaleString()} reviews)</span>
              </div>
              <div className="bs-ft">
                <span className="pc-sale">{inr(p.price)}</span>
                <button className="btn-gold" onClick={() => onAdd(p)}>Add to Bag</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════
   BRAND PROMISE
   ════════════════════════════════════════════════════════ */
function BrandPromise() {
  const items = [
    { icon: '🌹', title: '100% Authentic', desc: 'Every bottle sourced directly from the original perfume houses in France.' },
    { icon: '🎁', title: 'Luxury Packaging', desc: 'Handcrafted gift boxes with delicate ribbon packaging for every order.' },
    { icon: '🚚', title: 'Free Delivery', desc: 'Complimentary shipping on all orders above ₹2,999 pan India.' },
    { icon: '↩️', title: 'Easy Returns', desc: '30-day hassle-free returns — no questions asked, full refund guaranteed.' },
  ];

  return (
    <section className="promise-strip">
      <div className="promise-grid">
        {items.map((it, i) => (
          <div className="promise-item reveal" key={it.title} style={{ transitionDelay: `${i * 80}ms` }}>
            <div className="promise-icon">{it.icon}</div>
            <h4>{it.title}</h4>
            <p>{it.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════
   OUR STORY SECTION
   ════════════════════════════════════════════════════════ */
function OurStory() {
  return (
    <section id="story" className="story-sec">
      <div className="story-inner">
        <div className="story-img-side reveal-left">
          <img src="https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1200&q=80" alt="Lumière Paris" className="story-main-img" />
          <div className="story-float">
            <img src="https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=400&q=80" alt="Rose bouquet" />
          </div>
        </div>

        <div className="story-text-side reveal-right">
          <span className="sec-label">✦ Our Story ✦</span>
          <h2 className="sec-title">Perfumery is our<br /><em style={{ fontStyle: 'italic', color: '#d4006a' }}>Passion.</em></h2>

          <blockquote className="story-quote">
            "A woman who doesn't wear perfume has no future." — Coco Chanel
          </blockquote>

          <p>
            Founded in 2010, Lumière Paris was born from a single obsession — to bring the timeless
            elegance of French perfumery to every home in India. We work with master noses in Grasse,
            the perfume capital of the world, to craft each signature fragrance.
          </p>
          <p>
            Our bottles are filled in Paris, inspected by hand, and shipped in luxury packaging that
            turns every delivery into a gift. Over 50,000 happy customers trust us with their most
            personal accessory.
          </p>

          <div className="story-chips">
            {['Est. 2010', 'Grasse Crafted', 'Paris Bottled', 'India Loved'].map(c => (
              <span className="story-chip" key={c}>{c}</span>
            ))}
          </div>

          <a href="#collection" className="btn-pk" style={{ width: 'fit-content' }}>Explore Collection →</a>
        </div>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════
   GIFT SECTION
   ════════════════════════════════════════════════════════ */
function GiftSection({ onAdd }) {
  const giftSets = [
    { icon: '🎁', name: 'Romantic Rose Set', desc: 'Rose Élégante + Pink Blossom + gift card', price: 8499 },
    { icon: '👑', name: 'Royal Oud Collection', desc: 'Midnight Oud + Jasmine Royale + pouch', price: 13999 },
    { icon: '🌸', name: 'Floral Fantasy Trio', desc: 'Three bestsellers in a keepsake box', price: 10999 },
    { icon: '✨', name: 'Discovery Miniatures Set', desc: '6 × 10 ml travel sprays in a presentation box', price: 4999 },
  ];

  return (
    <section id="gifts" className="gift-sec">
      <div className="gift-inner">
        <div className="gift-content reveal-left">
          <span className="sec-label">✦ Gifting ✦</span>
          <h2 className="sec-title">Perfect Gifts<br />for Every Occasion</h2>
          <p>
            Make every moment unforgettable. Our specially curated gift sets come in handcrafted
            boxes with a personalised card — ready to delight at birthdays, anniversaries or
            just because.
          </p>

          <div className="gift-points">
            {['Handcrafted gift box included', 'Personalised message card', 'Complimentary ribbon wrapping', 'Same-day dispatch available'].map(t => (
              <div className="gift-point" key={t}><div className="gp-dot" /><span>{t}</span></div>
            ))}
          </div>
        </div>

        <div className="gift-cards reveal-right">
          {giftSets.map((g, i) => (
            <div className="gift-box" key={g.name} style={{ transitionDelay: `${i * 80}ms` }}>
              <span className="gift-box-icon">{g.icon}</span>
              <div className="gb-info">
                <h4>{g.name}</h4>
                <p>{g.desc}</p>
              </div>
              <span className="gb-price">{inr(g.price)}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════
   TESTIMONIALS
   ════════════════════════════════════════════════════════ */
function Testimonials() {
  return (
    <section className="testimonials">
      <div className="sec-head center reveal">
        <span className="sec-label">✦ Love Letters ✦</span>
        <h2 className="sec-title">What Our Customers Say</h2>
        <p className="sec-sub">Real reviews from real fragrance lovers across India.</p>
      </div>

      <div className="testi-row">
        {REVIEWS.map((r, i) => (
          <div className="tcard reveal" key={i} style={{ transitionDelay: `${i * 100}ms` }}>
            <p className="tcard-stars">{'★'.repeat(r.q)}</p>
            <p className="tcard-text">"{r.text}"</p>
            <div className="tcard-auth">
              <div className="tcard-av">{r.name[0]}</div>
              <div>
                <p className="tcard-n">{r.name}</p>
                <p className="tcard-c">{r.city}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════
   NEWSLETTER
   ════════════════════════════════════════════════════════ */
function Newsletter() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <section className="nl-sec">
      <div className="nl-center reveal">
        <span className="sec-label">✦ Stay in the Loop ✦</span>
        <h2 className="nl-title">Exclusive Offers, First.</h2>
        <p className="nl-body">
          Subscribe for member-only launches, perfume guides, behind-the-scenes content and
          seasonal gifts from Grasse.
        </p>
        {sent ? (
          <p className="nl-thanks">🌸 Thank you! We'll be in touch soon.</p>
        ) : (
          <form className="nl-form" onSubmit={e => { e.preventDefault(); setSent(true); }}>
            <input type="email" required placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} />
            <button type="submit">Subscribe →</button>
          </form>
        )}
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════
   CART DRAWER
   ════════════════════════════════════════════════════════ */
function CartDrawer({ cart, onClose, onRemove, onQtyChange }) {
  const loggedUser = (() => { try { return JSON.parse(localStorage.getItem('lumiere_user')); } catch { return null; } })();
  const [name, setName] = useState(loggedUser?.name || '');
  const [email, setEmail] = useState(loggedUser?.email || '');
  const [addr, setAddr] = useState('');
  const [status, setStatus] = useState('idle');
  const [msg, setMsg] = useState('');

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal >= 2999 ? 0 : 99;
  const grand = subtotal + shipping;
  const count = cart.reduce((s, i) => s + i.qty, 0);

  const handleOrder = async e => {
    e.preventDefault();
    if (!cart.length) return;
    if (!name.trim() || !email.trim()) {
      setStatus('error'); setMsg('Please enter your name and email.'); return;
    }
    setStatus('loading');
    try {
      const user = loggedUser;
      await axios.post('/api/orders', {
        userId: user?.id || user?._id || null,
        items: cart.map(i => ({ product: String(i._id || i.id), quantity: i.qty })),
        total: grand,
        customer: { name: name.trim(), email: email.trim(), address: addr.trim() || 'Not provided' },
      }, { headers: user?.token ? { Authorization: `Bearer ${user.token}` } : {} });
      setStatus('success');
      cart.forEach(i => onRemove(i.id || i._id));
    } catch (err) {
      console.error(err);
      setStatus('error');
      setMsg('Order failed: ' + (err.response?.data?.message || 'Please try again.'));
    }
  };

  return (
    <>
      <div className="overlay" onClick={onClose} />
      <aside className="cart-drawer">
        {/* Head */}
        <div className="dr-head">
          <h2>🛍️ Your Bag <span className="dr-count">{count} items</span></h2>
          <button className="dr-close" onClick={onClose}>✕</button>
        </div>

        {/* Items or empty */}
        {cart.length === 0 ? (
          <div className="cart-empty">
            <div className="ce-ico">🌸</div>
            <p>Your bag is empty</p>
            <small>Discover a fragrance that speaks to you.</small>
            <button className="btn-pk" onClick={onClose} style={{ marginTop: '12px' }}>Shop Now →</button>
          </div>
        ) : (
          <>
            <div className="ci-list">
              {cart.map(item => (
                <div key={item.id} className="ci-row">
                  <div className="ci-thumb" style={{ background: item.bg || '#fce4ec' }}>
                    <img src={item.img} alt={item.name} />
                  </div>
                  <div className="ci-info">
                    <p className="ci-name">{item.name}</p>
                    <p className="ci-unit">{inr(item.price)} each</p>
                    <div className="ci-qty">
                      <button onClick={() => onQtyChange(item.id, -1)}>−</button>
                      <span>{item.qty}</span>
                      <button onClick={() => onQtyChange(item.id, 1)}>+</button>
                    </div>
                  </div>
                  <div className="ci-right">
                    <span className="ci-total">{inr(item.price * item.qty)}</span>
                    <button className="ci-rm" onClick={() => onRemove(item.id)}>✕ Remove</button>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div className="cart-sum">
              <div className="sum-row"><span>Subtotal</span><span>{inr(subtotal)}</span></div>
              <div className="sum-row">
                <span>Shipping</span>
                <span>{shipping === 0 ? <span className="free-tag">FREE</span> : inr(shipping)}</span>
              </div>
              <div className="sum-line" />
              <div className="sum-row big"><span>Total</span><strong>{inr(grand)}</strong></div>
            </div>

            {/* Order Form / Success */}
            {status === 'success' ? (
              <div style={{ padding: '24px 20px', textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', marginBottom: '8px' }}>🎉</div>
                <p style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '1.4rem', color: '#d4006a', fontWeight: 600 }}>Order Placed!</p>
                <p style={{ color: '#666', fontSize: '0.85rem', marginTop: '8px', lineHeight: 1.5 }}>Thank you for choosing Lumière Paris.<br />Your order is being processed.</p>
                <button className="btn-pk wide" onClick={onClose} style={{ marginTop: '20px' }}>Continue Shopping →</button>
              </div>
            ) : (
              <form className="cf-wrap" onSubmit={handleOrder}>
                <p className="cf-title">📦 Delivery Details</p>
                <input className="cf-in" required placeholder="Full Name *" value={name} onChange={e => setName(e.target.value)} />
                <input className="cf-in" required type="email" placeholder="Email Address *" value={email} onChange={e => setEmail(e.target.value)} />
                <input className="cf-in" placeholder="Delivery Address (optional)" value={addr} onChange={e => setAddr(e.target.value)} />
                {status === 'error' && <p className="banner-err">{msg}</p>}
                <button type="submit" className="btn-pk wide" disabled={status === 'loading'}>
                  {status === 'loading' ? '⏳ Processing…' : `Place Order → ${inr(grand)}`}
                </button>
                {!loggedUser && <p style={{ textAlign: 'center', fontSize: '0.78rem', color: '#aaa', marginTop: '6px' }}>Log in to track your orders later</p>}
              </form>
            )}
          </>
        )}
      </aside>
    </>
  );
}

/* ════════════════════════════════════════════════════════
   AUTH MODAL
   ════════════════════════════════════════════════════════ */
function AuthModal({ onClose, onAuth }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [status, setStatus] = useState('idle');
  const [msg, setMsg] = useState('');

  const submit = async e => {
    e.preventDefault();
    setStatus('loading');
    try {
      const url = mode === 'login' ? '/api/auth/login' : '/api/auth/signup';
      const res = await axios.post(url, form);
      setStatus('success');
      setMsg(res.data.message || 'Welcome!');
      onAuth(res.data.user || { email: form.email, name: form.name });
      setTimeout(onClose, 700);
    } catch (err) {
      setStatus('error');
      setMsg(err.response?.data?.message || 'Something went wrong.');
    }
  };

  const switchMode = m => { setMode(m); setStatus('idle'); setMsg(''); setForm({ name: '', email: '', password: '' }); };

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="auth-modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose} aria-label="Close">✕</button>

        <div className="auth-modal-logo">
          <span style={{ fontSize: '2rem' }}>🌸</span>
          <span style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '1.8rem', color: '#d4006a', fontWeight: 500, display: 'block' }}>Lumière Paris</span>
        </div>

        <div className="auth-tabs">
          <button className={mode === 'login' ? 'on' : ''} onClick={() => switchMode('login')}>Sign In</button>
          <button className={mode === 'register' ? 'on' : ''} onClick={() => switchMode('register')}>Register</button>
        </div>

        <form className="auth-fields" onSubmit={submit}>
          {mode === 'register' && (
            <input className="cf-in" required placeholder="Full Name" value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })} />
          )}
          <input className="cf-in" required type="email" placeholder="Email Address" value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })} />
          <input className="cf-in" required type="password" minLength={6} placeholder="Password (min 6 chars)" value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })} />

          {status === 'error' && <p className="banner-err">{msg}</p>}
          {status === 'success' && <p className="banner-ok">🎉 {msg}</p>}

          <button type="submit" className="btn-pk wide" disabled={status === 'loading'} style={{ marginTop: '4px' }}>
            {status === 'loading' ? 'Please wait…' : mode === 'login' ? 'Sign In →' : 'Create Account →'}
          </button>
        </form>

        <p className="auth-hint-p">
          {mode === 'login'
            ? <>New here? <button className="auth-link" type="button" onClick={() => switchMode('register')}>Create account</button></>
            : <>Already a member? <button className="auth-link" type="button" onClick={() => switchMode('login')}>Sign in</button></>
          }
        </p>
        <p className="auth-demo">💡 Demo: demo@shop.test / password123</p>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   FOOTER
   ════════════════════════════════════════════════════════ */
function Footer() {
  const cols = [
    { h: 'Boutique', links: ['New Arrivals', 'Bestsellers', 'Gift Sets', 'Exclusives', 'Limited Editions'] },
    { h: 'Help', links: ['Track Order', 'Returns', 'FAQ', 'Contact Us', 'Store Locator'] },
    { h: 'Company', links: ['Our Story', 'Sustainability', 'Press Room', 'Careers', 'Affiliate Program'] },
  ];
  const socials = [
    { icon: '📸', label: 'Instagram' },
    { icon: '📌', label: 'Pinterest' },
    { icon: '▶️', label: 'YouTube' },
    { icon: '🐦', label: 'Twitter' },
  ];

  return (
    <footer className="footer" id="contact">
      <div className="footer-top">
        <div className="footer-brand">
          <div className="nav-logo" style={{ marginBottom: '4px' }}>
            <span className="logo-icon">🌸</span>
            <div>
              <span className="logo-name">Lumière</span>
              <span className="logo-sub">PARIS</span>
            </div>
          </div>
          <p className="footer-desc">
            Curating the world's finest fragrances since 2010. Each scent tells a story — find yours.
            Crafted in Grasse, bottled in Paris, loved across India.
          </p>
          <div className="footer-socials">
            {socials.map(s => (
              <a key={s.label} href="#contact" className="footer-social-btn" title={s.label}>
                {s.icon}
              </a>
            ))}
          </div>
        </div>

        {cols.map(col => (
          <div className="footer-col" key={col.h}>
            <h4>{col.h}</h4>
            <ul>
              {col.links.map(l => <li key={l}><a href="#contact">{l}</a></li>)}
            </ul>
          </div>
        ))}
      </div>

      <div className="footer-bottom">
        <span>© 2026 Lumière Paris · All rights reserved. Made with 🌸 for fragrance lovers.</span>
        <div className="footer-trust">
          {['🔒 SSL Secured', '💎 100% Authentic', '🎁 Gift Wrapping', '⭐ 4.9 / 5 Rated', '🇮🇳 Made for India'].map(t => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </div>
    </footer>
  );
}

/* ════════════════════════════════════════════════════════
   BACK TO TOP
   ════════════════════════════════════════════════════════ */
function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const fn = () => setShow(window.scrollY > 400);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);
  return (
    <button className={`back-top${show ? ' show' : ''}`} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top">
      ↑
    </button>
  );
}

/* ════════════════════════════════════════════════════════
   STOREFRONT
   ════════════════════════════════════════════════════════ */
/* ════════════════════════════════════════════════════════
   LAYOUT WRAPPER
   ════════════════════════════════════════════════════════ */
function MainLayout({ user, onLogout }) {
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(user);

  useEffect(() => { setCurrentUser(user); }, [user]);

  const addToCart = useCallback(p => {
    setCart(prev => {
      const found = prev.find(i => i.id === (p._id || p.id));
      const img = p.image || p.img;
      return found
        ? prev.map(i => i.id === (p._id || p.id) ? { ...i, qty: i.qty + 1 } : i)
        : [...prev, { ...p, id: p._id || p.id, img, qty: 1 }];
    });
    setCartOpen(true);
  }, []);

  const removeFromCart = useCallback(id => setCart(prev => prev.filter(i => i.id !== id)), []);
  const changeQty = useCallback((id, delta) => {
    setCart(prev => prev.map(i => i.id === id ? { ...i, qty: Math.max(1, i.qty + delta) } : i));
  }, []);

  const handleAuth = userObj => {
    setCurrentUser(userObj);
    localStorage.setItem('lumiere_user', JSON.stringify(userObj));
    setAuthOpen(false);
    window.location.reload(); // Quick way to sync other components
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('lumiere_user');
    onLogout();
  };

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  return (
    <div className="app">
      <Navbar
        cartCount={cartCount}
        onCartOpen={() => setCartOpen(true)}
        onAuthOpen={() => setAuthOpen(true)}
        user={currentUser}
        onLogout={handleLogout}
      />

      <main>
        <Outlet context={{ addToCart, user: currentUser }} />
      </main>

      <Footer />
      <BackToTop />

      {cartOpen && (
        <CartDrawer
          cart={cart}
          onClose={() => setCartOpen(false)}
          onRemove={removeFromCart}
          onQtyChange={changeQty}
        />
      )}

      {authOpen && (
        <AuthModal
          onClose={() => setAuthOpen(false)}
          onAuth={handleAuth}
        />
      )}
    </div>
  );
}

function Storefront() {
  const [products, setProducts] = useState([]);
  const { addToCart } = useOutletContext();

  useEffect(() => {
    const fetchProds = async () => {
      try {
        const res = await axios.get('/api/products');
        setProducts(res.data.length > 0 ? res.data : PERFUMES);
      } catch (err) {
        setProducts(PERFUMES);
      }
    };
    fetchProds();
  }, []);

  useReveal();

  return (
    <>
      <Hero products={products} onShop={() => { }} />
      <Marquee />
      <Collection products={products} onAdd={addToCart} />
      <BrandPromise />
      <Bestsellers products={products} onAdd={addToCart} />
      <OurStory />
      <GiftSection onAdd={addToCart} />
      <Testimonials />
      <Newsletter />
    </>
  );
}

export default function App() {
  const user = (() => {
    try { return JSON.parse(localStorage.getItem('lumiere_user')); } catch { return null; }
  })();

  const handleLogout = () => {
    localStorage.removeItem('lumiere_user');
    window.location.href = '/';
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout user={user} onLogout={handleLogout} />}>
          <Route index element={<Storefront />} />
          <Route path="orders" element={<UserOrders />} />
          <Route path="profile" element={<UserProfile />} />
        </Route>

        <Route path="/admin" element={<AdminLayout user={user} onLogout={handleLogout} />}>
          <Route index element={
            <div className="admin-dashboard-intro">
              <div className="admin-view-header">
                <h3>Overview</h3>
              </div>
              <div className="dashboard-stats">
                <div className="stat-card">
                  <span className="label">Total Products</span>
                  <span className="value">24</span>
                </div>
                <div className="stat-card">
                  <span className="label">Categories</span>
                  <span className="value">6</span>
                </div>
                <div className="stat-card">
                  <span className="label">Orders Today</span>
                  <span className="value">12</span>
                </div>
                <div className="stat-card">
                  <span className="label">Revenue</span>
                  <span className="value">₹45k</span>
                </div>
              </div>
              <div className="admin-card">
                <h4 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '1.6rem', marginTop: 0 }}>Welcome to Lumière Admin</h4>
                <p style={{ color: '#666', lineHeight: 1.6 }}>
                  This is your control center. Use the sidebar to navigate to Products to add new fragrances to your collection, or Categories to manage fragrance families.
                </p>
                <p style={{ color: '#666', lineHeight: 1.6 }}>
                  Changes made here will instantly reflect on the main storefront.
                </p>
              </div>
            </div>
          } />
          <Route path="categories" element={<AdminCategories user={user} />} />
          <Route path="products" element={<AdminProducts user={user} />} />
          <Route path="orders" element={<AdminOrders user={user} />} />
          <Route path="users" element={<AdminUsers user={user} />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

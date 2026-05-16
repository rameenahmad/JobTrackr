import { useRef, useEffect, useState } from 'react';
import { Briefcase } from 'lucide-react';

const CARDS = [
  {
    company: 'Google',
    role: 'Software Engineer',
    status: 'Interview',
    top: '12%', left: '8%',
    tint: 'rgba(139,92,246,0.25)',
    badge: { bg: 'rgba(139,92,246,0.35)', color: '#c4b5fd' },
    depth: 0.06,
  },
  {
    company: 'Apple',
    role: 'iOS Developer',
    status: 'Offer 🎉',
    top: '38%', left: '55%',
    tint: 'rgba(16,185,129,0.25)',
    badge: { bg: 'rgba(16,185,129,0.35)', color: '#6ee7b7' },
    depth: 0.10,
  },
  {
    company: 'Stripe',
    role: 'Backend Engineer',
    status: 'Applied',
    top: '62%', left: '5%',
    tint: 'rgba(59,130,246,0.25)',
    badge: { bg: 'rgba(59,130,246,0.35)', color: '#93c5fd' },
    depth: 0.04,
  },
  {
    company: 'Figma',
    role: 'Design Engineer',
    status: 'Wishlist',
    top: '76%', left: '52%',
    tint: 'rgba(236,72,153,0.25)',
    badge: { bg: 'rgba(236,72,153,0.35)', color: '#f9a8d4' },
    depth: 0.13,
  },
  {
    company: 'Netflix',
    role: 'Full Stack Engineer',
    status: 'Interview',
    top: '50%', left: '28%',
    tint: 'rgba(249,115,22,0.25)',
    badge: { bg: 'rgba(249,115,22,0.35)', color: '#fdba74' },
    depth: 0.07,
  },
];

const ORBS = [
  { size: 288, bg: 'rgba(96,165,250,0.20)', top: '-60px', left: '-60px', depth: 0.05 },
  { size: 384, bg: 'rgba(99,102,241,0.15)', bottom: '-80px', right: '-80px', depth: 0.09 },
  { size: 192, bg: 'rgba(34,211,238,0.10)', top: '40%', left: '35%', depth: 0.03 },
];

function useParallax(panelRef) {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    const handleMove = (e) => {
      const rect = el.getBoundingClientRect();
      setMouse({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        w: rect.width,
        h: rect.height,
      });
    };
    el.addEventListener('mousemove', handleMove);
    return () => el.removeEventListener('mousemove', handleMove);
  }, []);

  const getTransform = (depth) => {
    if (!mouse.w) return 'translate(0px, 0px)';
    const ox = (mouse.x / mouse.w - 0.5) * depth * 120;
    const oy = (mouse.y / mouse.h - 0.5) * depth * 120;
    return `translate(${ox}px, ${oy}px)`;
  };

  return { mouse, getTransform };
}

export default function AuthLeftPanel() {
  const panelRef = useRef(null);
  const { mouse, getTransform } = useParallax(panelRef);

  const DOTS_COLS = 10;
  const DOTS_ROWS = 8;
  const dots = [];
  for (let r = 0; r < DOTS_ROWS; r++) {
    for (let c = 0; c < DOTS_COLS; c++) {
      const idx = r * DOTS_COLS + c;
      const size = idx % 5 === 0 ? 3 : 2;
      const opacities = [0.30, 0.45, 0.60];
      const opacity = opacities[idx % 3];
      dots.push({ r, c, size, opacity });
    }
  }

  return (
    <div
      ref={panelRef}
      className="relative hidden lg:flex flex-col flex-1 overflow-hidden select-none"
      style={{
        background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #1d4ed8 100%)',
      }}
    >
      {/* Orbs */}
      {ORBS.map((orb, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            zIndex: 0,
            width: orb.size,
            height: orb.size,
            background: orb.bg,
            borderRadius: '50%',
            filter: 'blur(64px)',
            top: orb.top,
            left: orb.left,
            bottom: orb.bottom,
            right: orb.right,
            transform: getTransform(orb.depth),
            transition: 'transform 0.12s ease-out',
            pointerEvents: 'none',
          }}
        />
      ))}

      {/* Dot Grid */}
      <div
        style={{
          position: 'absolute',
          zIndex: 1,
          top: 0, left: 0,
          width: '100%', height: '100%',
          transform: getTransform(0.02),
          transition: 'transform 0.12s ease-out',
          pointerEvents: 'none',
        }}
      >
        {dots.map((d, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${d.c * 13 + 6}%`,
              top: `${d.r * 13 + 4}%`,
              width: d.size,
              height: d.size,
              borderRadius: '50%',
              background: 'white',
              opacity: d.opacity,
            }}
          />
        ))}
      </div>

      {/* Spotlight */}
      <div
        style={{
          position: 'absolute',
          zIndex: 2,
          width: 480,
          height: 480,
          pointerEvents: 'none',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99,102,241,0.35) 0%, transparent 70%)',
          top: mouse.y ?? '50%',
          left: mouse.x ?? '50%',
          transform: 'translate(-50%, -50%)',
          transition: 'top 0.08s ease-out, left 0.08s ease-out',
        }}
      />

      {/* Floating Job Cards */}
      {CARDS.map((card, i) => (
        <FloatingCard key={i} card={card} getTransform={getTransform} />
      ))}

      {/* Branding Block — top aligned */}
      <div
        style={{
          position: 'absolute',
          zIndex: 10,
          top: 40,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        <BrandingBlock getTransform={getTransform} />
      </div>

      {/* Bottom Hint */}
      <div
        style={{
          position: 'absolute',
          bottom: 24,
          left: 0,
          right: 0,
          textAlign: 'center',
          color: 'rgba(255,255,255,0.40)',
          fontSize: 13,
          zIndex: 10,
          pointerEvents: 'none',
        }}
      >
        ↔ Move your mouse around
      </div>
    </div>
  );
}

function BrandingBlock({ getTransform }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 16,
        transform: getTransform(0.015),
        transition: 'transform 0.12s ease-out',
      }}
    >
      {/* Logo */}
      <div style={{
        width: 64, height: 64,
        background: 'white',
        borderRadius: 16,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
      }}>
        <Briefcase size={32} style={{ color: '#4338ca' }} />
      </div>

      {/* Headline */}
      <div>
        <h2 style={{ color: 'white', fontSize: 28, fontWeight: 700, lineHeight: 1.2, margin: 0 }}>
          Your job search,{' '}
          <span style={{ color: '#a5b4fc' }}>organized.</span>
        </h2>
      </div>

      {/* Subtext */}
      <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: 15, margin: 0, maxWidth: 280 }}>
        Track every application in one beautiful, distraction-free workspace.
      </p>
    </div>
  );
}

function FloatingCard({ card, getTransform }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'absolute',
        top: card.top,
        left: card.left,
        zIndex: 5,
        padding: '10px 14px',
        borderRadius: 12,
        backdropFilter: 'blur(12px)',
        background: card.tint,
        border: hovered ? '1px solid rgba(255,255,255,0.30)' : '1px solid rgba(255,255,255,0.15)',
        boxShadow: hovered ? '0 8px 32px rgba(0,0,0,0.35)' : '0 2px 12px rgba(0,0,0,0.20)',
        transform: `${getTransform(card.depth)} ${hovered ? 'scale(1.05)' : 'scale(1)'}`,
        transition: 'transform 0.12s ease-out, box-shadow 0.2s ease, border 0.2s ease',
        minWidth: 160,
        cursor: 'default',
      }}
    >
      <div style={{ color: 'white', fontWeight: 700, fontSize: 13, marginBottom: 2 }}>
        {card.company}
      </div>
      <div style={{ color: 'rgba(255,255,255,0.65)', fontSize: 12, marginBottom: 8 }}>
        {card.role}
      </div>
      <span style={{
        display: 'inline-block',
        background: card.badge.bg,
        color: card.badge.color,
        fontSize: 11,
        fontWeight: 600,
        padding: '2px 8px',
        borderRadius: 999,
      }}>
        {card.status}
      </span>
    </div>
  );
}

'use client';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

const SandScene = dynamic(() => import('@/components/SandScene'), { ssr: false });
const Section2  = dynamic(() => import('@/components/Section2'), { ssr: false });
const Section3  = dynamic(() => import('@/components/Section3'), { ssr: false });

export default function Home() {
  const [scrollY, setScrollY] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);

  useEffect(() => {
    function onScroll() { setScrollY(window.scrollY); }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const scrollProgress = Math.min(Math.max(scrollY / vh, 0), 1);
  const section2Active = scrollProgress > 0.85;
  const section3Active = galleryOpen;

  // Overlay grows from 23vh → 100vh over first screen
  const overlayHeight = `${23 + 77 * scrollProgress}vh`;

  // Which section is foregrounded (for quote text)
  const section = galleryOpen ? 2 : scrollY < 0.4 * vh ? 0 : 1;

  return (
    <>
      <SandScene scrollProgress={scrollProgress} section={section} />

      {/* Sand overlay */}
      <div style={{
        position: 'fixed', bottom: 0, left: 0, right: 0,
        height: overlayHeight,
        background: 'rgba(200, 171, 122, 0.30)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        zIndex: 5,
        pointerEvents: 'none',
        transition: 'height 0.05s linear',
      }} />

      {/* Down arrow — S1 only */}
      {scrollProgress < 0.5 && (
        <button
          onClick={() => window.scrollTo({ top: vh, behavior: 'smooth' })}
          style={{
            position: 'fixed', bottom: 36, right: 36, zIndex: 30,
            width: 48, height: 48, borderRadius: '50%',
            border: '1px solid rgba(255,251,245,0.45)',
            background: 'rgba(255,251,245,0.08)',
            backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            opacity: scrollProgress > 0.3 ? 0 : 1,
            transition: 'border-color 0.2s, background 0.2s, opacity 0.4s',
          }}
          onMouseOver={e => { e.currentTarget.style.borderColor = 'rgba(255,251,245,0.9)'; e.currentTarget.style.background = 'rgba(255,251,245,0.15)'; }}
          onMouseOut={e => { e.currentTarget.style.borderColor = 'rgba(255,251,245,0.45)'; e.currentTarget.style.background = 'rgba(255,251,245,0.08)'; }}
          aria-label="Scroll to next section"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M9 3.5V14.5M9 14.5L4 9.5M9 14.5L14 9.5" stroke="rgba(255,251,245,0.85)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      )}

      <Section2 visible={section2Active} onGallery={() => setGalleryOpen(true)} galleryOpen={galleryOpen} onBack={() => setGalleryOpen(false)} />
      <Section3 visible={section3Active} onClose={() => setGalleryOpen(false)} />

      {/* Scrollable spacer — 2 screens */}
      <div style={{ height: '200vh', position: 'relative', pointerEvents: 'none' }}>
        <section style={{ height: '100vh' }} />
        <section style={{ height: '100vh', pointerEvents: 'auto' }} />
      </div>
    </>
  );
}

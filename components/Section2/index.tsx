'use client';

import { useState } from 'react';
import { useAppStore } from '@/store/appStore';
import dynamic from 'next/dynamic';

const ModelThumbnail = dynamic(() => import('./ModelThumbnail'), { ssr: false });
const ModelViewer    = dynamic(() => import('./ModelViewer'), { ssr: false });
const MaterialChat   = dynamic(() => import('./MaterialChat'), { ssr: false });
const PosterModal    = dynamic(() => import('./PosterModal'), { ssr: false });

const CHAIRS = [
  { id: 1, name: 'Form I' },
  { id: 2, name: 'Form II' },
  { id: 3, name: 'Form III' },
  { id: 4, name: 'Form IV' },
  { id: 5, name: 'Form V' },
  { id: 6, name: 'Form VI' },
  { id: 7, name: 'Form VII' },
];

function ActionButton({ label, onClick, primary }: { label: string; onClick: () => void; primary?: boolean }) {
  return (
    <button onClick={onClick} style={{
      background: primary ? 'rgba(255,251,245,0.10)' : 'none',
      border: `1px solid ${primary ? 'rgba(255,251,245,0.28)' : 'rgba(255,251,245,0.14)'}`,
      borderRadius: 3, padding: '8px 18px',
      color: primary ? 'rgba(255,251,245,0.82)' : 'rgba(255,251,245,0.4)',
      fontSize: 9, letterSpacing: '2.5px', textTransform: 'uppercase',
      fontFamily: 'Helvetica, Arial, sans-serif', fontWeight: 300,
      cursor: 'pointer', transition: 'background 0.2s, border-color 0.2s, color 0.2s',
      whiteSpace: 'nowrap',
    }}
      onMouseOver={e => {
        e.currentTarget.style.background = 'rgba(255,251,245,0.16)';
        e.currentTarget.style.color = 'rgba(255,251,245,0.9)';
        e.currentTarget.style.borderColor = 'rgba(255,251,245,0.5)';
      }}
      onMouseOut={e => {
        e.currentTarget.style.background = primary ? 'rgba(255,251,245,0.10)' : 'none';
        e.currentTarget.style.color = primary ? 'rgba(255,251,245,0.82)' : 'rgba(255,251,245,0.4)';
        e.currentTarget.style.borderColor = primary ? 'rgba(255,251,245,0.28)' : 'rgba(255,251,245,0.14)';
      }}
    >{label}</button>
  );
}

export default function Section2({ visible, onGallery, galleryOpen, onBack }: { visible: boolean; onGallery?: () => void; galleryOpen?: boolean; onBack?: () => void }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [showPoster, setShowPoster] = useState(false);
  const messages = useAppStore(s => s.messages);
  const materialId = useAppStore(s => s.materialId);
  const materialInsight = useAppStore(s => s.materialInsight);
  const lastUserPrompt = [...messages].reverse().find(m => m.role === 'user')?.content ?? '';

  function handleSelect(i: number) {
    setSelected(prev => (prev === i ? null : i));
  }

  const selectedChair = selected !== null ? CHAIRS[selected] : null;

  return (
    <>
      <div style={{
        position: 'fixed', inset: 0, zIndex: 10,
        display: 'grid',
        gridTemplateColumns: '220px 1fr 450px',
        gridTemplateRows: '1fr',
        gap: 20,
        padding: '56px 36px 48px',
        opacity: visible ? 1 : 0,
        transform: visible ? 'none' : 'translateY(18px)',
        transition: 'opacity 0.7s cubic-bezier(0.22,1,0.36,1), transform 0.7s cubic-bezier(0.22,1,0.36,1)',
        pointerEvents: visible ? 'auto' : 'none',
      }}>

        {/* ── Left: vertical model selector ── */}
        <div style={{
          display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 16,
          opacity: visible ? 1 : 0,
          transform: visible ? 'none' : 'translateX(-20px)',
          transition: 'opacity 0.6s 0.12s cubic-bezier(0.22,1,0.36,1), transform 0.6s 0.12s cubic-bezier(0.22,1,0.36,1)',
          minWidth: 0, overflowY: 'auto', overflowX: 'hidden',
          alignSelf: 'center',
        }}>
          <span style={{
            color: 'rgba(255,251,245,0.45)', fontSize: 10, letterSpacing: '3px',
            fontFamily: 'Helvetica, Arial, sans-serif', fontWeight: 300,
            textTransform: 'uppercase', flexShrink: 0,
          }}>Collection</span>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {CHAIRS.map((chair, i) => (
              <ModelThumbnail
                key={chair.id}
                id={chair.id}
                name={chair.name}
                selected={selected === i}
                onClick={() => handleSelect(i)}
              />
            ))}
          </div>
        </div>

        {/* ── Center: 3D viewer ── */}
        <div style={{
          opacity: visible ? 1 : 0,
          transition: 'opacity 0.6s 0.08s cubic-bezier(0.22,1,0.36,1)',
          minWidth: 0, minHeight: 0,
        }}>
          <ModelViewer selectedIndex={selected} />
        </div>

        {/* ── Right: AI material chat ── */}
        <div style={{
          height: '70vh', alignSelf: 'center',
          background: 'rgba(255,251,245,0.05)',
          border: '1px solid rgba(255,251,245,0.10)',
          borderRadius: 4,
          overflow: 'hidden',
          opacity: visible ? 1 : 0,
          transform: visible ? 'none' : 'translateX(20px)',
          transition: 'opacity 0.6s 0.16s cubic-bezier(0.22,1,0.36,1), transform 0.6s 0.16s cubic-bezier(0.22,1,0.36,1)',
        }}>
          <MaterialChat />
        </div>

      </div>

      {/* ── Bottom-right action buttons ── */}
      <div style={{
        position: 'fixed', bottom: 36, right: 36, zIndex: 20,
        display: 'flex', gap: 10, alignItems: 'center',
        opacity: visible ? 1 : 0,
        transform: visible ? 'none' : 'translateY(10px)',
        transition: 'opacity 0.6s 0.2s cubic-bezier(0.22,1,0.36,1), transform 0.6s 0.2s cubic-bezier(0.22,1,0.36,1)',
        pointerEvents: visible ? 'auto' : 'none',
      }}>
        {galleryOpen
          ? <ActionButton label="Back" onClick={() => onBack?.()} />
          : <ActionButton label="Gallery" onClick={() => onGallery?.()} />
        }
        <ActionButton
          label="Create Poster"
          primary
          onClick={() => {
            if (!selectedChair) {
              alert('Please select a chair form first.');
              return;
            }
            setShowPoster(true);
          }}
        />
      </div>

      {/* ── Poster modal ── */}
      {showPoster && selectedChair && (
        <PosterModal
          chairId={selectedChair.id}
          chairName={selectedChair.name}
          materialId={materialId}
          userPrompt={lastUserPrompt}
          insight={materialInsight ?? ''}
          onClose={() => setShowPoster(false)}
        />
      )}
    </>
  );
}

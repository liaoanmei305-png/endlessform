'use client';

import { useState } from 'react';
import { useAppStore } from '@/store/appStore';

const TOTAL_SLOTS = 9;
const SCALE = 1.18;
const EASE = 'cubic-bezier(0.22,1,0.36,1)';

function GalleryCard({ index, poster, selected, onClick }: {
  index: number;
  poster?: { imageUrl: string | null; date: string; number: number; prompt: string };
  selected: boolean;
  onClick: () => void;
}) {
  const hasContent = !!poster;
  const noStr = poster ? `NO.${String(poster.number).padStart(3, '0')}` : null;

  return (
    <div
      onClick={onClick}
      style={{
        flexShrink: 0,
        cursor: 'pointer',
        position: 'relative',
        width: 'calc(80vw / 9)',
        transform: selected ? `scale(${SCALE})` : 'scale(1)',
        transition: `transform 0.45s ${EASE}`,
        zIndex: selected ? 10 : 1,
        transformOrigin: 'bottom center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {/* Label above — only for poster cards when selected */}
      {hasContent && (
        <div style={{
          height: 56,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          paddingBottom: 8,
          opacity: selected ? 1 : 0,
          transform: selected ? 'none' : 'translateY(5px)',
          transition: `opacity 0.3s ease, transform 0.3s ease`,
          pointerEvents: 'none',
        }}>
          <span style={{
            color: 'rgba(60,40,20,0.80)',
            fontSize: 10,
            fontFamily: '"Playfair Display", Georgia, serif',
            fontStyle: 'italic',
            letterSpacing: '0.4px',
            lineHeight: 1.7,
            textAlign: 'center',
            whiteSpace: 'nowrap',
          }}>
            {poster!.date}<br />
            {noStr}<br />
            {poster!.prompt
              ? poster!.prompt.length > 18
                ? poster!.prompt.slice(0, 18) + '…'
                : poster!.prompt
              : '—'}
          </span>
        </div>
      )}

      {/* Card */}
      <div style={{
        width: '100%',
        height: 'calc(80vw / 9 * 1.36)',
        overflow: 'hidden',
        boxShadow: selected
          ? '0 16px 48px rgba(0,0,0,0.32)'
          : '0 4px 16px rgba(0,0,0,0.12)',
        transition: `box-shadow 0.45s ${EASE}`,
        flexShrink: 0,
      }}>
        {poster?.imageUrl ? (
          <img
            src={poster.imageUrl}
            alt={noStr ?? ''}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        ) : (
          <div style={{
            width: '100%', height: '100%',
            background: 'rgba(255,251,245,0.18)',
            border: '1px solid rgba(255,251,245,0.22)',
          }} />
        )}
      </div>
    </div>
  );
}

export default function Section3({ visible, onClose }: { visible: boolean; onClose?: () => void }) {
  const posterGallery = useAppStore(s => s.posterGallery);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  function handleClick(i: number) {
    setSelectedIndex(prev => prev === i ? null : i);
  }

  const selectedPoster = selectedIndex !== null ? posterGallery[selectedIndex] : null;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 15,
      background: 'rgba(210,185,140,0.92)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      opacity: visible ? 1 : 0,
      transform: visible ? 'none' : 'translateY(20px)',
      transition: `opacity 0.7s ${EASE}, transform 0.7s ${EASE}`,
      pointerEvents: visible ? 'auto' : 'none',
      display: 'flex', flexDirection: 'column',
    }}>

      {/* Quote — top-right */}
      <div style={{
        position: 'absolute', top: 28, right: 32, zIndex: 20,
        color: 'rgba(80,60,35,0.88)',
        pointerEvents: 'none', userSelect: 'none',
        textAlign: 'right',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.6s 0.2s',
      }}>
        <p style={{
          margin: 0,
          fontFamily: '"Playfair Display", "Georgia", serif',
          fontSize: 45, lineHeight: 1.45,
          letterSpacing: '0.02em', fontStyle: 'italic', fontWeight: 400, opacity: 0.90,
          whiteSpace: 'nowrap',
        }}>
          Reason and emotion together form humanity;<br />
          the past and the future together form a life.
        </p>
      </div>

      {/* Centered horizontal gallery strip */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'flex-end',
          gap: 'calc(80vw / 9 * 0.08)',
          width: '80vw',
          overflow: 'visible',
        }}>
          {Array.from({ length: TOTAL_SLOTS }, (_, i) => (
            <GalleryCard
              key={i}
              index={i}
              poster={posterGallery[i] ? {
                imageUrl: posterGallery[i].imageUrl,
                date: posterGallery[i].date,
                number: posterGallery[i].number,
                prompt: posterGallery[i].prompt,
              } : undefined}
              selected={selectedIndex === i}
              onClick={() => handleClick(i)}
            />
          ))}
        </div>
      </div>

      {/* Selected poster's poetic insight — bottom caption area */}
      <div style={{
        position: 'absolute', left: '50%', bottom: 48,
        transform: 'translateX(-50%)',
        maxWidth: 'min(640px, 80vw)', width: '100%',
        textAlign: 'center', pointerEvents: 'none', padding: '0 24px',
        opacity: selectedPoster?.insight ? 1 : 0,
        transition: 'opacity 0.4s ease',
      }}>
        <p style={{
          margin: 0,
          color: 'rgba(70,50,25,0.82)',
          fontFamily: '"Playfair Display", Georgia, serif',
          fontStyle: 'italic', fontSize: 17, lineHeight: 1.7,
          letterSpacing: '0.2px',
        }}>
          {selectedPoster?.insight || ''}
        </p>
      </div>
    </div>
  );
}

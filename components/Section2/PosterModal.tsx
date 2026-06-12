'use client';

import { useRef, useState, useEffect } from 'react';
import { useAppStore } from '@/store/appStore';
import { MATERIALS } from '@/lib/materials';

// ── Material tint palette ─────────────────────────────────────────────────────
const CATEGORY_TINT: Record<string, { sky0: string; sky1: string; sand0: string; sand1: string }> = {
  leather:  { sky0: '#c9b898', sky1: '#b09060', sand0: '#b08850', sand1: '#8a6030' },
  metal:    { sky0: '#b8bfc4', sky1: '#8a96a0', sand0: '#9aa4a8', sand1: '#707880' },
  wood:     { sky0: '#c4b48a', sky1: '#a08855', sand0: '#b09050', sand1: '#8a6e35' },
  stone:    { sky0: '#c0bab0', sky1: '#9a9488', sand0: '#a89e90', sand1: '#80786c' },
  fabric:   { sky0: '#c8c0a8', sky1: '#a09070', sand0: '#b0a880', sand1: '#888058' },
  ceramic:  { sky0: '#c4c8cc', sky1: '#9ca4aa', sand0: '#b0b8be', sand1: '#88929a' },
  organic:  { sky0: '#b8c4a0', sky1: '#8ca070', sand0: '#a0b080', sand1: '#7a8860' },
  default:  { sky0: '#d4c8a8', sky1: '#c9b87a', sand0: '#c9af6e', sand1: '#a08540' },
};

// ── Sand background ───────────────────────────────────────────────────────────
function drawSandBackground(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  tint: typeof CATEGORY_TINT['default'],
) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, H * 0.55);
  skyGrad.addColorStop(0, tint.sky0);
  skyGrad.addColorStop(1, tint.sky1);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, H * 0.55);

  const sandGrad = ctx.createLinearGradient(0, H * 0.45, 0, H);
  sandGrad.addColorStop(0, tint.sand0);
  sandGrad.addColorStop(0.5, tint.sand1);
  sandGrad.addColorStop(1, shiftColor(tint.sand1, -15));
  ctx.fillStyle = sandGrad;
  ctx.fillRect(0, H * 0.45, W, H * 0.55);

  const horizGrad = ctx.createLinearGradient(0, H * 0.42, 0, H * 0.60);
  horizGrad.addColorStop(0, 'rgba(0,0,0,0)');
  horizGrad.addColorStop(0.5, 'rgba(0,0,0,0.08)');
  horizGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = horizGrad;
  ctx.fillRect(0, H * 0.42, W, H * 0.18);

  // Dune curves
  ctx.save();
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    const yBase = H * (0.52 + i * 0.09);
    ctx.moveTo(0, yBase);
    ctx.bezierCurveTo(W * 0.25, yBase - 28 - i * 7, W * 0.7, yBase + 18 + i * 4, W, yBase - 12);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
    ctx.globalAlpha = 0.14 + i * 0.02;
    ctx.fillStyle = darkenHex(tint.sand1, i * 10);
    ctx.fill();
  }
  ctx.restore();

  // Vignette
  const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.12, W / 2, H / 2, H * 0.82);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.52)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
}

function shiftColor(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amount));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 0xff) + amount));
  const b = Math.max(0, Math.min(255, (n & 0xff) + amount));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

function darkenHex(hex: string, amount: number): string {
  return shiftColor(hex, -amount);
}

// ── Poster compositor ─────────────────────────────────────────────────────────
async function buildPosterCanvas(
  chairDataUrl: string | null,
  serialNo: number,
  category: string,
): Promise<HTMLCanvasElement> {
  const W = 800, H = 1120;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const tint = CATEGORY_TINT[category] ?? CATEGORY_TINT.default;
  drawSandBackground(ctx, W, H, tint);

  if (chairDataUrl) {
    const chair = await loadImage(chairDataUrl);
    const boxW = 680, boxH = 780;
    const destCx = W / 2, destCy = H / 2 - 30;

    // Contain-fit into boxW×boxH, centered on poster
    const imgAspect = chair.naturalWidth / chair.naturalHeight;
    const boxAspect = boxW / boxH;
    let drawW: number, drawH: number;
    if (imgAspect > boxAspect) {
      drawW = boxW; drawH = boxW / imgAspect;
    } else {
      drawH = boxH; drawW = boxH * imgAspect;
    }

    // Shadow ellipse
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.filter = 'blur(18px)';
    ctx.fillStyle = darkenHex(tint.sand1, 20);
    ctx.beginPath();
    ctx.ellipse(destCx, destCy + drawH / 2 + 10, drawW * 0.38, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.globalAlpha = 1;
    ctx.drawImage(chair, destCx - drawW / 2, destCy - drawH / 2, drawW, drawH);
  }

  // Top-left: ENDLESSFORM
  ctx.save();
  ctx.fillStyle = 'rgba(255,251,245,0.88)';
  ctx.font = '300 11px Helvetica, Arial, sans-serif';
  ctx.letterSpacing = '5px';
  ctx.textAlign = 'left';
  ctx.fillText('ENDLESSFORM', 44, 52);
  ctx.strokeStyle = 'rgba(255,251,245,0.25)';
  ctx.lineWidth = 0.5;
  ctx.beginPath(); ctx.moveTo(44, 63); ctx.lineTo(220, 63); ctx.stroke();
  ctx.restore();

  // Bottom-left: serial + large quote
  const noStr = `NO.${String(serialNo).padStart(3, '0')}`;
  const quoteLines = ['Reason and emotion together', 'form humanity; the past and', 'the future together form a life.'];

  ctx.save();
  ctx.fillStyle = 'rgba(255,251,245,0.42)';
  ctx.font = '300 12px Helvetica, Arial, sans-serif';
  ctx.letterSpacing = '3px';
  ctx.textAlign = 'left';
  ctx.fillText(noStr, 44, H - 164);

  ctx.strokeStyle = 'rgba(255,251,245,0.18)';
  ctx.lineWidth = 0.5;
  ctx.beginPath(); ctx.moveTo(44, H - 152); ctx.lineTo(260, H - 152); ctx.stroke();

  ctx.fillStyle = 'rgba(255,251,245,0.90)';
  ctx.font = 'italic 400 26px Georgia, serif';
  ctx.letterSpacing = '0.3px';
  quoteLines.forEach((line, i) => ctx.fillText(line, 44, H - 122 + i * 36));
  ctx.restore();

  // Bottom-right: year
  ctx.save();
  ctx.fillStyle = 'rgba(255,251,245,0.25)';
  ctx.font = '300 9px Helvetica, Arial, sans-serif';
  ctx.letterSpacing = '2px';
  ctx.textAlign = 'right';
  ctx.fillText(String(new Date().getFullYear()), W - 44, H - 44);
  ctx.restore();

  return canvas;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// ── Main modal ────────────────────────────────────────────────────────────────
interface Props {
  chairId: number;
  chairName: string;
  materialId: string | null;
  onClose: () => void;
  userPrompt?: string;
}

export default function PosterModal({ chairId, chairName, materialId, onClose, userPrompt = '' }: Props) {
  const { addPoster, posterCount, captureChair } = useAppStore();
  const serialNo = posterCount + 1;

  const materialDef = MATERIALS.find(m => m.id === materialId);
  const category = materialDef?.category ?? 'default';

  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<'compositing' | 'done'>('compositing');
  const [saved, setSaved] = useState(false);
  const built = useRef(false);

  useEffect(() => {
    if (built.current) return;
    built.current = true;

    const chairDataUrl = captureChair?.() ?? null;
    buildPosterCanvas(chairDataUrl, serialNo, category).then(canvas => {
      setPosterUrl(canvas.toDataURL('image/jpeg', 0.93));
      setStatus('done');
    });
  }, []);

  function handleSave() {
    if (!posterUrl || saved) return;
    setSaved(true);
    const today = new Date();
    const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`;
    addPoster({
      id: `poster-${Date.now()}`,
      chairName,
      imageUrl: posterUrl,
      prompt: userPrompt,
      date: dateStr,
      number: serialNo,
    });
  }

  function handleDownload() {
    if (!posterUrl) return;
    const a = document.createElement('a');
    a.href = posterUrl;
    a.download = `endlessform-${String(serialNo).padStart(3, '0')}.jpg`;
    a.click();
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      background: 'rgba(200,180,140,0.45)',
      backdropFilter: 'blur(24px)',
      WebkitBackdropFilter: 'blur(24px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }} onClick={onClose}>
      <div style={{
        position: 'relative',
        display: 'flex', flexDirection: 'row', alignItems: 'flex-start', gap: 32,
        padding: '32px 36px 28px',
        background: 'rgba(240,232,215,0.55)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid rgba(200,180,140,0.35)',
        borderRadius: 8,
        boxShadow: '0 28px 80px rgba(60,40,10,0.30)',
        maxHeight: '92vh',
      }} onClick={e => e.stopPropagation()}>

        {/* Left: poster image */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {status !== 'done' && (
            <div style={{
              width: 400, height: 560,
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              gap: 14, background: 'rgba(200,180,140,0.18)', borderRadius: 4,
            }}>
              <div style={{
                width: 18, height: 18, borderRadius: '50%',
                border: '1.5px solid rgba(120,90,40,0.2)',
                borderTopColor: 'rgba(100,70,25,0.75)',
                animation: 'spin 0.8s linear infinite',
              }} />
              <span style={{
                color: 'rgba(70,50,20,0.55)', fontSize: 11,
                fontFamily: 'Helvetica, Arial, sans-serif', letterSpacing: '0.5px',
              }}>Compositing poster…</span>
            </div>
          )}
          {posterUrl && (
            <img
              src={posterUrl}
              alt="Poster"
              style={{
                width: 400,
                height: 'auto',
                borderRadius: 4,
                boxShadow: '0 12px 48px rgba(60,40,10,0.35)',
                display: 'block',
              }}
            />
          )}
        </div>

        {/* Right: controls */}
        <div style={{
          display: 'flex', flexDirection: 'column', gap: 20,
          minWidth: 180, paddingTop: 4,
        }}>
          {/* Header + close */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{
              color: 'rgba(70,50,20,0.45)', fontSize: 9, letterSpacing: '3px',
              fontFamily: 'Helvetica, Arial, sans-serif', textTransform: 'uppercase',
            }}>Create Poster</span>
            <button onClick={onClose} style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: 'rgba(70,50,20,0.35)', fontSize: 20, lineHeight: 1, padding: 0, marginLeft: 24,
            }}>×</button>
          </div>

          {status === 'done' && (
            <>
              <div style={{ height: 1, background: 'rgba(160,130,70,0.18)' }} />

              {materialDef && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{
                    color: 'rgba(70,50,20,0.38)', fontSize: 9, letterSpacing: '2.5px',
                    fontFamily: 'Helvetica, Arial, sans-serif', textTransform: 'uppercase',
                  }}>Material</span>
                  <span style={{
                    color: 'rgba(70,50,20,0.72)', fontSize: 12,
                    fontFamily: '"Playfair Display", Georgia, serif', fontStyle: 'italic',
                  }}>{materialDef.label}</span>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span style={{
                  color: 'rgba(70,50,20,0.38)', fontSize: 9, letterSpacing: '2.5px',
                  fontFamily: 'Helvetica, Arial, sans-serif', textTransform: 'uppercase',
                }}>Number</span>
                <span style={{
                  color: 'rgba(70,50,20,0.72)', fontSize: 12,
                  fontFamily: 'Helvetica, Arial, sans-serif', letterSpacing: '1px',
                }}>NO.{String(serialNo).padStart(3, '0')}</span>
              </div>

              <div style={{ height: 1, background: 'rgba(160,130,70,0.18)' }} />

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <Btn
                  label={saved ? 'Saved ✓' : 'Save to Gallery'}
                  primary
                  disabled={saved}
                  onClick={handleSave}
                />
                <Btn label="Download" onClick={handleDownload} />
                <Btn label="Close" onClick={onClose} />
              </div>
            </>
          )}
        </div>

        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    </div>
  );
}

function Btn({ label, onClick, primary, disabled }: {
  label: string; onClick: () => void; primary?: boolean; disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        background: primary ? 'rgba(100,75,35,0.14)' : 'none',
        border: `1px solid ${primary ? 'rgba(100,75,35,0.30)' : 'rgba(100,75,35,0.16)'}`,
        borderRadius: 3, padding: '9px 0', width: '100%',
        color: disabled ? 'rgba(70,50,20,0.30)' : primary ? 'rgba(60,40,15,0.82)' : 'rgba(60,40,15,0.45)',
        fontSize: 9, letterSpacing: '2.5px', textTransform: 'uppercase',
        fontFamily: 'Helvetica, Arial, sans-serif',
        cursor: disabled ? 'default' : 'pointer',
        transition: 'background 0.2s, color 0.2s',
      }}
      onMouseOver={e => { if (!disabled) e.currentTarget.style.background = 'rgba(100,75,35,0.22)'; }}
      onMouseOut={e => { e.currentTarget.style.background = primary ? 'rgba(100,75,35,0.14)' : 'none'; }}
    >{label}</button>
  );
}

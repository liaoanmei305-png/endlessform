'use client';

import { useRef, useState, useEffect } from 'react';
import { useAppStore } from '@/store/appStore';
import { MATERIALS, getMaterialPath } from '@/lib/materials';

// ── Material-derived background tint ──────────────────────────────────────────
type Tint = { sky0: string; sky1: string; sand0: string; sand1: string };

// Shared harmonious "sand" anchor — every poster lives in this warm family.
const BASE_SAND = {
  sky0:  [212, 200, 168] as [number, number, number],
  sky1:  [201, 184, 122] as [number, number, number],
  sand0: [201, 175, 110] as [number, number, number],
  sand1: [160, 133,  64] as [number, number, number],
};
// How far each stop leans toward the material colour (the ground leans more than the sky).
const LEAN = { sky0: 0.34, sky1: 0.40, sand0: 0.48, sand1: 0.52 };

function lum(r: number, g: number, b: number) { return 0.299 * r + 0.587 * g + 0.114 * b; }

function hexFrom(r: number, g: number, b: number) {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `#${((c(r) << 16) | (c(g) << 8) | c(b)).toString(16).padStart(6, '0')}`;
}

// Blend a base stop toward the material colour, but first match the base stop's
// brightness so every poster keeps the same luminance family — harmonious and bright,
// never muddy or dark, while clearly leaning toward the material's hue.
function leanStop(base: [number, number, number], m: [number, number, number], k: number) {
  const Lb = lum(base[0], base[1], base[2]);
  const Lm = lum(m[0], m[1], m[2]) || 1;
  const sc = Lb / Lm;
  const mr = Math.min(255, m[0] * sc), mg = Math.min(255, m[1] * sc), mb = Math.min(255, m[2] * sc);
  return hexFrom(base[0] * (1 - k) + mr * k, base[1] * (1 - k) + mg * k, base[2] * (1 - k) + mb * k);
}

function tintFromColor(m: [number, number, number]): Tint {
  return {
    sky0:  leanStop(BASE_SAND.sky0,  m, LEAN.sky0),
    sky1:  leanStop(BASE_SAND.sky1,  m, LEAN.sky1),
    sand0: leanStop(BASE_SAND.sand0, m, LEAN.sand0),
    sand1: leanStop(BASE_SAND.sand1, m, LEAN.sand1),
  };
}

const DEFAULT_TINT: Tint = {
  sky0: hexFrom(...BASE_SAND.sky0), sky1: hexFrom(...BASE_SAND.sky1),
  sand0: hexFrom(...BASE_SAND.sand0), sand1: hexFrom(...BASE_SAND.sand1),
};

// Average colour of a material's Color map (downsampled), used to derive the tint.
function getMaterialAvgColor(id: string): Promise<[number, number, number]> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const N = 24;
      const c = document.createElement('canvas'); c.width = N; c.height = N;
      const x = c.getContext('2d');
      if (!x) return resolve([180, 150, 90]);
      x.drawImage(img, 0, 0, N, N);
      const d = x.getImageData(0, 0, N, N).data;
      let r = 0, g = 0, b = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
      resolve([r / n, g / n, b / n]);
    };
    img.onerror = () => resolve([180, 150, 90]);
    img.src = getMaterialPath(id, 'Color');
  });
}

async function getMaterialTint(materialId: string | null): Promise<Tint> {
  if (!materialId) return DEFAULT_TINT;
  const m = await getMaterialAvgColor(materialId);
  return tintFromColor(m);
}

// ── Sand background ───────────────────────────────────────────────────────────
function drawSandBackground(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  tint: Tint,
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
  materialId: string | null,
): Promise<HTMLCanvasElement> {
  const W = 800, H = 1120;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const tint = await getMaterialTint(materialId);
  drawSandBackground(ctx, W, H, tint);

  if (chairDataUrl) {
    const chair = await loadImage(chairDataUrl);
    const boxW = 780, boxH = 920;
    const destCx = W / 2, destCy = H / 2 - 40;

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
  insight?: string;
}

export default function PosterModal({ chairId, chairName, materialId, onClose, userPrompt = '', insight = '' }: Props) {
  const { addPoster, posterCount, captureChair } = useAppStore();
  const serialNo = posterCount + 1;

  const materialDef = MATERIALS.find(m => m.id === materialId);

  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<'compositing' | 'done'>('compositing');
  const [saved, setSaved] = useState(false);
  const built = useRef(false);

  useEffect(() => {
    if (built.current) return;
    built.current = true;

    const chairDataUrl = captureChair?.() ?? null;
    buildPosterCanvas(chairDataUrl, serialNo, materialId).then(canvas => {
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
      insight,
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
          width: 240, flexShrink: 0, paddingTop: 4,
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

              {insight && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span style={{
                    color: 'rgba(70,50,20,0.38)', fontSize: 9, letterSpacing: '2.5px',
                    fontFamily: 'Helvetica, Arial, sans-serif', textTransform: 'uppercase',
                  }}>Insight</span>
                  <span style={{
                    color: 'rgba(70,50,20,0.70)', fontSize: 12.5, lineHeight: 1.75,
                    fontFamily: '"Playfair Display", Georgia, serif', fontStyle: 'italic',
                  }}>{insight}</span>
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

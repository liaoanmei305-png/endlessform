'use client';

import { useEffect, useRef, useState } from 'react';
import { useAppStore } from '@/store/appStore';

type Stage = 'matching-material' | 'loading-texture' | null;

// Fixed opening greeting — shown instantly and identically on every load, so the
// model never leaks its reasoning into the first message.
const GREETING = "Welcome to EndlessForm, where every curve tells a story — what material or texture do you envision for the chair form you've selected, and what feeling should it evoke?";

export default function MaterialChat() {
  const {
    messages, isStreaming, isGeneratingTexture, textureUrl,
    addMessage, appendToLastAssistant, setStreaming,
    setTextureUrl, setMaterialId, setGeneratingTexture, setMaterialInsight, resetChat,
  } = useAppStore();

  const [input, setInput] = useState('');
  const [stage, setStage] = useState<Stage>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, stage, previewUrl]);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    addMessage({ role: 'assistant', content: GREETING });
  }, []);

  async function streamChat(history: typeof messages) {
    setStreaming(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      });
      if (!res.body) return;

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let fullText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6).trim();
          if (data === '[DONE]') break;
          try {
            const parsed = JSON.parse(data);
            if (parsed.text) { appendToLastAssistant(parsed.text); fullText += parsed.text; }
            if (parsed.error) { appendToLastAssistant(`[Error: ${parsed.error}]`); }
          } catch {}
        }
      }

      const match = fullText.match(/<flux_prompt>([\s\S]*?)<\/flux_prompt>/);
      // Pass both the user's original input AND the AI's flux_prompt for accurate matching
      const userInput = history.length > 0 ? history[history.length - 1].content : '';
      if (match) {
        // Save the AI's poetic insight (text before any selection line, sans flux_prompt)
        setMaterialInsight(extractInsight(fullText));
        await matchMaterial(userInput, match[1].trim());
      }
    } catch {
      appendToLastAssistant('\n\n[Connection error]');
    } finally {
      setStreaming(false);
    }
  }

  async function matchMaterial(userInput: string, userPrompt: string) {
    setGeneratingTexture(true);
    setStage('matching-material');
    setPreviewUrl(null);
    try {
      const res = await fetch('/api/match-material', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userInput, description: userPrompt }),
      });
      const { match, label, reason, error } = await res.json();
      if (error) throw new Error(error);

      setStage('loading-texture');
      setMaterialId(match);
      const colorPath = `/materials/${match}/${match}_Color.jpg`;
      setPreviewUrl(colorPath);

      // Show match result as assistant message
      appendToLastAssistant(`\n\n已为您选择**${label}**，${reason}`);

      await new Promise(r => setTimeout(r, 400));
      setStage(null);
    } catch (e) {
      console.error('Material matching failed:', e);
      appendToLastAssistant('\n\n[材质匹配失败，请重试]');
      setStage(null);
    } finally {
      setGeneratingTexture(false);
    }
  }

  async function handleSend() {
    const text = input.trim();
    if (!text || isStreaming || isGeneratingTexture) return;
    setInput('');
    addMessage({ role: 'user', content: text });
    const history = [...messages, { role: 'user' as const, content: text }];
    await streamChat(history);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  }

  // The AI's poetic design insight = everything before any selection line, sans flux_prompt
  function extractInsight(raw: string) {
    let t = raw.replace(/<flux_prompt>[\s\S]*?<\/flux_prompt>/g, '');
    const idx = t.indexOf('已为您选择');
    if (idx !== -1) t = t.slice(0, idx);
    return t.trim();
  }

  function cleanText(text: string) {
    let t = text.replace(/<flux_prompt>[\s\S]*?<\/flux_prompt>/g, '');
    // The model sometimes hallucinates its own "已为您选择…" confirmation lines in
    // addition to the real one the app appends last. Keep the intro plus only the
    // final selection line so a single, correct selection is shown.
    const marker = '已为您选择';
    const first = t.indexOf(marker);
    const last = t.lastIndexOf(marker);
    if (first !== -1 && last !== first) {
      t = t.slice(0, first).trimEnd() + '\n\n' + t.slice(last);
    }
    return t.trim();
  }

  function renderText(text: string) {
    // Split on **bold** markers
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} style={{ fontWeight: 600, fontStyle: 'normal' }}>{part.slice(2, -2)}</strong>;
      }
      return <span key={i}>{part}</span>;
    });
  }

  function handleReset() {
    resetChat();
    setStage(null);
    setPreviewUrl(null);
    initialized.current = false;
    setTimeout(() => { initialized.current = true; addMessage({ role: 'assistant', content: GREETING }); }, 0);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <div style={{
        padding: '16px 20px 12px',
        borderBottom: '1px solid rgba(255,251,245,0.08)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexShrink: 0,
      }}>
        <span style={{
          color: 'rgba(255,251,245,0.45)', fontSize: 9, letterSpacing: '3px',
          fontFamily: 'Helvetica, Arial, sans-serif', fontWeight: 300, textTransform: 'uppercase',
        }}>Material Design</span>
        <button onClick={handleReset} style={{
          background: 'none', border: 'none', cursor: 'pointer',
          color: 'rgba(255,251,245,0.25)', fontSize: 9,
          letterSpacing: '2px', fontFamily: 'Helvetica, Arial, sans-serif',
          textTransform: 'uppercase', padding: 0, transition: 'color 0.2s',
        }}
          onMouseOver={e => (e.currentTarget.style.color = 'rgba(255,251,245,0.7)')}
          onMouseOut={e => (e.currentTarget.style.color = 'rgba(255,251,245,0.25)')}
        >Reset</button>
      </div>

      {/* Messages */}
      <div style={{
        flex: 1, overflowY: 'auto', padding: '16px 20px',
        display: 'flex', flexDirection: 'column', gap: 12,
        scrollbarWidth: 'none',
      }}>
        {messages.map((msg, i) => {
          const text = cleanText(msg.content);
          if (!text) return null;
          const isLast = i === messages.length - 1;
          return (
            <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
              <div style={{
                maxWidth: '88%', padding: '9px 13px',
                borderRadius: msg.role === 'user' ? '10px 10px 2px 10px' : '10px 10px 10px 2px',
                background: msg.role === 'user' ? 'rgba(255,251,245,0.12)' : 'rgba(255,251,245,0.06)',
                border: '1px solid rgba(255,251,245,0.10)',
                color: 'rgba(255,251,245,0.85)',
                fontSize: 12.5, lineHeight: 1.78,
                fontFamily: msg.role === 'assistant' ? '"Playfair Display", Georgia, serif' : 'Helvetica, Arial, sans-serif',
                fontStyle: msg.role === 'assistant' ? 'italic' : 'normal',
                whiteSpace: 'pre-wrap',
              }}>
                {msg.role === 'assistant' ? renderText(text) : text}
                {msg.role === 'assistant' && isStreaming && isLast && (
                  <span style={{ opacity: 0.4, animation: 'blink 1s step-end infinite' }}>▊</span>
                )}
              </div>
            </div>
          );
        })}

        {/* Progress stages */}
        {stage === 'matching-material' && (
          <ProgressRow label="Matching material…" percent={null} />
        )}
        {stage === 'loading-texture' && (
          <ProgressRow label="Loading PBR textures…" percent={null} done />
        )}

        {/* Texture preview card */}
        {previewUrl && stage === null && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{
              color: 'rgba(255,251,245,0.28)', fontSize: 9, letterSpacing: '2px',
              fontFamily: 'Helvetica, Arial, sans-serif', textTransform: 'uppercase',
            }}>Texture applied</span>
            <img
              src={previewUrl}
              alt="Generated texture"
              style={{
                width: 88, height: 88, borderRadius: 3, objectFit: 'cover',
                border: '1px solid rgba(255,251,245,0.18)',
                opacity: 0.9,
              }}
            />
          </div>
        )}

        <div ref={bottomRef} />
        <style>{`
          @keyframes spin  { to { transform: rotate(360deg); } }
          @keyframes blink { 50% { opacity: 0; } }
          @keyframes prog  { from { width: 0%; } to { width: 85%; } }
        `}</style>
      </div>

      {/* Input */}
      <div style={{ padding: '12px 16px 16px', borderTop: '1px solid rgba(255,251,245,0.08)', flexShrink: 0 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe a material…"
            rows={2}
            disabled={isStreaming || isGeneratingTexture}
            style={{
              flex: 1, background: 'rgba(255,251,245,0.06)',
              border: '1px solid rgba(255,251,245,0.12)',
              borderRadius: 4, padding: '9px 12px',
              color: 'rgba(255,251,245,0.85)',
              fontSize: 12, fontFamily: 'Helvetica, Arial, sans-serif',
              lineHeight: 1.5, resize: 'none', outline: 'none',
              opacity: (isStreaming || isGeneratingTexture) ? 0.45 : 1,
              transition: 'opacity 0.2s, border-color 0.2s',
            }}
            onFocus={e => (e.currentTarget.style.borderColor = 'rgba(255,251,245,0.35)')}
            onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,251,245,0.12)')}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isStreaming || isGeneratingTexture}
            style={{
              background: 'rgba(255,251,245,0.10)',
              border: '1px solid rgba(255,251,245,0.18)',
              borderRadius: 4, padding: '9px 14px',
              color: 'rgba(255,251,245,0.75)',
              fontSize: 11, fontFamily: 'Helvetica, Arial, sans-serif',
              letterSpacing: '2px', textTransform: 'uppercase',
              cursor: 'pointer', flexShrink: 0, lineHeight: 1.5,
              opacity: (!input.trim() || isStreaming || isGeneratingTexture) ? 0.28 : 1,
              transition: 'opacity 0.2s, background 0.2s',
            }}
            onMouseOver={e => { if (!isStreaming && !isGeneratingTexture) e.currentTarget.style.background = 'rgba(255,251,245,0.18)'; }}
            onMouseOut={e => (e.currentTarget.style.background = 'rgba(255,251,245,0.10)')}
          >Send</button>
        </div>
      </div>
    </div>
  );
}

function ProgressRow({ label, done }: { label: string; percent: number | null; done?: boolean }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {done ? (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <circle cx="7" cy="7" r="6" stroke="rgba(255,251,245,0.5)" strokeWidth="1"/>
            <path d="M4.5 7l2 2 3-3" stroke="rgba(255,251,245,0.8)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        ) : (
          <div style={{
            width: 14, height: 14, flexShrink: 0,
            border: '1.5px solid rgba(255,251,245,0.15)',
            borderTopColor: 'rgba(255,251,245,0.65)',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
          }} />
        )}
        <span style={{
          color: done ? 'rgba(255,251,245,0.5)' : 'rgba(255,251,245,0.7)',
          fontSize: 11, fontFamily: 'Helvetica, Arial, sans-serif',
          letterSpacing: '0.5px',
        }}>{label}</span>
      </div>
      {/* Animated progress bar */}
      <div style={{
        height: 2, background: 'rgba(255,251,245,0.08)',
        borderRadius: 1, overflow: 'hidden',
      }}>
        <div style={{
          height: '100%',
          background: done ? 'rgba(255,251,245,0.4)' : 'rgba(255,251,245,0.55)',
          borderRadius: 1,
          width: done ? '100%' : undefined,
          animation: done ? 'none' : 'prog 8s ease-out forwards',
          transition: done ? 'width 0.4s ease' : 'none',
        }} />
      </div>
    </div>
  );
}

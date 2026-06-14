import { create } from 'zustand';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface PosterItem {
  id: string;
  chairName: string;
  imageUrl: string | null; // base64 jpeg or null for placeholder
  prompt: string;          // user's material description
  insight: string;         // AI's poetic design insight sentence
  date: string;            // e.g. "2026/06/11"
  number: number;          // serial 1, 2, 3…
  placeholderColor?: string;
}

const MOCK_POSTERS: PosterItem[] = [];

interface AppState {
  messages: ChatMessage[];
  isStreaming: boolean;
  textureUrl: string | null;
  materialId: string | null;
  isGeneratingTexture: boolean;
  posterGallery: PosterItem[];
  posterCount: number;
  materialInsight: string | null; // AI's poetic insight for the current material
  // Capture function registered by ModelViewer canvas — returns JSON string with dataUrl + crop hint
  captureChair: (() => string | null) | null;

  addMessage: (msg: ChatMessage) => void;
  appendToLastAssistant: (text: string) => void;
  setStreaming: (v: boolean) => void;
  setTextureUrl: (url: string | null) => void;
  setMaterialId: (id: string | null) => void;
  setGeneratingTexture: (v: boolean) => void;
  setMaterialInsight: (text: string | null) => void;
  resetChat: () => void;
  addPoster: (item: PosterItem) => void;
  setCaptureChair: (fn: (() => string | null) | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  messages: [],
  isStreaming: false,
  textureUrl: null,
  materialId: null,
  isGeneratingTexture: false,
  posterGallery: MOCK_POSTERS,
  posterCount: 0,
  materialInsight: null,
  captureChair: null,

  addMessage: (msg) =>
    set((s) => ({ messages: [...s.messages, msg] })),

  appendToLastAssistant: (text) =>
    set((s) => {
      const msgs = [...s.messages];
      const last = msgs[msgs.length - 1];
      if (last?.role === 'assistant') {
        msgs[msgs.length - 1] = { ...last, content: last.content + text };
      } else {
        msgs.push({ role: 'assistant', content: text });
      }
      return { messages: msgs };
    }),

  setStreaming: (v) => set({ isStreaming: v }),
  setTextureUrl: (url) => set({ textureUrl: url }),
  setMaterialId: (id) => set({ materialId: id }),
  setGeneratingTexture: (v) => set({ isGeneratingTexture: v }),
  setMaterialInsight: (text) => set({ materialInsight: text }),
  resetChat: () => set({ messages: [], isStreaming: false, textureUrl: null, materialId: null, isGeneratingTexture: false, materialInsight: null }),
  addPoster: (item) => set((s) => ({ posterGallery: [...s.posterGallery, item], posterCount: s.posterCount + 1 })),
  setCaptureChair: (fn) => set({ captureChair: fn }),
}));

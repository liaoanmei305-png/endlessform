import { NextRequest } from 'next/server';

const SYSTEM = `You are a material design assistant for a high-end furniture design studio called EndlessForm. Your role:

1. On the very first message (empty history), warmly greet the user in one sentence, then immediately ask what kind of material or texture they envision for the chair form they've selected.
2. When the user describes a material, respond with 1–2 sentences of evocative design insight, then output a material description prompt inside <flux_prompt>...</flux_prompt> tags. The prompt must be a concise English description of the material texture (e.g. "brushed copper metal surface with fine linear grain"). Keep the prompt under 40 words.
3. If the user asks to try another material, repeat step 2.
4. Stay concise, poetic, design-focused. Never output more than one <flux_prompt> block per message.
5. IMPORTANT: Do NOT write any material-selection confirmation yourself. Never output phrases like "已为您选择…" or name a specific library material as "selected" — the system performs and announces the actual material match automatically after your message. Your job is only the design insight + the <flux_prompt> tag.`;

export async function POST(req: NextRequest) {
  const { messages } = await req.json() as {
    messages: Array<{ role: string; content: string }>;
  };

  const apiKey = process.env.DEEPSEEK_API_KEY;
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const res = await fetch('https://api.deepseek.com/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: 'deepseek-chat',
            stream: true,
            max_tokens: 512,
            messages: [
              { role: 'system', content: SYSTEM },
              ...messages,
            ],
          }),
        });

        if (!res.ok || !res.body) {
          const errText = await res.text();
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: `${res.status} ${errText}` })}\n\n`));
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
          return;
        }

        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let buf = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          const lines = buf.split('\n');
          buf = lines.pop() ?? '';
          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            const data = line.slice(6).trim();
            if (data === '[DONE]') break;
            try {
              const parsed = JSON.parse(data);
              const text = parsed.choices?.[0]?.delta?.content;
              if (text) {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text })}\n\n`));
              }
            } catch {}
          }
        }
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : String(e);
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: msg })}\n\n`));
      }
      controller.enqueue(encoder.encode('data: [DONE]\n\n'));
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}

import { NextRequest, NextResponse } from 'next/server';
import { MATERIALS } from '@/lib/materials';

export async function POST(req: NextRequest) {
  const { userInput, description } = await req.json();
  if (!description && !userInput) return NextResponse.json({ error: 'No description' }, { status: 400 });

  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) return NextResponse.json({ error: 'DEEPSEEK_API_KEY not set' }, { status: 500 });

  const systemPrompt = `你是一个专业的材质顾问。根据用户的原始描述和AI生成的英文材质描述，从材质库中选出视觉感受和触感最接近的一种材质。
优先以用户的原始描述为准，AI描述作为补充参考。
只返回 JSON，不要有任何其他文字，格式严格为：
{ "match": "材质文件夹名", "reason": "一句话说明匹配原因（用中文）" }`;

  const userPrompt = `用户原始描述：${userInput || description}
AI材质描述（英文参考）：${description}

材质库：
${MATERIALS.map(m => `- ID: ${m.id} | 名称: ${m.label} | 描述: ${m.description}`).join('\n')}

请选出最匹配的一种，返回其 ID。`;

  const res = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.2,
      response_format: { type: 'json_object' },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    return NextResponse.json({ error: `DeepSeek error: ${err}` }, { status: 500 });
  }

  const data = await res.json();
  const content = data.choices?.[0]?.message?.content ?? '{}';

  try {
    const parsed = JSON.parse(content);
    const raw = String(parsed.match ?? '').trim();
    const lower = raw.toLowerCase();

    // Resolve the returned value against the library, tolerating the model
    // returning a label, a partial ID, or differing case instead of an exact id.
    const valid =
      MATERIALS.find(m => m.id === raw) ||
      MATERIALS.find(m => m.id.toLowerCase() === lower) ||
      MATERIALS.find(m => m.label === raw) ||
      MATERIALS.find(m => lower.includes(m.id.toLowerCase()) || m.id.toLowerCase().includes(lower)) ||
      MATERIALS.find(m => raw.includes(m.label) || m.label.includes(raw));

    if (!valid) {
      // Last resort: keyword-overlap fallback against the user's text so we
      // always return *some* material rather than surfacing a failure.
      const text = `${userInput ?? ''} ${description ?? ''}`.toLowerCase();
      const scored = MATERIALS
        .map(m => ({ m, score: m.keywords.filter(k => text.includes(k.toLowerCase())).length }))
        .sort((a, b) => b.score - a.score);
      const best = scored[0]?.score > 0 ? scored[0].m : null;
      if (!best) return NextResponse.json({ error: 'No valid match returned' }, { status: 500 });
      return NextResponse.json({ match: best.id, label: best.label, reason: parsed.reason || `根据描述匹配到${best.label}` });
    }

    return NextResponse.json({ match: valid.id, label: valid.label, reason: parsed.reason });
  } catch {
    return NextResponse.json({ error: 'Invalid JSON from DeepSeek' }, { status: 500 });
  }
}

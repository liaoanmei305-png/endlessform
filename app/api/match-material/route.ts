import { NextRequest, NextResponse } from 'next/server';
import { MATERIALS } from '@/lib/materials';

export async function POST(req: NextRequest) {
  const { description } = await req.json();
  if (!description) return NextResponse.json({ error: 'No description' }, { status: 400 });

  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) return NextResponse.json({ error: 'DEEPSEEK_API_KEY not set' }, { status: 500 });

  const systemPrompt = `你是一个专业的材质顾问。根据用户的描述，从材质库中选出视觉感受和触感最接近的一种材质。
只返回 JSON，不要有任何其他文字，格式严格为：
{ "match": "材质文件夹名", "reason": "一句话说明匹配原因" }`;

  const userPrompt = `用户描述：${description}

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
    const valid = MATERIALS.find(m => m.id === parsed.match);
    if (!valid) return NextResponse.json({ error: 'No valid match returned' }, { status: 500 });
    return NextResponse.json({ match: parsed.match, label: valid.label, reason: parsed.reason });
  } catch {
    return NextResponse.json({ error: 'Invalid JSON from DeepSeek' }, { status: 500 });
  }
}

import Replicate from 'replicate';
import { NextRequest, NextResponse } from 'next/server';

const replicate = new Replicate({ auth: process.env.REPLICATE_API_TOKEN });

export async function POST(req: NextRequest) {
  const { prompt } = await req.json() as { prompt: string };

  try {
    const output = await replicate.run('black-forest-labs/flux-schnell', {
      input: {
        prompt: `${prompt}, seamless tileable texture, no seams, pattern repeat, macro detail`,
        num_outputs: 1,
        aspect_ratio: '1:1',
        output_format: 'webp',
        output_quality: 80,
      },
    });

    // flux-schnell returns an array of ReadableStream or URL strings
    const result = Array.isArray(output) ? output[0] : output;
    const imageUrl = typeof result === 'string' ? result : (result as any)?.url?.() ?? String(result);

    return NextResponse.json({ imageUrl });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

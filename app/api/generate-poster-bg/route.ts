import Replicate from 'replicate';
import { NextRequest, NextResponse } from 'next/server';

const replicate = new Replicate({ auth: process.env.REPLICATE_API_TOKEN });

export async function POST(req: NextRequest) {
  const { seed } = await req.json().catch(() => ({ seed: undefined })) as { seed?: number };

  const prompts = [
    'abandoned room interior, sand dunes pouring through doorway, peeling paint walls yellow and blue, dusty warm sunlight streaming in, footprints in sand, atmospheric decay, film photography, Kolmanskop ghost town, highly detailed, 4k',
    'derelict building interior filled with desert sand, crumbling plaster walls, broken windows with sand drifts, abandoned furniture half buried, golden afternoon light, cinematic, photorealistic',
    'forgotten room, desert sand covering floor, deteriorating walls with flaking paint, doorway revealing more sand, eerie stillness, documentary photography style, warm tones',
  ];
  const prompt = prompts[seed !== undefined ? seed % prompts.length : 0];

  try {
    const output = await replicate.run('black-forest-labs/flux-schnell', {
      input: {
        prompt,
        num_outputs: 1,
        aspect_ratio: '2:3',
        output_format: 'webp',
        output_quality: 85,
      },
    });
    const result = Array.isArray(output) ? output[0] : output;
    const imageUrl = typeof result === 'string' ? result : String(result);
    return NextResponse.json({ imageUrl });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

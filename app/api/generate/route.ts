import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const { prompt, type } = await request.json();
  const apiKey = process.env.AGNES_API_KEY;
  const baseUrl = 'https://apihub.agnes-ai.com/v1';

  if (type === 'image') {
    const res = await fetch(`${baseUrl}/images/generations`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'agnes-image-2.1-flash',
        prompt: prompt,
        size: '1K',
        ratio: '1:1',
      }),
    });
    const data = await res.json();
    return NextResponse.json(data);
  }

  return NextResponse.json({ error: 'Пока только картинки' }, { status: 400 });
}

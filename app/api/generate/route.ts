import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const { prompt, type } = await request.json();
  const apiKey = process.env.AGNES_API_KEY;
  const baseUrl = 'https://apihub.agnes-ai.com/v1';

  try {
    if (type === 'image') {
      const res = await fetch(`${baseUrl}/images/generations`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'agnes-image-2.1-flash', prompt: prompt, size: '1K' }),
      });
      return NextResponse.json(await res.json());
    }

    if (type === 'video') {
      const res = await fetch(`${baseUrl}/videos`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'agnes-video-v2.0', prompt: prompt }),
      });
      return NextResponse.json(await res.json());
    }

    if (type === 'chat') {
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'agnes-2.5-flash',
          messages: [{ role: 'user', content: prompt }],
        }),
      });
      return NextResponse.json(await res.json());
    }
  } catch (error) {
    return NextResponse.json({ error: 'Ошибка соединения' }, { status: 500 });
  }
}

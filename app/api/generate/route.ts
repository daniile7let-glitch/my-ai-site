import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const { prompt, type, model, imageUrl } = await request.json();
  const apiKey = process.env.AGNES_API_KEY;
  const baseUrl = 'https://apihub.agnes-ai.com/v1';

  try {
    if (type === 'image') {
      const body: any = {
        model: 'agnes-image-2.5-flash',
        prompt: prompt,
        size: '1K',
        extra_body: { response_format: 'url' }
      };
      if (imageUrl) {
        body.extra_body.image = [imageUrl];
      }

      const res = await fetch(`${baseUrl}/images/generations`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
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
      let selectedModel = 'agnes-2.5-flash';
      if (model === 'claude') selectedModel = 'Claude-Opus-4.8';
      if (model === 'gpt') selectedModel = 'GPT-5.5';
      if (model === 'deepseek') selectedModel = 'DeepSeek-V4-Pro';

      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: selectedModel,
          messages: [{ role: 'user', content: prompt }],
        }),
      });
      return NextResponse.json(await res.json());
    }
  } catch (error) {
    return NextResponse.json({ error: 'Ошибка соединения' }, { status: 500 });
  }
}

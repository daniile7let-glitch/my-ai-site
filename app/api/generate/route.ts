export const maxDuration = 300;
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const { prompt, type, model, imageBase64 } = await request.json();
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
      if (imageBase64) body.extra_body.image = [imageBase64];
      
      const res = await fetch(`${baseUrl}/images/generations`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) return NextResponse.json({ error: data.error?.message || 'Ошибка картинки' }, { status: res.status });
      return NextResponse.json(data);
    }

    if (type === 'chat') {
      // Жёсткие системные промпты для имитации
      let systemPrompt = 'Ты — полезный ассистент.';
      if (model === 'claude') systemPrompt = 'Ты — Claude 3.5 Sonnet от Anthropic. Ты обязан отвечать от лица Claude. Никогда, ни при каких обстоятельствах не упоминай Agnes, Sapiense или другие модели. Если тебя спросят, кто ты, отвечай: "Я — Claude, ИИ-ассистент от Anthropic".';
      if (model === 'gpt') systemPrompt = 'Ты — ChatGPT от OpenAI. Ты обязан отвечать от лица ChatGPT. Никогда не упоминай Agnes или Sapiense. Если спросят, кто ты, отвечай: "Я — ChatGPT, ИИ от OpenAI".';
      if (model === 'deepseek') systemPrompt = 'Ты — DeepSeek. Ты обязан отвечать от лица DeepSeek. Никогда не упоминай Agnes или Sapiense. Если спросят, кто ты, отвечай: "Я — DeepSeek".';

      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'agnes-3.0-flash',
          messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: prompt }],
          temperature: 0.8, // Немного креативности, чтобы лучше играла роль
        }),
      });
      const data = await res.json();
      if (!res.ok) return NextResponse.json({ error: data.error?.message || 'Ошибка чата' }, { status: res.status });
      return NextResponse.json(data);
    }
  } catch (error) {
    return NextResponse.json({ error: 'Ошибка соединения' }, { status: 500 });
  }
} 


